import type { Metadata } from "next";
import { CartClient } from "@/components/CartClient";

export const metadata: Metadata = {
  title: "Shopping Bag",
  description: "Review your selected NOREVA pieces and estimated demo total.",
  alternates: {
    canonical: "/cart",
  },
};

export default function CartPage() {
  return <CartClient />;
}

