import type { Metadata } from "next";
import { WishlistClient } from "@/components/WishlistClient";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Your saved NOREVA fashion and streetwear pieces.",
  alternates: {
    canonical: "/wishlist",
  },
};

export default function WishlistPage() {
  return <WishlistClient />;
}

