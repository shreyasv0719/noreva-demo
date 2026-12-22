import { NextRequest, NextResponse } from "next/server";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { verifyRazorpayWebhookSignature } from "@/lib/razorpay";
import {
  sendAdminNewOrderEmail,
  sendOrderConfirmationEmail,
} from "@/lib/email";

export async function POST(request: NextRequest) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature");

  if (!verifyRazorpayWebhookSignature(rawBody, signature)) {
    return NextResponse.json(
      { error: "Invalid webhook signature" },
      { status: 400 }
    );
  }

  let payload: {
    event?: string;
    payload?: {
      payment?: {
        entity?: {
          id?: string;
          order_id?: string;
          amount?: number;
          status?: string;
        };
      };
    };
  };

  try {
    payload = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const eventType = payload.event || "unknown";
  const paymentEntity = payload.payload?.payment?.entity;
  const rzpPaymentId = paymentEntity?.id;
  const rzpOrderId = paymentEntity?.order_id;
  const eventId =
    request.headers.get("x-razorpay-event-id") ||
    `${eventType}_${rzpOrderId || "none"}_${rzpPaymentId || "none"}`;

  const admin = createAdminSupabase();
  if (!admin) {
    return NextResponse.json(
      { error: "Database unavailable" },
      { status: 503 }
    );
  }

  // Idempotency check: prevent duplicate webhook processing
  const { error: dedupeError } = await admin.from("webhook_events").insert({
    provider: "razorpay",
    event_id: eventId,
    event_type: eventType,
  });

  if (dedupeError) {
    return NextResponse.json({ received: true, duplicate: true });
  }

  if (!rzpOrderId) {
    return NextResponse.json({ received: true });
  }

  const { data: paymentRow } = await admin
    .from("payments")
    .select("id, order_id, status")
    .eq("provider_order_id", rzpOrderId)
    .single();

  if (!paymentRow) {
    return NextResponse.json({ received: true, unmatched: true });
  }

  if (eventType === "payment.captured" && paymentRow.status !== "paid") {
    await admin
      .from("payments")
      .update({
        provider_payment_id: rzpPaymentId,
        status: "paid",
        raw_event: payload,
      })
      .eq("id", paymentRow.id);

    const { data: order } = await admin
      .from("orders")
      .update({
        payment_status: "paid",
        order_status: "confirmed",
        payment_reference: rzpPaymentId,
      })
      .eq("id", paymentRow.order_id)
      .select(
        "id, order_number, customer_name, customer_email, total_amount, currency"
      )
      .single();

    if (order) {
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

      await sendOrderConfirmationEmail({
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
    }
  } else if (eventType === "payment.failed" && paymentRow.status === "pending") {
    await admin
      .from("payments")
      .update({
        provider_payment_id: rzpPaymentId,
        status: "failed",
        raw_event: payload,
      })
      .eq("id", paymentRow.id);

    await admin
      .from("orders")
      .update({ payment_status: "failed" })
      .eq("id", paymentRow.order_id);
  }

  return NextResponse.json({ received: true });
}

