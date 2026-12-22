export type PreviewProduct = {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  sizes: string[];
  images: string[];
};

export type PreviewCustomer = { id: string; name: string; email: string; city: string };
export type PreviewOrder = {
  id: string;
  customerId: string;
  date: string;
  status: "pending" | "processing" | "shipped" | "delivered";
  items: { name: string; quantity: number; price: number }[];
};

export const PREVIEW_CATEGORIES = ["Streetwear", "Essentials", "Outerwear", "Accessories"];
export const PREVIEW_IMAGES = [
  "/images/prod-wool-overcoat.jpg",
  "/images/prod-ivory-tee.jpg",
  "/images/prod-hoodie.jpg",
  "/images/prod-tote.jpg",
  "/images/prod-jacket.jpg",
  "/images/prod-sunglasses.jpg",
];
export const PREVIEW_PRODUCTS: PreviewProduct[] = [
  { id: "p1", name: "Obsidian Overcoat", description: "An elongated wool-blend silhouette.", price: 3800, category: "Outerwear", sizes: ["S", "M", "L"], images: [PREVIEW_IMAGES[0]] },
  { id: "p2", name: "Ivory Mock Tee", description: "A heavyweight cotton everyday tee.", price: 680, category: "Essentials", sizes: ["S", "M", "L", "XL"], images: [PREVIEW_IMAGES[1]] },
  { id: "p3", name: "Signal Hoodie", description: "Relaxed heavyweight fleece.", price: 1480, category: "Streetwear", sizes: ["M", "L", "XL"], images: [PREVIEW_IMAGES[2]] },
  { id: "p4", name: "Monolith Tote", description: "A structured leather carryall.", price: 2900, category: "Accessories", sizes: ["One Size"], images: [PREVIEW_IMAGES[3]] },
];
export const PREVIEW_CUSTOMERS: PreviewCustomer[] = [
  { id: "c1", name: "Aarav Mehta", email: "aarav@example.com", city: "Mumbai" },
  { id: "c2", name: "Mira Kapoor", email: "mira@example.com", city: "Delhi" },
  { id: "c3", name: "Rohan Shah", email: "rohan@example.com", city: "Pune" },
  { id: "c4", name: "Anaya Rao", email: "anaya@example.com", city: "Bengaluru" },
];
export const PREVIEW_ORDERS: PreviewOrder[] = [
  { id: "NRV-P104", customerId: "c1", date: "2026-12-20", status: "pending", items: [{ name: "Signal Hoodie", quantity: 1, price: 1480 }] },
  { id: "NRV-P103", customerId: "c2", date: "2026-12-19", status: "processing", items: [{ name: "Obsidian Overcoat", quantity: 1, price: 3800 }] },
  { id: "NRV-P102", customerId: "c3", date: "2026-12-18", status: "shipped", items: [{ name: "Ivory Mock Tee", quantity: 2, price: 680 }] },
  { id: "NRV-P101", customerId: "c4", date: "2026-12-17", status: "delivered", items: [{ name: "Monolith Tote", quantity: 1, price: 2900 }] },
];

export function previewOrderTotal(order: PreviewOrder) {
  return order.items.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

export function previewMoney(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", maximumFractionDigits: 2, minimumFractionDigits: 0,
  }).format(value);
}
