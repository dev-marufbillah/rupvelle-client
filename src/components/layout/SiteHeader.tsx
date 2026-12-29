"use client";

/**
 * Site header — restyled to the reference video's deep-green boutique
 * theme (dark green bar, ivory wordmark, bag with count). Cart and
 * wishlist behaviour is unchanged (shop context).
 */

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Heart, Menu, ShoppingBag, X } from "lucide-react";
import { useShop } from "@/store/shop-context";

const NAV_LINKS = [
  { label: "Home", href: "#top" },
  { label: "Women", href: "#womens-collection" },
  { label: "Men", href: "#mens-collection" },
  { label: "New Arrivals", href: "#new-arrivals" },
  { label: "Collections", href: "#collections" },
  { label: "Sale", href: "#promo" },
] as const;

function CountBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#C6A15B] px-1 text-[10px] font-bold text-[#0B2E21]">
      {count}
    </span>
  );
}

export default function SiteHeader() {
  const { cartCount, wishlist, setCartOpen } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div className="bg-[#06231A] px-4 py-2 text-center text-[10px] font-bold uppercase tracking-[0.25em] text-[#F7F3EA]/75">
        New Season Editorial · সারাদেশে Cash on Delivery
        <span className="ml-2 rounded-full bg-[#C6A15B] px-2 py-0.5 text-[9px] font-bold text-[#0B2E21]">
          Demo Preview
        </span>
      </div>

      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0B2E21]/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-12">
          <a
            href="#top"
            className="font-display text-2xl font-semibold tracking-[0.35em] text-[#F7F3EA]"
            aria-label="RUPVELLE — Home"
          >
            RUPVELLE
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F7F3EA]/75 transition hover:text-[#C6A15B]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <a
              href="#featured-products"
              aria-label={"Wishlist, " + wishlist.length + " items"}
              className="relative rounded-full p-2.5 text-[#F7F3EA]/85 transition hover:bg-white/10 hover:text-white"
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
              <CountBadge count={wishlist.length} />
            </a>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={"Cart, " + cartCount + " items — open cart"}
              className="relative rounded-full p-2.5 text-[#F7F3EA]/85 transition hover:bg-white/10 hover:text-white"
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              <CountBadge count={cartCount} />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="rounded-full p-2.5 text-[#F7F3EA]/85 transition hover:bg-white/10 hover:text-white lg:hidden"
            >
              {menuOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              aria-label="Mobile"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden border-t border-white/10 bg-[#0B2E21] lg:hidden"
            >
              <ul className="space-y-1 px-6 py-4">
                {NAV_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-sm font-bold uppercase tracking-[0.2em] text-[#F7F3EA]/85 transition hover:bg-white/10 hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
