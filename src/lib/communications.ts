import { z } from "zod";

export const contactTopics = [
  "Product Enquiry", "Sizing & Fit Guidance", "Press & Editorial", "General Feedback",
] as const;

export const contactEnquirySchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100, "Name is too long."),
  email: z.string().trim().email("Please enter a valid email address.").max(254),
  subject: z.enum(contactTopics),
  message: z.string().trim().min(10, "Please share at least 10 characters.").max(5000, "Message is too long."),
});

export type ContactEnquiry = z.infer<typeof contactEnquirySchema>;

export function contactEmailText(enquiry: ContactEnquiry): string {
  return [
    "NOREVA contact enquiry",
    `Topic: ${enquiry.subject}`,
    `Name: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
    "",
    enquiry.message,
  ].join("\n");
}

export function orderConfirmationEmail(params: {
  customerName: string; orderNumber: string; totalAmount: number; currency: string;
}): { subject: string; text: string } {
  let total: string;
  try {
    total = new Intl.NumberFormat("en-IN", { style: "currency", currency: params.currency, maximumFractionDigits: 2 }).format(params.totalAmount);
  } catch {
    total = params.currency + " " + params.totalAmount.toFixed(2);
  }
  return {
    subject: `NOREVA — Order ${params.orderNumber} confirmed`,
    text: [
      `Hello ${params.customerName},`, "",
      `Your NOREVA order ${params.orderNumber} is confirmed.`,
      `Order total: ${total}`, "", "Thank you for choosing NOREVA.",
    ].join("\n"),
  };
}

export function orderStatusEmail(params: {
  customerName: string; orderNumber: string; status: string;
}): { subject: string; text: string } {
  if (params.status === "shipped" || params.status === "delivered") {
    return fulfilmentEmail({ ...params, status: params.status });
  }
  const status = params.status.replaceAll("_", " ");
  return {
    subject: `NOREVA — Order ${params.orderNumber} update`,
    text: [
      `Hello ${params.customerName},`, "",
      `The current status of your NOREVA order ${params.orderNumber} is ${status}.`,
      "", "Thank you for choosing NOREVA.",
    ].join("\n"),
  };
}

export function fulfilmentEmail(params: {
  customerName: string;
  orderNumber: string;
  status: "shipped" | "delivered";
  carrier?: string;
  tracking?: string;
}): { subject: string; text: string } {
  const shipped = params.status === "shipped";
  const lines = [
    `Hello ${params.customerName},`, "",
    shipped
      ? `Your NOREVA order ${params.orderNumber} has shipped.`
      : `Your NOREVA order ${params.orderNumber} has been delivered.`,
  ];
  if (shipped && params.carrier?.trim()) lines.push(`Carrier: ${params.carrier.trim()}`);
  if (shipped && params.tracking?.trim()) lines.push(`Tracking: ${params.tracking.trim()}`);
  lines.push("", "Thank you for choosing NOREVA.");
  return { subject: `NOREVA — Order ${params.orderNumber} ${shipped ? "shipped" : "delivered"}`, text: lines.join("\n") };
}
