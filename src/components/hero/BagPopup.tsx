"use client";

/**
 * "Your Bag" popup for the standalone orbit hero (/hero).
 * Centered modal over a blurred backdrop: line items with size and
 * colour, quantity steppers, remove buttons and the BDT subtotal.
 * Checkout stays a Demo notice until the Phase E backend is live —
 * no order is ever created from this state.
 */

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Info, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { DEMO_PRODUCTS, formatBdt } from "@/data/demo-products";
import type { DemoProduct } from "@/data/demo-products";
import { HERO_SET_PRODUCTS } from "./hero-sets";
import { ORBIT_PRODUCTS } from "./orbit-catalog";
import { useShop } from "@/store/shop-context";

function findProduct(productId: string): DemoProduct | undefined {
  return (
    DEMO_PRODUCTS.find((p) => p.id === productId) ??
    HERO_SET_PRODUCTS.find((p) => p.id === productId) ??
    ORBIT_PRODUCTS.find((p) => p.id === productId)
  );
}

export default function BagPopup() {
  const { cartOpen, setCartOpen, cartItems, subtotalBdt, updateQty, removeFromCart } = useShop();
  const [notice, setNotice] = useState(false);

  return (
    <AnimatePresence>
      {cartOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[96] flex items-center justify-center p-4"
          role="presentation"
        >
          <div
            className="absolute inset-0 bg-maroon/50 backdrop-blur-md"
            onClick={() => setCartOpen(false)}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Your bag (demo)"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="relative z-10 flex max-h-[88svh] w-full max-w-md flex-col rounded-3xl bg-ivory shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-beige px-6 py-5">
              <h2 className="font-display text-2xl font-semibold text-maroon">
                Your Bag <span className="text-base text-gold">(Demo)</span>
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="rounded-full p-2 text-maroon transition hover:bg-beige/70"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center gap-4 px-8 py-12 text-center">
                <ShoppingBag className="h-12 w-12 text-beige" aria-hidden="true" />
                <p className="font-display text-2xl text-maroon">Your bag is empty</p>
                <p className="max-w-xs text-sm leading-relaxed text-charcoal/60">
                  Tap a card around the model, or press Add to Bag — your picks will
                  appear here.
                </p>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="mt-2 rounded-full bg-maroon px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-gold hover:text-maroon"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <ul className="flex-1 space-y-4 overflow-y-auto px-6 py-5">
                  {cartItems.map((item, index) => {
                    const product = findProduct(item.productId);
                    if (!product) return null;
                    return (
                      <li
                        key={item.productId + item.size + item.color}
                        className="flex gap-4 rounded-2xl border border-beige bg-white p-3"
                      >
                        <div className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-beige/50">
                          <Image
                            src={product.image}
                            alt={product.imageAlt}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-display truncate text-lg font-semibold text-maroon">
                            {product.name}
                          </p>
                          <p className="text-xs text-charcoal/60">
                            {item.size} · {item.color}
                          </p>
                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border border-beige">
                              <button
                                type="button"
                                aria-label="Decrease quantity"
                                onClick={() => updateQty(index, item.qty - 1)}
                                className="px-2.5 py-1 text-maroon"
                              >
                                <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                              <span className="min-w-7 text-center text-sm font-bold">
                                {item.qty}
                              </span>
                              <button
                                type="button"
                                aria-label="Increase quantity"
                                onClick={() => updateQty(index, item.qty + 1)}
                                className="px-2.5 py-1 text-maroon"
                              >
                                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                              </button>
                            </div>
                            <span className="text-sm font-bold text-charcoal">
                              {formatBdt(product.priceBdt * item.qty)}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(index)}
                          aria-label={"Remove " + product.name + " from bag"}
                          className="self-start rounded-full p-1.5 text-charcoal/50 transition hover:bg-beige/70 hover:text-maroon"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </li>
                    );
                  })}
                </ul>

                <div className="border-t border-beige px-6 py-5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-semibold uppercase tracking-[0.15em] text-charcoal/60">
                      Subtotal (Demo)
                    </span>
                    <span className="text-lg font-bold text-maroon">
                      {formatBdt(subtotalBdt)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-charcoal/50">
                    Delivery charge Checkout-এ যোগ হবে (Backend চালু হলে)।
                  </p>
                  <button
                    type="button"
                    onClick={() => setNotice(true)}
                    className="mt-4 w-full rounded-full bg-maroon py-4 text-sm font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-gold hover:text-maroon"
                  >
                    Checkout
                  </button>
                  <AnimatePresence>
                    {notice && (
                      <motion.p
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        role="status"
                        className="mt-3 flex items-start gap-2 rounded-xl border border-gold/60 bg-beige/60 px-4 py-3 text-xs leading-relaxed text-charcoal/80"
                      >
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden="true" />
                        <span>
                          Checkout এখনো চালু হয়নি — Cash on Delivery অর্ডার Server
                          API + MongoDB (Phase E) সক্রিয় হলে তৈরি করা যাবে। এই
                          Demo Bag-এ কোনো অর্ডার তৈরি হয়নি।
                        </span>
                      </motion.p>
                    )}
                  </AnimatePresence>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
