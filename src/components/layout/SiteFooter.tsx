"use client";

/**
 * Site footer — owner logo, category links that open the category
 * in the hero rail, explore anchors and the demo notice.
 */

import Image from "next/image";
import { ORBIT_CATEGORIES } from "@/components/hero/orbit-catalog";
import { useShop } from "@/store/shop-context";

export default function SiteFooter() {
  const { openInHero } = useShop();

  return (
    <footer className="border-t border-white/10 bg-[#04180F] text-[#F7F3EA]">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-[1.4fr_1fr_1fr] lg:px-12">
        <div>
          <Image
            src="/images/logo-lockup.png"
            alt="RUPVELLE — Wear Your Grace"
            width={1100}
            height={924}
            className="h-14 w-auto"
          />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#F7F3EA]/55">
            Graceful pieces, honestly priced — delivered anywhere in
            Bangladesh. Demo preview: the live catalog, checkout and
            accounts arrive with the server phase.
          </p>
        </div>

        <nav aria-label="Footer categories">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#C6A15B]">
            Categories
          </h3>
          <ul className="mt-4 space-y-2.5">
            <li>
              <button
                type="button"
                onClick={() => openInHero("signature")}
                className="text-sm font-semibold text-[#F7F3EA]/75 transition hover:text-white"
              >
                Signature Rail
              </button>
            </li>
            {ORBIT_CATEGORIES.map((c) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => openInHero(c.id)}
                  className="text-sm font-semibold text-[#F7F3EA]/75 transition hover:text-white"
                >
                  {c.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="Footer explore">
          <h3 className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#C6A15B]">
            Explore
          </h3>
          <ul className="mt-4 space-y-2.5">
            <li>
              <button
                type="button"
                onClick={() => openInHero("signature")}
                className="text-sm font-semibold text-[#F7F3EA]/75 transition hover:text-white"
              >
                New Arrivals
              </button>
            </li>
            <li>
              <a href="#collection" className="text-sm font-semibold text-[#F7F3EA]/75 transition hover:text-white">
                The Collection
              </a>
            </li>
            <li>
              <a href="#shop" className="text-sm font-semibold text-[#F7F3EA]/75 transition hover:text-white">
                Shop All
              </a>
            </li>
            <li>
              <a href="#promo" className="text-sm font-semibold text-[#F7F3EA]/75 transition hover:text-white">
                Demo Offer
              </a>
            </li>
            <li>
              <a href="#newsletter" className="text-sm font-semibold text-[#F7F3EA]/75 transition hover:text-white">
                Newsletter
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-5 text-[11px] font-semibold tracking-[0.14em] text-[#F7F3EA]/45 lg:px-12">
          <p>© 2026 RUPVELLE · RUPVELLE.COM</p>
          <p>DEMO PREVIEW — NO REAL ORDERS YET</p>
        </div>
      </div>
    </footer>
  );
}
