import "server-only";
import { isEmailConfigured } from "./supabase/env";
import { contactEmailText, fulfilmentEmail, type ContactEnquiry } from "./communications";

export interface EmailResult {
  sent: boolean;
  reason?: string;
}

async function sendEmail(params: {
  to: string;
  subject: string;
  html?: string;
  text?: string;
}): Promise<EmailResult> {
  if (!isEmailConfigured()) {
    return {
      sent: false,
      reason:
        "Email provider not configured (set RESEND_API_KEY and EMAIL_FROM in environment variables).",
    };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: params.to,
        subject: params.subject,
        html: params.html,
        text: params.text,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return { sent: false, reason: `Provider error (${res.status}): ${errText}` };
    }
    return { sent: true };
  } catch (err) {
    return {
      sent: false,
      reason: err instanceof Error ? err.message : "Network error sending email",
    };
  }
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  totalAmount: number;
  currency: string;
}): Promise<EmailResult> {
  return sendEmail({
    to: params.to,
    subject: `NOREVA — Order ${params.orderNumber} Confirmed`,
    html: `<div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#141413;">
      <h1 style="letter-spacing:0.2em;font-size:20px;">NOREVA</h1>
      <p>Hello ${params.customerName},</p>
      <p>Your order <strong>${params.orderNumber}</strong> has been confirmed.</p>
      <p>Total: <strong>${params.currency} ${params.totalAmount.toFixed(2)}</strong></p>
      <p style="color:#6b655d;font-size:12px;">Thank you for choosing NOREVA.</p>
    </div>`,
  });
}

export async function sendOrderStatusUpdateEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  status: string;
}): Promise<EmailResult> {
  return sendEmail({
    to: params.to,
    subject: `NOREVA — Order ${params.orderNumber} Update: ${params.status}`,
    html: `<div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#141413;">
      <h1 style="letter-spacing:0.2em;font-size:20px;">NOREVA</h1>
      <p>Hello ${params.customerName},</p>
      <p>Your order <strong>${params.orderNumber}</strong> status is now: <strong>${params.status.replaceAll("_", " ")}</strong>.</p>
    </div>`,
  });
}

export async function sendAdminNewOrderEmail(params: {
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  totalAmount: number;
  currency: string;
}): Promise<EmailResult> {
  const adminEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!adminEmail) {
    return {
      sent: false,
      reason: "ADMIN_NOTIFICATION_EMAIL not configured.",
    };
  }
  return sendEmail({
    to: adminEmail,
    subject: `[NOREVA Admin] Paid Order ${params.orderNumber}`,
    html: `<div style="font-family:sans-serif;max-width:560px;margin:0 auto;color:#141413;">
      <h2>New Paid Order Received</h2>
      <p><strong>Order:</strong> ${params.orderNumber}</p>
      <p><strong>Customer:</strong> ${params.customerName} (${params.customerEmail})</p>
      <p><strong>Total:</strong> ${params.currency} ${params.totalAmount.toFixed(2)}</p>
    </div>`,
  });
}


/** Deliver an enquiry to the configured studio inbox. */
export async function sendContactEnquiry(enquiry: ContactEnquiry): Promise<EmailResult> {
  const to = process.env.CONTACT_EMAIL || process.env.ADMIN_NOTIFICATION_EMAIL;
  if (!to) return { sent: false, reason: "Contact inbox is not configured." };
  return sendEmail({ to, subject: "NOREVA contact enquiry", text: contactEmailText(enquiry) });
}

/** Prepare a fulfilment notification for callers with a recorded order status. */
export async function sendFulfilmentEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  status: "shipped" | "delivered";
  carrier?: string;
  tracking?: string;
}): Promise<EmailResult> {
  return sendEmail({ to: params.to, ...fulfilmentEmail(params) });
}
