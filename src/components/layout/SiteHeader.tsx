"use client";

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
    <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-maroon">
      {count}
    </span>
  );
}

export default function SiteHeader() {
  const { cartCount, wishlist, setCartOpen } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div className="bg-maroon px-4 py-2 text-center text-[11px] font-bold uppercase tracking-[0.25em] text-ivory">
        New Season Editorial · সারাদেশে Cash on Delivery
        <span className="ml-2 rounded-full bg-gold px-2 py-0.5 text-[9px] font-bold text-maroon">
          Demo Preview
        </span>
      </div>

      <header className="sticky top-0 z-40 border-b border-beige bg-ivory/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-12">
          <a
            href="#top"
            className="font-display text-2xl font-semibold tracking-[0.35em] text-maroon"
            aria-label="RUPVELLE — Home"
          >
            RUPVELLE
          </a>

          <nav aria-label="Primary" className="hidden items-center gap-8 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-xs font-bold uppercase tracking-[0.2em] text-charcoal/75 transition hover:text-maroon"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-1.5">
            <a
              href="#featured-products"
              aria-label={"Wishlist, " + wishlist.length + " items"}
              className="relative rounded-full p-2.5 text-maroon transition hover:bg-beige/70"
            >
              <Heart className="h-5 w-5" aria-hidden="true" />
              <CountBadge count={wishlist.length} />
            </a>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={"Cart, " + cartCount + " items — open cart"}
              className="relative rounded-full p-2.5 text-maroon transition hover:bg-beige/70"
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              <CountBadge count={cartCount} />
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              className="rounded-full p-2.5 text-maroon transition hover:bg-beige/70 lg:hidden"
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
              className="overflow-hidden border-t border-beige lg:hidden"
            >
              <ul className="space-y-1 px-6 py-4">
                {NAV_LINKS.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-3 py-2.5 text-sm font-bold uppercase tracking-[0.2em] text-charcoal/80 transition hover:bg-beige/60 hover:text-maroon"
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
