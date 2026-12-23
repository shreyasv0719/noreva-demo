import type { AdminCatalogProduct } from "./admin-catalog";
import { isProductImageSource } from "./product-display";
import type { ProductColor } from "./products";

export type ProductForm = {
  name: string;
  slug: string;
  subtitle: string;
  description: string;
  price: string;
  originalPrice: string;
  categoryId: string;
  images: string[];
  sizes: string;
  colors: ProductColor[];
  fabric: string;
  fit: string;
  stock: string;
  active: boolean;
  featured: boolean;
  isNew: boolean;
  isBestseller: boolean;
};

export type FormErrors = Partial<Record<keyof ProductForm, string>>;

export function makeProductForm(product?: AdminCatalogProduct): ProductForm {
  return {
    name: product?.name ?? "", slug: product?.slug ?? "", subtitle: product?.subtitle ?? "",
    description: product?.description ?? "", price: product ? String(product.price) : "",
    originalPrice: product?.originalPrice == null ? "" : String(product.originalPrice),
    categoryId: product?.categoryId ?? "", images: product?.images.length ? [...product.images] : [""],
    sizes: product?.sizes.join(", ") ?? "", colors: product?.colors.length ? product.colors.map(c => ({ ...c })) : [],
    fabric: product?.fabric ?? "", fit: product?.fit ?? "", stock: product ? String(product.stock) : "",
    active: product?.active ?? true, featured: product?.featured ?? false,
    isNew: product?.isNew ?? false, isBestseller: product?.isBestseller ?? false,
  };
}

export function productSlug(name: string): string {
  return name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function parseSizes(value: string): string[] {
  return value.split(",").map(s => s.trim()).filter(Boolean);
}

export function validateProductForm(form: ProductForm, categoryIds: string[], otherSlugs: string[]): FormErrors {
  const errors: FormErrors = {};
  if (!form.name.trim()) errors.name = "Enter a product name.";
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(form.slug.trim())) {
    errors.slug = "Use lowercase letters, numbers and single hyphens.";
  } else if (otherSlugs.includes(form.slug.trim())) {
    errors.slug = "This slug is already in the loaded catalogue.";
  }
  if (!form.description.trim()) errors.description = "Enter a description.";
  const money = (value: string) => /^\d{1,8}(?:\.\d{1,2})?$/.test(value.trim()) && Number.isFinite(Number(value));
  if (!money(form.price)) errors.price = "Enter a non-negative INR price with up to two decimal places.";
  if (form.originalPrice.trim() && (!money(form.originalPrice) || Number(form.originalPrice) < Number(form.price))) {
    errors.originalPrice = "Enter an original price at least as high as the price, or leave it blank.";
  }
  if (!categoryIds.includes(form.categoryId)) errors.categoryId = "Select an available category.";
  if (!/^\d+$/.test(form.stock.trim()) || Number(form.stock) > 2147483647) {
    errors.stock = "Enter a whole stock quantity of zero or more.";
  }
  if (form.images.some(url => url.trim() && !isProductImageSource(url.trim()))) {
    errors.images = "Use a local image path or an HTTP(S) image URL.";
  }
  const sizes = parseSizes(form.sizes);
  if (!sizes.length || new Set(sizes.map(s => s.toLowerCase())).size !== sizes.length) {
    errors.sizes = "Enter at least one size, with no duplicates.";
  }
  if (!form.colors.length || form.colors.some(c => !c.name.trim() || !/^#[0-9a-f]{6}$/i.test(c.hex)) ||
    new Set(form.colors.map(c => c.name.trim().toLowerCase())).size !== form.colors.length) {
    errors.colors = "Add unique colour names and six-digit hex values, such as #141413.";
  }
  return errors;
}
