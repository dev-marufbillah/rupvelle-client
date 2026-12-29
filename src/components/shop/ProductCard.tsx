"use client";

/**
 * Demo product card + quick-view modal.
 * All products are DEMO samples (see src/data/demo-products.ts) and are
 * badged as such. Wishlist/cart actions operate on client demo state.
 */

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, Heart, ShoppingBag, X } from "lucide-react";
import { formatBdt } from "@/data/demo-products";
import type { DemoProduct } from "@/data/demo-products";
import { useShop } from "@/store/shop-context";

interface CardProps {
  product: DemoProduct;
  onQuickView: (product: DemoProduct) => void;
}

export function ProductCard({ product, onQuickView }: CardProps) {
  const { addToCart, toggleWishlist, isWishlisted } = useShop();
  const wishlisted = isWishlisted(product.id);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-beige bg-white shadow-sm transition hover:shadow-xl hover:shadow-maroon/10">
      <div className="relative aspect-[3/4] overflow-hidden bg-beige/50">
        <Image
          src={product.image}
          alt={product.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition duration-700 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-maroon">
          Demo
        </span>
        {product.tag ? (
          <span className="absolute bottom-3 left-3 rounded-full bg-maroon/90 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-ivory">
            {product.tag}
          </span>
        ) : null}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-pressed={wishlisted}
          aria-label={(wishlisted ? "Remove from wishlist: " : "Add to wishlist: ") + product.name}
          className={
            "absolute right-3 top-3 rounded-full p-2.5 shadow-sm backdrop-blur transition " +
            (wishlisted
              ? "bg-maroon text-ivory"
              : "bg-white/85 text-maroon hover:bg-white")
          }
        >
          <Heart className="h-4.5 w-4.5" fill={wishlisted ? "currentColor" : "none"} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="absolute inset-x-3 bottom-3 inline-flex translate-y-1 items-center justify-center gap-2 rounded-full bg-white/90 py-2.5 text-xs font-bold uppercase tracking-[0.15em] text-maroon opacity-0 shadow backdrop-blur transition hover:bg-white focus-visible:translate-y-0 focus-visible:opacity-100 group-hover:translate-y-0 group-hover:opacity-100 max-lg:translate-y-0 max-lg:opacity-100"
        >
          <Eye className="h-4 w-4" aria-hidden="true" />
          Quick View
        </button>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
          {product.category} · {product.audience === "women" ? "Women" : "Men"}
        </p>
        <h3 className="font-display mt-1.5 text-xl font-semibold leading-snug text-maroon">
          {product.name}
        </h3>
        <p className="mt-0.5 text-sm text-charcoal/60">{product.nameBn}</p>
        <p className="mt-2.5 flex items-baseline gap-2">
          <span className="text-lg font-bold text-charcoal">{formatBdt(product.priceBdt)}</span>
          {product.compareAtBdt ? (
            <span className="text-sm text-charcoal/45 line-through">
              {formatBdt(product.compareAtBdt)}
            </span>
          ) : null}
        </p>
        <button
          type="button"
          onClick={() =>
            addToCart(product, product.sizes[0] ?? "Free Size", product.colors[0]?.name ?? "Default")
          }
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-maroon py-3 text-xs font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-gold hover:text-maroon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon"
        >
          <ShoppingBag className="h-4 w-4" aria-hidden="true" />
          Add to Cart
        </button>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */

interface QuickViewProps {
  product: DemoProduct | null;
  onClose: () => void;
}

export function QuickViewModal({ product, onClose }: QuickViewProps) {
  const { addToCart, toggleWishlist, isWishlisted, setCartOpen } = useShop();
  const [size, setSize] = useState<string>("");
  const [color, setColor] = useState<string>("");
  const [qty, setQty] = useState(1);

  // Reset selections whenever a new product opens.
  useEffect(() => {
    if (product) {
      setSize(product.sizes[1] ?? product.sizes[0] ?? "Free Size");
      setColor(product.colors[0]?.name ?? "Default");
      setQty(1);
    }
  }, [product]);

  useEffect(() => {
    if (!product) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [product, onClose]);

  const wishlisted = product ? isWishlisted(product.id) : false;

  return (
    <AnimatePresence>
      {product ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex items-end justify-center bg-maroon/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={"Quick view: " + product.name}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative grid max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl md:grid-cols-2"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close quick view"
              className="absolute right-4 top-4 z-10 rounded-full bg-white/90 p-2 text-maroon shadow transition hover:bg-beige"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="relative aspect-[3/4] bg-beige/50 md:aspect-auto md:min-h-[480px]">
              <Image
                src={product.image}
                alt={product.imageAlt}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
              />
              <span className="absolute left-4 top-4 rounded-full bg-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-maroon">
                Demo Product
              </span>
            </div>

            <div className="p-6 md:p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-gold">
                {product.category} · {product.audience === "women" ? "Women" : "Men"}
              </p>
              <h3 className="font-display mt-2 text-3xl font-semibold text-maroon">
                {product.name}
              </h3>
              <p className="mt-1 text-charcoal/60">{product.nameBn}</p>
              <p className="mt-3">
                <span className="text-2xl font-bold text-charcoal">
                  {formatBdt(product.priceBdt)}
                </span>
                {product.compareAtBdt ? (
                  <span className="ml-2 text-charcoal/45 line-through">
                    {formatBdt(product.compareAtBdt)}
                  </span>
                ) : null}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-charcoal/70">
                {product.description}
              </p>

              <p className="mt-6 text-xs font-bold uppercase tracking-[0.18em] text-charcoal/70">
                Size
              </p>
              <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    role="radio"
                    aria-checked={size === s}
                    onClick={() => setSize(s)}
                    className={
                      "min-w-11 rounded-full border px-3.5 py-2 text-sm font-semibold transition " +
                      (size === s
                        ? "border-maroon bg-maroon text-ivory"
                        : "border-beige bg-white text-charcoal hover:border-gold")
                    }
                  >
                    {s}
                  </button>
                ))}
              </div>

              <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-charcoal/70">
                Color — {color}
              </p>
              <div className="mt-2 flex gap-2" role="radiogroup" aria-label="Color">
                {product.colors.map((c) => (
                  <button
                    key={c.name}
                    type="button"
                    role="radio"
                    aria-checked={color === c.name}
                    aria-label={c.name}
                    onClick={() => setColor(c.name)}
                    className={
                      "h-9 w-9 rounded-full border-2 transition " +
                      (color === c.name ? "border-gold scale-110" : "border-beige")
                    }
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>

              <div className="mt-6 flex items-center gap-3">
                <div className="inline-flex items-center rounded-full border border-beige">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3.5 py-2.5 text-lg font-bold text-maroon"
                  >
                    −
                  </button>
                  <span className="min-w-8 text-center font-bold" aria-live="polite">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    onClick={() => setQty((q) => Math.min(10, q + 1))}
                    className="px-3.5 py-2.5 text-lg font-bold text-maroon"
                  >
                    +
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product)}
                  aria-pressed={wishlisted}
                  aria-label={(wishlisted ? "Remove from wishlist " : "Add to wishlist ") + product.name}
                  className={
                    "rounded-full border p-3 transition " +
                    (wishlisted
                      ? "border-maroon bg-maroon text-ivory"
                      : "border-beige text-maroon hover:border-gold")
                  }
                >
                  <Heart className="h-5 w-5" fill={wishlisted ? "currentColor" : "none"} aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCart(product, size, color, qty);
                  onClose();
                  setCartOpen(true);
                }}
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-maroon py-4 text-sm font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-gold hover:text-maroon"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                Add to Cart — {formatBdt(product.priceBdt * qty)}
              </button>
              <p className="mt-3 text-center text-xs leading-relaxed text-charcoal/50">
                Demo পণ্য — আসল পণ্য ও অর্ডার Backend (Phase E) চালু হলে সক্রিয় হবে।
              </p>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
