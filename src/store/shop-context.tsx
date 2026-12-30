"use client";

/**
 * Client-side DEMO shop state (cart + wishlist), persisted in localStorage.
 *
 * Honesty rules:
 *  - Works on DEMO products only (see src/data/demo-products.ts).
 *  - Checkout creates a demo Cash-on-Delivery order saved locally
 *    (src/lib/catalog.ts), manageable in /admin; real payments arrive
 *    with the server API + MongoDB phase (Phase E).
 *  - Prices/stock correctness will be re-verified server-side later.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { DEMO_PRODUCTS } from "@/data/demo-products";
import { HERO_SET_PRODUCTS } from "@/components/hero/hero-sets";
import { ORBIT_PRODUCTS } from "@/components/hero/orbit-catalog";
import { RAIL_PRODUCTS } from "@/data/rail-stops";
import { CATALOG_EVENT, effectiveProducts, loadCatalog } from "@/lib/catalog";
import type { DemoProduct } from "@/data/demo-products";

export interface CartItem {
  productId: string;
  size: string;
  color: string;
  qty: number;
}

interface ShopContextValue {
  cartItems: CartItem[];
  wishlist: string[];
  cartCount: number;
  subtotalBdt: number;
  cartOpen: boolean;
  toast: string | null;
  /** Rail hero category: "signature" (video garments) or an orbit category id. */
  heroCategoryId: string;
  /** Pending "open this in the hero" request from below-hero sections. */
  heroFocus: { categoryId: string; productId: string | null; nonce: number } | null;
  openInHero: (categoryId: string, productId?: string) => void;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: DemoProduct, size: string, color: string, qty?: number) => void;
  updateQty: (index: number, qty: number) => void;
  removeFromCart: (index: number) => void;
  clearCart: () => void;
  toggleWishlist: (product: DemoProduct) => void;
  isWishlisted: (productId: string) => boolean;
}

const ShopContext = createContext<ShopContextValue | null>(null);

const CART_KEY = "rupvelle-demo-cart-v1";
const WISHLIST_KEY = "rupvelle-demo-wishlist-v1";

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function ShopProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [catalogVersion, setCatalogVersion] = useState(0);

  /* Re-price the bag when the admin edits the catalog. */
  useEffect(() => {
    const bump = () => setCatalogVersion((v) => v + 1);
    window.addEventListener(CATALOG_EVENT, bump);
    window.addEventListener("storage", bump);
    return () => {
      window.removeEventListener(CATALOG_EVENT, bump);
      window.removeEventListener("storage", bump);
    };
  }, []);
  const [heroCategoryId, setHeroCategoryId] = useState("signature");
  const [heroFocus, setHeroFocus] = useState<{
    categoryId: string;
    productId: string | null;
    nonce: number;
  } | null>(null);

  const openInHero = useCallback((categoryId: string, productId?: string) => {
    setHeroCategoryId(categoryId);
    setHeroFocus({ categoryId, productId: productId ?? null, nonce: Date.now() });
  }, []);
  const [toast, setToast] = useState<string | null>(null);

  // Load persisted demo state after mount (avoids hydration mismatch).
  useEffect(() => {
    setCartItems(readStorage<CartItem[]>(CART_KEY, []));
    setWishlist(readStorage<string[]>(WISHLIST_KEY, []));
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cartItems));
    } catch {
      // storage unavailable — cart simply stays in-memory
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // ignore
    }
  }, [wishlist]);

  useEffect(() => {
    if (!toast) return undefined;
    const t = window.setTimeout(() => setToast(null), 2600);
    return () => window.clearTimeout(t);
  }, [toast]);

  const addToCart = useCallback(
    (product: DemoProduct, size: string, color: string, qty = 1) => {
      setCartItems((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === product.id && i.size === size && i.color === color,
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: Math.min(next[idx].qty + qty, 10) };
          return next;
        }
        return [...prev, { productId: product.id, size, color, qty }];
      });
      setToast("Cart-এ যোগ হয়েছে (Demo): " + product.nameBn);
    },
    [],
  );

  const updateQty = useCallback((index: number, qty: number) => {
    setCartItems((prev) =>
      qty <= 0
        ? prev.filter((_, i) => i !== index)
        : prev.map((item, i) => (i === index ? { ...item, qty: Math.min(qty, 10) } : item)),
    );
  }, []);

  const removeFromCart = useCallback((index: number) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const toggleWishlist = useCallback((product: DemoProduct) => {
    setWishlist((prev) => {
      const exists = prev.includes(product.id);
      setToast(
        exists
          ? "Wishlist থেকে সরানো হয়েছে: " + product.nameBn
          : "Wishlist-এ যোগ হয়েছে: " + product.nameBn,
      );
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
    });
  }, []);

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist],
  );

  const { cartCount, subtotalBdt } = useMemo(() => {
    void catalogVersion; // re-price when the admin edits the catalog
    let count = 0;
    let total = 0;
    for (const item of cartItems) {
      const product =
        effectiveProducts(loadCatalog()).find((p) => p.id === item.productId) ??
        DEMO_PRODUCTS.find((p) => p.id === item.productId) ??
        HERO_SET_PRODUCTS.find((p) => p.id === item.productId) ??
        ORBIT_PRODUCTS.find((p) => p.id === item.productId) ??
        RAIL_PRODUCTS.find((p) => p.id === item.productId);
      count += item.qty;
      if (product) total += product.priceBdt * item.qty;
    }
    return { cartCount: count, subtotalBdt: total };
  }, [cartItems, catalogVersion]);

  const value: ShopContextValue = {
    cartItems,
    wishlist,
    cartCount,
    subtotalBdt,
    cartOpen,
    heroCategoryId,
    heroFocus,
    openInHero,
    toast,
    setCartOpen,
    addToCart,
    updateQty,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop(): ShopContextValue {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside <ShopProvider>");
  return ctx;
}
