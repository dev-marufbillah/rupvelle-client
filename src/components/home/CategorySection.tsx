"use client";

/**
 * Collections below the rail hero. Every card is a clothing
 * collection; clicking one opens it directly in the hero rail,
 * where all of its garments hang along the rail (clothes only).
 */

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { COLLECTIONS, railGarmentSrc } from "@/data/rail-stops";
import { useShop } from "@/store/shop-context";

/** Representative garment shown on each collection card. */
const REPRESENTATIVE: Record<string, string> = {
  signature: "dress",
  women: "w-gown",
  men: "m-panjabi",
};

const TAGLINES: Record<string, string> = {
  signature: "The six garments from the boutique rail",
  women: "Kurti, gown, blouse, blazer and skirt",
  men: "Panjabi, kurta, shirt, blazer and polo",
};

export default function CategorySection() {
  const { openInHero } = useShop();

  return (
    <section
      id="collections"
      className="mx-auto max-w-7xl px-6 py-20 text-[#F7F3EA] lg:px-12 lg:py-24"
      aria-label="Collections"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em] text-gold">
            <span aria-hidden="true" className="h-px w-10 bg-gold" />
            Collections
          </p>
          <h2 className="font-display mt-4 text-4xl font-medium text-[#F7F3EA] md:text-5xl">
            Shop the collections
          </h2>
          <p className="mt-3 leading-relaxed text-[#F7F3EA]/65">
            Pick a collection — it opens right away on the hanging rail
            above, with every piece of the collection hanging in a row.
          </p>
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#F7F3EA]/50">
          Tap a collection to open it in the hero
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5">
        {COLLECTIONS.map((col) => {
          const rep = REPRESENTATIVE[col.id] ?? col.stops[0]?.garment ?? "";
          const first = col.stops[0];
          return (
            <button
              key={col.id}
              type="button"
              onClick={() => openInHero(col.id)}
              aria-label={"Open " + col.label + " collection in the hero rail"}
              className="group relative overflow-hidden rounded-xl text-left ring-1 ring-white/15 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden bg-gradient-to-b from-[#14532D] to-[#0B2E21]">
                <Image
                  src={railGarmentSrc(rep, 0)}
                  alt={first?.product.imageAlt ?? col.label}
                  fill
                  sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 380px"
                  className="object-contain p-6 drop-shadow-[0_20px_28px_rgba(0,0,0,0.45)] transition duration-700 group-hover:scale-105"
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
                <span className="absolute inset-x-0 bottom-0 block p-5">
                  <span className="font-display block text-2xl font-semibold leading-tight text-white">
                    {col.label}
                  </span>
                  <span className="mt-1 block text-sm text-white/65">
                    {TAGLINES[col.id] ?? ""}
                  </span>
                  <span className="mt-1.5 block text-[11px] font-bold uppercase tracking-[0.18em] text-white/70">
                    {col.stops.length}{" "}
                    {col.stops.length === 1 ? "piece" : "pieces"} · Demo
                  </span>
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
