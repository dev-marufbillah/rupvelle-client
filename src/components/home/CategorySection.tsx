"use client";

/**
 * Shop-by-category cards below the rail hero. Clicking a category
 * opens it directly in the hero rail (top of page), where all of
 * that category's products hang along the rail.
 */

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { ORBIT_CATEGORIES } from "@/components/hero/orbit-catalog";
import { railGarmentSrc } from "@/data/rail-stops";
import { useShop } from "@/store/shop-context";

const REPRESENTATIVE: Record<string, string> = {
  women: "crimson",
  men: "panjabi",
};

export default function CategorySection() {
  const { openInHero } = useShop();

  const cards = [
    {
      id: "signature",
      label: "Signature Rail",
      count: 6,
      image: railGarmentSrc("dress", 0),
      alt: "Dusty mauve satin midi dress hanging on a wooden hanger",
      garment: true,
    },
    ...ORBIT_CATEGORIES.map((c) => {
      const repId = REPRESENTATIVE[c.id];
      const item =
        c.items.find((i) => i.id === repId) ?? c.items[0];
      return {
        id: c.id,
        label: c.label,
        count: c.items.length,
        image: item?.posterSrc ?? "",
        alt: item?.photoAlt ?? c.label,
        garment: false,
      };
    }),
  ];

  return (
    <section
      id="categories"
      className="mx-auto max-w-7xl px-6 py-20 text-[#F7F3EA] lg:px-12 lg:py-24"
      aria-label="Shop by category"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em] text-gold">
            <span aria-hidden="true" className="h-px w-10 bg-gold" />
            Categories
          </p>
          <h2 className="font-display mt-4 text-4xl font-medium text-[#F7F3EA] md:text-5xl">
            Shop by category
          </h2>
          <p className="mt-3 leading-relaxed text-[#F7F3EA]/65">
            Pick a category — it opens right away in the rail hero above,
            with every piece of that category hanging in a row.
          </p>
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F7F3EA]/50">
          Tap a category to open it in the hero
        </p>
      </div>

      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 sm:gap-5 xl:grid-cols-6">
        {cards.map((card) => (
          <button
            key={card.id}
            type="button"
            onClick={() => openInHero(card.id)}
            aria-label={"Open " + card.label + " in the hero rail"}
            className="group relative overflow-hidden rounded-xl text-left ring-1 ring-white/15 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <div
              className={
                "relative aspect-[3/4] w-full overflow-hidden " +
                (card.garment
                  ? "bg-gradient-to-b from-[#14532D] to-[#0B2E21]"
                  : "bg-[#EFE9DC]")
              }
            >
              <Image
                src={card.image}
                alt={card.alt}
                fill
                sizes="(max-width: 768px) 45vw, 220px"
                className={
                  "transition duration-700 group-hover:scale-105 " +
                  (card.garment
                    ? "object-contain p-5 drop-shadow-[0_16px_24px_rgba(0,0,0,0.45)]"
                    : "object-cover object-center")
                }
              />
              <div
                className="absolute inset-0 bg-gradient-to-t from-[#04180F]/85 via-transparent to-transparent"
                aria-hidden="true"
              />
              <span
                aria-hidden="true"
                className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F3EA]/90 text-[#0B2E21] opacity-0 shadow transition group-hover:opacity-100"
              >
                <ArrowUpRight className="h-4 w-4" />
              </span>
              <span className="absolute inset-x-0 bottom-0 block p-4">
                <span className="font-display block text-xl font-semibold leading-tight text-white">
                  {card.label}
                </span>
                <span className="mt-1 block text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">
                  {card.count} {card.count === 1 ? "piece" : "pieces"} · Demo
                </span>
              </span>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
