"use server";

import { contactEnquirySchema } from "@/lib/communications";
import { sendContactEnquiry } from "@/lib/email";

export async function submitContactEnquiry(input: unknown): Promise<{ sent: boolean; message: string }> {
  const parsed = contactEnquirySchema.safeParse(input);
  if (!parsed.success) return { sent: false, message: parsed.error.issues[0]?.message ?? "Check your enquiry details." };
  try {
    const result = await sendContactEnquiry(parsed.data);
    return result.sent
      ? { sent: true, message: "Your enquiry has been sent to the NOREVA team." }
      : { sent: false, message: "The enquiry service is currently unavailable. Please try again later." };
  } catch {
    return { sent: false, message: "The enquiry service is currently unavailable. Please try again later." };
  }
}
