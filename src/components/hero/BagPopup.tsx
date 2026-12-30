"use client";

/**
 * "Your bag" popup: cream card over the blurred hero, plain item
 * list — name, size · colour · qty, BDT price and a minus per row —
 * then the Total and a demo Cash-on-Delivery checkout form.
 * Placing an order saves it locally (src/lib/catalog.ts) where the
 * admin panel (/admin) manages it; the bag empties after ordering.
 */

import { useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Minus, X } from "lucide-react";
import { DEMO_PRODUCTS, formatBdt } from "@/data/demo-products";
import type { DemoProduct } from "@/data/demo-products";
import { HERO_SET_PRODUCTS } from "./hero-sets";
import { ORBIT_PRODUCTS } from "./orbit-catalog";
import { RAIL_PRODUCTS } from "@/data/rail-stops";
import { createOrder, effectiveProducts, loadCatalog } from "@/lib/catalog";
import type { OrderItem } from "@/lib/catalog";
import { useShop } from "@/store/shop-context";

function findProduct(productId: string): DemoProduct | undefined {
  return (
    effectiveProducts(loadCatalog()).find((p) => p.id === productId) ??
    DEMO_PRODUCTS.find((p) => p.id === productId) ??
    HERO_SET_PRODUCTS.find((p) => p.id === productId) ??
    ORBIT_PRODUCTS.find((p) => p.id === productId) ??
    RAIL_PRODUCTS.find((p) => p.id === productId)
  );
}

const fieldCls =
  "w-full rounded-lg border border-[#E7DECD] bg-white px-3 py-2.5 text-sm text-charcoal outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/25";

export default function BagPopup() {
  const { cartOpen, setCartOpen, cartItems, subtotalBdt, updateQty, clearCart } =
    useShop();
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [placedId, setPlacedId] = useState<string | null>(null);

  const close = () => {
    setCartOpen(false);
    setPlacedId(null);
    setCheckoutOpen(false);
  };

  const placeOrder = (e: FormEvent) => {
    e.preventDefault();
    const items: OrderItem[] = [];
    for (const item of cartItems) {
      const product = findProduct(item.productId);
      if (!product) continue;
      items.push({
        productId: product.id,
        name: product.name,
        size: item.size,
        color: item.color,
        qty: item.qty,
        priceBdt: product.priceBdt,
      });
    }
    if (items.length === 0) return;
    const total = items.reduce((sum, it) => sum + it.priceBdt * it.qty, 0);
    const order = createOrder({
      customer: {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
      },
      items,
      total,
    });
    setPlacedId(order.id);
    clearCart();
    setCheckoutOpen(false);
  };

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
            onClick={close}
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
                onClick={close}
                aria-label="Close bag"
                className="rounded-full p-1 text-[#33251B]/70 transition hover:bg-black/5 hover:text-[#33251B]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {placedId ? (
              <div className="flex flex-col items-center gap-3 px-8 pb-10 pt-4 text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gold/20 text-maroon">
                  <Check className="h-6 w-6" aria-hidden="true" />
                </span>
                <p className="font-display text-xl text-[#33251B]">
                  Order placed!
                </p>
                <p className="max-w-xs text-sm leading-relaxed text-charcoal/60">
                  Order <b className="text-[#33251B]">{placedId}</b> তৈরি
                  হয়েছে (Demo Cash on Delivery)। Admin panel-এ (/admin)
                  গিয়ে status দেখা ও বদলানো যাবে।
                </p>
                <button
                  type="button"
                  onClick={close}
                  className="mt-3 rounded-full bg-maroon px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-gold hover:text-maroon"
                >
                  Continue Shopping
                </button>
              </div>
            ) : cartItems.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-8 pb-10 pt-4 text-center">
                <p className="font-display text-xl text-[#33251B]">
                  Your bag is empty
                </p>
                <p className="max-w-xs text-sm leading-relaxed text-charcoal/60">
                  Add a piece from the rail — your picks will appear here.
                </p>
                <button
                  type="button"
                  onClick={close}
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
                            aria-label={
                              "Remove one " + product.name + " from bag"
                            }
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
                    <span className="text-[15px] font-medium text-[#33251B]">
                      Total
                    </span>
                    <span className="text-[15px] font-bold text-[#33251B]">
                      {formatBdt(subtotalBdt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[11px] text-charcoal/45">
                    Delivery charge checkout-এ যোগ হবে (Demo)।
                  </p>

                  {checkoutOpen ? (
                    <form
                      onSubmit={placeOrder}
                      className="mt-4 space-y-2.5"
                    >
                      <input
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="আপনার নাম"
                        autoComplete="name"
                        className={fieldCls}
                      />
                      <input
                        required
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="মোবাইল নম্বর (01…)"
                        autoComplete="tel"
                        className={fieldCls}
                      />
                      <textarea
                        required
                        rows={2}
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="ঠিকানা (বাসা / এলাকা / শহর)"
                        autoComplete="street-address"
                        className={fieldCls}
                      />
                      <button
                        type="submit"
                        className="w-full rounded-full bg-maroon py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-gold hover:text-maroon"
                      >
                        Order confirm করুন — Cash on Delivery
                      </button>
                      <button
                        type="button"
                        onClick={() => setCheckoutOpen(false)}
                        className="w-full pt-1 text-center text-[11px] font-bold uppercase tracking-[0.16em] text-charcoal/55 transition hover:text-maroon"
                      >
                        ← Bag-এ ফিরুন
                      </button>
                      <p className="text-center text-[11px] text-charcoal/45">
                        Demo order — admin panel-এ manage করা যাবে।
                      </p>
                    </form>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setCheckoutOpen(true)}
                      className="mt-4 w-full rounded-full bg-maroon py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-gold hover:text-maroon"
                    >
                      Checkout
                    </button>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
