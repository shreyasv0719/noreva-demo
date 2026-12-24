export const emptyCheckoutFields = {
  name: "", email: "", phone: "", address: "", address2: "", city: "", state: "", postal: "", country: "India",
};

export type CheckoutFields = typeof emptyCheckoutFields;
export type CheckoutErrors = Partial<Record<keyof CheckoutFields, string>>;

export function validateCheckout(fields: CheckoutFields): CheckoutErrors {
  const errors: CheckoutErrors = {};
  if (fields.name.trim().length < 2) errors.name = "Please enter your full name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) errors.email = "Please enter a valid email address.";
  const digits = fields.phone.replace(/\D/g, "");
  if (!/^[+\d\s()-]+$/.test(fields.phone.trim()) || digits.length < 7 || digits.length > 15) {
    errors.phone = "Please enter a valid phone number.";
  }
  for (const key of ["address", "city", "state", "postal", "country"] as const) {
    if (!fields[key].trim()) errors[key] = "This field is required.";
  }
  if (fields.postal.trim() && fields.country.trim().toLowerCase() === "india" && !/^\d{6}$/.test(fields.postal.trim())) {
    errors.postal = "Enter a six-digit Indian PIN code.";
  }
  return errors;
}
