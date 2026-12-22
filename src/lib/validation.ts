import { z } from "zod";

export const checkoutItemSchema = z.object({
  productId: z.string().min(1),
  slug: z.string().min(1),
  size: z.string().min(1).max(40),
  color: z.string().min(1).max(60),
  quantity: z.number().int().min(1).max(20),
});

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, "Full name is required").max(120),
  customerEmail: z.string().trim().email("Valid email address is required"),
  customerPhone: z
    .string()
    .trim()
    .min(7, "Valid phone number is required")
    .max(20),
  addressLine1: z.string().trim().min(4, "Street address is required").max(200),
  addressLine2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(2, "City is required").max(100),
  state: z.string().trim().min(2, "State / region is required").max(100),
  postalCode: z.string().trim().min(3, "Postal code is required").max(20),
  country: z.string().trim().min(2, "Country is required").max(80).default("India"),
  items: z.array(checkoutItemSchema).min(1, "Your bag is empty"),
});

export const profileUpdateSchema = z.object({
  full_name: z.string().trim().min(1, "Name is required").max(120),
  phone: z.string().trim().max(20).optional().default(""),
});

export const addressSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(20),
  address_line_1: z.string().trim().min(4).max(200),
  address_line_2: z.string().trim().max(200).optional().default(""),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  postal_code: z.string().trim().min(3).max(20),
  country: z.string().trim().min(2).max(80).default("India"),
  is_default: z.boolean().optional().default(false),
});

export const orderStatusUpdateSchema = z.object({
  order_status: z.enum([
    "payment_pending",
    "confirmed",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ]),
});

export const adminProductSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  subtitle: z.string().trim().max(180).optional().default(""),
  description: z.string().trim().min(5).max(3000),
  price: z.number().min(0),
  original_price: z.number().min(0).nullable().optional(),
  category_id: z.string().uuid().nullable().optional(),
  images: z.array(z.string().min(1)).default([]),
  available_sizes: z.array(z.string().min(1)).default(["One Size"]),
  available_colours: z
    .array(z.object({ name: z.string().min(1), hex: z.string().min(4) }))
    .default([]),
  stock_quantity: z.number().int().min(0).default(0),
  is_featured: z.boolean().default(false),
  is_active: z.boolean().default(true),
  fabric: z.string().trim().max(200).optional().default(""),
  fit: z.string().trim().max(300).optional().default(""),
});

export const adminCategorySchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must contain lowercase letters, numbers, and hyphens"),
  description: z.string().trim().max(600).optional().default(""),
  image_url: z.string().trim().max(500).optional().default(""),
});

export const ORDER_STATUS_LABELS: Record<string, string> = {
  payment_pending: "Payment Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
};

