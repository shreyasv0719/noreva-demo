"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { PRODUCTS } from "@/lib/products";
import { migrateWishlist } from "@/lib/storefront-state";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Heart, ShoppingBag, X } from "lucide-react";

export interface CartItem {
  key: string; // `${productId}__${size}__${color}`
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string;
  colorHex: string;
  quantity: number;
}

interface ToastMessage {
  id: number;
  text: string;
  type: "cart" | "wishlist" | "info";
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[]; // slugs and unresolved legacy IDs
  cartCount: number;
  wishlistCount: number;
  isHydrated: boolean;
  addToCart: (item: Omit<CartItem, "key">) => void;
  removeFromCart: (key: string) => void;
  updateQuantity: (key: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (slug: string, productName?: string, productId?: string) => void;
  isWishlisted: (slug: string, productId?: string) => boolean;
  notify: (text: string, type?: ToastMessage["type"]) => void;
}

const CART_STORAGE_KEY = "noreva_cart_v1";
const WISHLIST_STORAGE_KEY = "noreva_wishlist_v1";

function isStoredCartItem(value: unknown): value is CartItem {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return ["key", "productId", "slug", "name", "image", "size", "color", "colorHex"]
    .every((field) => typeof item[field] === "string") &&
    typeof item.price === "number" && Number.isFinite(item.price) &&
    typeof item.quantity === "number" && Number.isInteger(item.quantity) && item.quantity > 0;
}

const StoreContext = createContext<StoreContextValue | undefined>(undefined);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const storageWritable = useRef({ cart: true, wishlist: true });

  // Read each saved list independently and leave unreadable data untouched.
  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (!active) return;
      try {
        const savedCart = window.localStorage.getItem(CART_STORAGE_KEY);
        if (savedCart) {
          const parsed = JSON.parse(savedCart);
          if (Array.isArray(parsed)) {
            if (!parsed.every(isStoredCartItem)) storageWritable.current.cart = false;
            setCart(parsed.filter(isStoredCartItem));
          } else storageWritable.current.cart = false;
        }
      } catch {
        storageWritable.current.cart = false;
      }
      try {
        const savedWishlist = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
        if (savedWishlist) {
          const parsed = JSON.parse(savedWishlist);
          if (Array.isArray(parsed)) {
            if (!parsed.every((entry) => typeof entry === "string")) {
              storageWritable.current.wishlist = false;
            }
            setWishlist(migrateWishlist(parsed.filter((entry): entry is string => typeof entry === "string"), PRODUCTS));
          } else storageWritable.current.wishlist = false;
        }
      } catch {
        storageWritable.current.wishlist = false;
      }
      setIsHydrated(true);
    });
    return () => { active = false; };
  }, []);

  // Persist cart
  useEffect(() => {
    if (!isHydrated || !storageWritable.current.cart) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage errors
    }
  }, [cart, isHydrated]);

  // Persist wishlist
  useEffect(() => {
    if (!isHydrated || !storageWritable.current.wishlist) return;
    try {
      window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage errors
    }
  }, [wishlist, isHydrated]);

  const notify = useCallback((text: string, type: ToastMessage["type"] = "info") => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, text, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const addToCart = useCallback(
    (incoming: Omit<CartItem, "key">) => {
      const key = `${incoming.productId}__${incoming.size}__${incoming.color}`;
      setCart((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key
              ? { ...item, quantity: item.quantity + incoming.quantity }
              : item
          );
        }
        return [...prev, { ...incoming, key }];
      });
      notify(`Added ${incoming.name} (${incoming.size}) to bag`, "cart");
    },
    [notify]
  );

  const removeFromCart = useCallback((key: string) => {
    setCart((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => item.key !== key));
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.key === key ? { ...item, quantity } : item))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const toggleWishlist = useCallback(
    (slug: string, productName?: string, productId?: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(slug) || Boolean(productId && prev.includes(productId));
        if (exists) {
          notify(
            productName ? `Removed ${productName} from wishlist` : "Removed from wishlist",
            "wishlist"
          );
          return prev.filter((id) => id !== slug && id !== productId);
        }
        notify(
          productName ? `Saved ${productName} to wishlist` : "Saved to wishlist",
          "wishlist"
        );
        return [...prev, slug];
      });
    },
    [notify]
  );

  const isWishlisted = useCallback(
    (slug: string, productId?: string) => wishlist.includes(slug) || Boolean(productId && wishlist.includes(productId)),
    [wishlist]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const wishlistCount = wishlist.length;

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      cartCount,
      wishlistCount,
      isHydrated,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      toggleWishlist,
      isWishlisted,
      notify,
    }),
    [
      cart,
      wishlist,
      cartCount,
      wishlistCount,
      isHydrated,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      toggleWishlist,
      isWishlisted,
      notify,
    ]
  );

  return (
    <StoreContext.Provider value={value}>
      {children}
      {/* Toast Notifications */}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed bottom-24 right-5 z-[60] flex flex-col gap-2.5 sm:bottom-6 sm:right-20"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.96 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto flex items-center gap-3 border border-charcoal/15 bg-charcoal px-4 py-3 text-xs tracking-wide text-ivory shadow-lg"
            >
              {toast.type === "cart" && <ShoppingBag className="h-3.5 w-3.5 shrink-0" />}
              {toast.type === "wishlist" && <Heart className="h-3.5 w-3.5 shrink-0" />}
              {toast.type === "info" && <Check className="h-3.5 w-3.5 shrink-0" />}
              <span className="max-w-[260px] leading-snug">{toast.text}</span>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((item) => item.id !== toast.id))
                }
                aria-label="Dismiss notification"
                className="ml-1 text-ivory/60 transition-colors hover:text-ivory"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used within a StoreProvider");
  }
  return ctx;
}

