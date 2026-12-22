import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUserProfile } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { verifyRazorpayPaymentSignature } from "@/lib/razorpay";
import {
  sendAdminNewOrderEmail,
  sendOrderConfirmationEmail,
} from "@/lib/email";

const verifySchema = z.object({
  orderId: z.string().uuid(),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export async function POST(request: NextRequest) {
  const profile = await getCurrentUserProfile();
  if (!profile) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Missing required payment verification fields." },
      { status: 400 }
    );
  }

  const admin = createAdminSupabase();
  if (!admin) {
    return NextResponse.json(
      { error: "Database service unavailable" },
      { status: 503 }
    );
  }

  // Verify the order belongs to the signed-in customer
  const { data: order } = await admin
    .from("orders")
    .select(
      "id, order_number, customer_id, customer_name, customer_email, total_amount, currency, payment_status"
    )
    .eq("id", parsed.data.orderId)
    .single();

  if (!order || order.customer_id !== profile.id) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  // Verify payment record matches order
  const { data: payment } = await admin
    .from("payments")
    .select("id, provider_order_id, status")
    .eq("order_id", order.id)
    .eq("provider_order_id", parsed.data.razorpay_order_id)
    .single();

  if (!payment) {
    return NextResponse.json(
      { error: "Payment order mismatch." },
      { status: 400 }
    );
  }

  // Idempotency: if already marked paid, return success safely
  if (order.payment_status === "paid" && payment.status === "paid") {
    return NextResponse.json({
      verified: true,
      orderId: order.id,
      orderNumber: order.order_number,
      alreadyProcessed: true,
    });
  }

  // Server-side HMAC signature verification — NEVER trust frontend alone
  const isValid = verifyRazorpayPaymentSignature({
    razorpayOrderId: parsed.data.razorpay_order_id,
    razorpayPaymentId: parsed.data.razorpay_payment_id,
    razorpaySignature: parsed.data.razorpay_signature,
  });

  if (!isValid) {
    await admin
      .from("payments")
      .update({ status: "failed" })
      .eq("id", payment.id);
    await admin
      .from("orders")
      .update({ payment_status: "failed" })
      .eq("id", order.id);

    return NextResponse.json(
      { error: "Invalid payment signature. Payment not confirmed." },
      { status: 400 }
    );
  }

  // Atomically decrement product stock for each order item
  const { data: items } = await admin
    .from("order_items")
    .select("product_id, quantity")
    .eq("order_id", order.id);

  if (items) {
    for (const item of items) {
      if (item.product_id) {
        await admin.rpc("decrement_product_stock", {
          p_product_id: item.product_id,
          p_quantity: item.quantity,
        });
      }
    }
  }

  // Update payment and order status to paid / confirmed
  await admin
    .from("payments")
    .update({
      provider_payment_id: parsed.data.razorpay_payment_id,
      status: "paid",
    })
    .eq("id", payment.id);

  await admin
    .from("orders")
    .update({
      payment_status: "paid",
      order_status: "confirmed",
      payment_reference: parsed.data.razorpay_payment_id,
    })
    .eq("id", order.id);

  // Send notifications (honest status returned; never fakes delivery)
  const customerEmailResult = await sendOrderConfirmationEmail({
    to: order.customer_email,
    customerName: order.customer_name,
    orderNumber: order.order_number,
    totalAmount: Number(order.total_amount),
    currency: order.currency,
  });

  await sendAdminNewOrderEmail({
    orderNumber: order.order_number,
    customerName: order.customer_name,
    customerEmail: order.customer_email,
    totalAmount: Number(order.total_amount),
    currency: order.currency,
  });

  return NextResponse.json({
    verified: true,
    orderId: order.id,
    orderNumber: order.order_number,
    emailSent: customerEmailResult.sent,
    emailNote: customerEmailResult.reason,
  });
}

