import { z } from "zod";

export const addressFieldsSchema = z.object({
  full_name: z.string().trim().min(2, "Enter the recipient's full name.").max(120, "Name must be 120 characters or fewer."),
  phone: z.string().trim().max(20, "Phone must be 20 characters or fewer.")
    .refine(value => /^[+\d\s()-]+$/.test(value) && value.replace(/\D/g, "").length >= 7 && value.replace(/\D/g, "").length <= 15, "Enter a valid phone number."),
  address_line_1: z.string().trim().min(4, "Enter a street address.").max(200, "Address must be 200 characters or fewer."),
  address_line_2: z.string().trim().max(200, "Address must be 200 characters or fewer."),
  city: z.string().trim().min(2, "Enter a city.").max(100, "City must be 100 characters or fewer."),
  state: z.string().trim().min(2, "Enter a state or region.").max(100, "State must be 100 characters or fewer."),
  postal_code: z.string().trim().min(3, "Enter a postal code.").max(20, "Postal code must be 20 characters or fewer."),
  country: z.string().trim().min(2, "Enter a country.").max(80, "Country must be 80 characters or fewer."),
  is_default: z.boolean(),
}).superRefine((value, context) => {
  if (value.country.toLowerCase() === "india" && !/^\d{6}$/.test(value.postal_code)) {
    context.addIssue({ code: "custom", path: ["postal_code"], message: "Enter a six-digit Indian PIN code." });
  }
});

export type AddressFields = z.infer<typeof addressFieldsSchema>;
export type PreviewAddress = AddressFields & { id: string };
export type AddressErrors = Partial<Record<keyof AddressFields, string>>;

export const addressListSchema = z.array(z.object({
  id: z.string().min(1),
  full_name: z.string(),
  phone: z.string(),
  address_line_1: z.string(),
  address_line_2: z.string().nullable().optional(),
  city: z.string(),
  state: z.string(),
  postal_code: z.string(),
  country: z.string(),
  is_default: z.boolean(),
})).transform(rows => rows.map(row => ({ ...row, address_line_2: row.address_line_2 ?? "" })));

export function emptyAddress(name = "", phone = ""): AddressFields {
  return {
    full_name: name, phone, address_line_1: "", address_line_2: "", city: "",
    state: "", postal_code: "", country: "India", is_default: false,
  };
}

export function validateAddress(value: AddressFields): { value: AddressFields | null; errors: AddressErrors } {
  const parsed = addressFieldsSchema.safeParse(value);
  if (parsed.success) return { value: parsed.data, errors: {} };
  const errors: AddressErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0] as keyof AddressFields;
    if (!errors[key]) errors[key] = issue.message;
  }
  return { value: null, errors };
}

/** These helpers only transform the in-memory preview list. */
export function upsertPreviewAddress(addresses: PreviewAddress[], address: PreviewAddress): PreviewAddress[] {
  const exists = addresses.some(item => item.id === address.id);
  const next = addresses.map(item => item.id === address.id ? address :
    address.is_default ? { ...item, is_default: false } : item);
  return exists ? next : [...next, address];
}

export function removePreviewAddress(addresses: PreviewAddress[], id: string): PreviewAddress[] {
  return addresses.filter(address => address.id !== id);
}

export function defaultPreviewAddress(addresses: PreviewAddress[], id: string): PreviewAddress[] {
  if (!addresses.some(address => address.id === id)) return addresses;
  return addresses.map(address => ({ ...address, is_default: address.id === id }));
}
