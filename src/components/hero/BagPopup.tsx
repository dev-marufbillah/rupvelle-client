"use client";

/**
 * "Your bag" popup for the standalone orbit hero (/hero), modelled
 * on the owner's reference: a cream card centred over the blurred
 * hero (nothing else visible), a plain item list — name, size ·
 * colour · qty, BDT price and a small minus-circle per row — then
 * the Total. Checkout stays a Demo notice until the Phase E backend
 * is live; no order is ever created from this state.
 */

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Info, Minus, X } from "lucide-react";
import { DEMO_PRODUCTS, formatBdt } from "@/data/demo-products";
import type { DemoProduct } from "@/data/demo-products";
import { HERO_SET_PRODUCTS } from "./hero-sets";
import { ORBIT_PRODUCTS } from "./orbit-catalog";
import { RAIL_PRODUCTS } from "@/data/rail-stops";
import { useShop } from "@/store/shop-context";

function findProduct(productId: string): DemoProduct | undefined {
  return (
    DEMO_PRODUCTS.find((p) => p.id === productId) ??
    HERO_SET_PRODUCTS.find((p) => p.id === productId) ??
    ORBIT_PRODUCTS.find((p) => p.id === productId) ??
    RAIL_PRODUCTS.find((p) => p.id === productId)
  );
}

export default function BagPopup() {
  const { cartOpen, setCartOpen, cartItems, subtotalBdt, updateQty } = useShop();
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
            className="absolute inset-0 bg-[#06231A]/60 backdrop-blur-[7px]"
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
            className="relative z-10 flex max-h-[88svh] w-full max-w-[380px] flex-col rounded-[10px] border border-black/10 bg-[#FBF8F1] shadow-2xl"
          >
            <div className="flex items-start justify-between px-6 pb-4 pt-5">
              <h2 className="font-display text-[22px] font-semibold leading-none text-[#33251B]">
                Your bag
                <span className="ml-2 align-middle font-sans text-[10px] font-bold uppercase tracking-[0.2em] text-gold">
                  Demo
                </span>
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close bag"
                className="rounded-full p-1 text-[#33251B]/70 transition hover:bg-black/5 hover:text-[#33251B]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {cartItems.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-8 pb-10 pt-4 text-center">
                <p className="font-display text-xl text-[#33251B]">Your bag is empty</p>
                <p className="max-w-xs text-sm leading-relaxed text-charcoal/60">
                  Add a piece from the rail — your picks will appear here.
                </p>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  className="mt-3 rounded-full bg-maroon px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-gold hover:text-maroon"
                >
                  Continue Shopping
                </button>
              </div>
            ) : (
              <>
                <ul className="max-h-[46svh] flex-1 divide-y divide-[#E7DECD] overflow-y-auto border-t border-[#E7DECD]">
                  {cartItems.map((item, index) => {
                    const product = findProduct(item.productId);
                    if (!product) return null;
                    return (
                      <li
                        key={item.productId + item.size + item.color}
                        className="flex items-start justify-between gap-3 px-6 py-4"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[15px] font-semibold text-[#33251B]">
                            {product.name}
                          </p>
                          <p className="mt-0.5 text-xs text-charcoal/55">
                            {item.size} · {item.color} · Qty {item.qty}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2.5">
                          <span className="text-[15px] font-semibold text-[#33251B]">
                            {formatBdt(product.priceBdt * item.qty)}
                          </span>
                          <button
                            type="button"
                            aria-label={"Remove one " + product.name + " from bag"}
                            onClick={() => updateQty(index, item.qty - 1)}
                            className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-charcoal/35 text-charcoal/70 transition hover:border-maroon hover:text-maroon"
                          >
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="border-t border-[#E7DECD] px-6 py-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[15px] font-medium text-[#33251B]">Total</span>
                    <span className="text-[15px] font-bold text-[#33251B]">
                      {formatBdt(subtotalBdt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-charcoal/45">
                    Delivery charge checkout-এ যোগ হবে (Demo)।
                  </p>
                  <button
                    type="button"
                    onClick={() => setNotice(true)}
                    className="mt-4 w-full rounded-full bg-maroon py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-gold hover:text-maroon"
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
