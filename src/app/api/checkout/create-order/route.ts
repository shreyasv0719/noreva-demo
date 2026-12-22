import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { checkoutSchema } from "@/lib/validation";
import { getCurrentUserProfile } from "@/lib/auth";
import { createAdminSupabase } from "@/lib/supabase/admin";
import { getRazorpayClient } from "@/lib/razorpay";
import { isSupabaseAdminConfigured } from "@/lib/supabase/env";

const FREE_SHIPPING_THRESHOLD = 250;
const FLAT_SHIPPING_FEE = 18;

export async function POST(request: NextRequest) {
  if (!isSupabaseAdminConfigured()) {
    return NextResponse.json(
      {
        error:
          "Supabase backend is not configured. Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.",
      },
      { status: 503 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const admin = createAdminSupabase();
  if (!admin) {
    return NextResponse.json(
      { error: "Database client unavailable" },
      { status: 503 }
    );
  }

  // Never trust customer_id supplied by client — always resolve from verified session cookie
  const profile = await getCurrentUserProfile();
  if (!profile) {
    return NextResponse.json(
      { error: "Please sign in with Google to place an order." },
      { status: 401 }
    );
  }

  const { items, ...shipping } = parsed.data;
  const slugs = [...new Set(items.map((i) => i.slug))];

  // Fetch authoritative product records from PostgreSQL
  const { data: dbProducts, error: productsError } = await admin
    .from("products")
    .select("id, slug, name, price, images, available_sizes, stock_quantity, is_active")
    .in("slug", slugs);

  if (productsError || !dbProducts) {
    return NextResponse.json(
      { error: "Failed to verify product catalogue." },
      { status: 500 }
    );
  }

  const bySlug = new Map(dbProducts.map((p) => [p.slug, p]));
  let subtotal = 0;

  const orderItemsPayload: Array<{
    product_id: string;
    product_name: string;
    product_image: string;
    selected_size: string;
    selected_colour: string;
    quantity: number;
    unit_price: number;
    subtotal: number;
  }> = [];

  // Aggregate quantity per product to enforce total stock check
  const qtyByProductId = new Map<string, number>();

  for (const item of items) {
    const product = bySlug.get(item.slug);
    if (!product || !product.is_active) {
      return NextResponse.json(
        { error: `Product "${item.slug}" is no longer available.` },
        { status: 400 }
      );
    }

    const totalRequested = (qtyByProductId.get(product.id) ?? 0) + item.quantity;
    qtyByProductId.set(product.id, totalRequested);

    if (totalRequested > product.stock_quantity) {
      return NextResponse.json(
        {
          error: `Insufficient stock for ${product.name}. Available: ${product.stock_quantity}.`,
        },
        { status: 409 }
      );
    }

    const unitPrice = Number(product.price);
    const lineSubtotal = unitPrice * item.quantity;
    subtotal += lineSubtotal;

    const images = Array.isArray(product.images) ? product.images : [];
    orderItemsPayload.push({
      product_id: product.id,
      product_name: product.name,
      product_image: typeof images[0] === "string" ? images[0] : "",
      selected_size: item.size,
      selected_colour: item.color,
      quantity: item.quantity,
      unit_price: unitPrice,
      subtotal: lineSubtotal,
    });
  }

  const shippingCost = subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING_FEE;
  const totalAmount = Number((subtotal + shippingCost).toFixed(2));
  const orderNumber = `NRV-${Date.now().toString(36).toUpperCase()}-${crypto
    .randomBytes(2)
    .toString("hex")
    .toUpperCase()}`;

  // Insert Order (payment_pending)
  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      order_number: orderNumber,
      customer_id: profile.id,
      customer_name: shipping.customerName,
      customer_email: shipping.customerEmail,
      customer_phone: shipping.customerPhone,
      shipping_address: {
        address_line_1: shipping.addressLine1,
        address_line_2: shipping.addressLine2,
        city: shipping.city,
        state: shipping.state,
        postal_code: shipping.postalCode,
        country: shipping.country,
      },
      subtotal,
      shipping_cost: shippingCost,
      total_amount: totalAmount,
      currency: "INR",
      payment_status: "pending",
      order_status: "payment_pending",
    })
    .select("id, order_number, total_amount, currency")
    .single();

  if (orderError || !order) {
    return NextResponse.json(
      { error: "Could not create order record." },
      { status: 500 }
    );
  }

  // Insert Order Items
  const { error: itemsError } = await admin
    .from("order_items")
    .insert(orderItemsPayload.map((oi) => ({ ...oi, order_id: order.id })));

  if (itemsError) {
    await admin.from("orders").delete().eq("id", order.id);
    return NextResponse.json(
      { error: "Could not save order items." },
      { status: 500 }
    );
  }

  // Create Razorpay TEST order on server
  const razorpay = getRazorpayClient();
  if (!razorpay) {
    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.order_number,
      amount: totalAmount,
      currency: order.currency,
      razorpayConfigured: false,
      message:
        "Order created in database with status Payment Pending. Configure RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and NEXT_PUBLIC_RAZORPAY_KEY_ID to launch Razorpay Test Checkout.",
    });
  }

  try {
    const amountInPaise = Math.round(totalAmount * 100);
    const rzpOrder = await razorpay.orders.create({
      amount: amountInPaise,
      currency: "INR",
      receipt: order.order_number,
      notes: {
        order_id: order.id,
        order_number: order.order_number,
      },
    });

    await admin.from("payments").insert({
      order_id: order.id,
      customer_id: profile.id,
      provider: "razorpay",
      provider_order_id: rzpOrder.id,
      amount: totalAmount,
      currency: "INR",
      status: "pending",
    });

    return NextResponse.json({
      orderId: order.id,
      orderNumber: order.order_number,
      amount: totalAmount,
      amountInPaise,
      currency: "INR",
      razorpayConfigured: true,
      razorpayOrderId: rzpOrder.id,
      razorpayKeyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err) {
    console.error("Razorpay order creation failed:", err);
    return NextResponse.json(
      {
        error: "Unable to initialize Razorpay test payment order.",
        orderId: order.id,
        orderNumber: order.order_number,
      },
      { status: 502 }
    );
  }
}

