"use client";

/**
 * Shop grid below the rail hero: the signature garments plus every
 * orbit category product (26 demo pieces). Search + category filter
 * + sort. Clicking a product (or "View in hero") opens it directly
 * in the hero rail at its category stop; the maroon pill adds it
 * to the bag.
 */

import { useMemo, useState } from "react";
import Image from "next/image";
import { Plus, Search } from "lucide-react";
import { RAIL_STOPS, railGarmentSrc } from "@/data/rail-stops";
import {
  ORBIT_CATEGORIES,
  orbitItemDemoProduct,
} from "@/components/hero/orbit-catalog";
import { formatBdt } from "@/data/demo-products";
import type { DemoProduct } from "@/data/demo-products";
import { useShop } from "@/store/shop-context";

interface ShopEntry {
  product: DemoProduct;
  categoryId: string;
  categoryLabel: string;
  image: string;
  alt: string;
  garment: boolean;
}

const ENTRIES: ShopEntry[] = [
  ...RAIL_STOPS.map((s) => ({
    product: s.product,
    categoryId: "signature",
    categoryLabel: "Signature Rail",
    image: railGarmentSrc(s.garment, 0),
    alt: s.product.imageAlt,
    garment: true,
  })),
  ...ORBIT_CATEGORIES.flatMap((c) =>
    c.items.map((item) => ({
      product: orbitItemDemoProduct(c, item),
      categoryId: c.id,
      categoryLabel: c.label,
      image: item.posterSrc,
      alt: item.photoAlt,
      garment: false,
    })),
  ),
];

const FILTERS = [
  { id: "all", label: "All" },
  { id: "signature", label: "Signature Rail" },
  ...ORBIT_CATEGORIES.map((c) => ({ id: c.id, label: c.label })),
];

type SortMode = "featured" | "price-asc" | "price-desc" | "name";

export default function ShopSection() {
  const { addToCart, setCartOpen, openInHero } = useShop();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState<SortMode>("featured");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = ENTRIES.filter((e) => {
      if (filter !== "all" && e.categoryId !== filter) return false;
      if (!q) return true;
      return (
        e.product.name.toLowerCase().includes(q) ||
        e.categoryLabel.toLowerCase().includes(q) ||
        e.product.category.toLowerCase().includes(q)
      );
    });
    if (sort === "price-asc") {
      list = [...list].sort((a, b) => a.product.priceBdt - b.product.priceBdt);
    } else if (sort === "price-desc") {
      list = [...list].sort((a, b) => b.product.priceBdt - a.product.priceBdt);
    } else if (sort === "name") {
      list = [...list].sort((a, b) => a.product.name.localeCompare(b.product.name));
    }
    return list;
  }, [query, filter, sort]);

  const defaultSize = (p: DemoProduct) =>
    p.sizes.includes("M") ? "M" : (p.sizes[0] ?? "Free Size");

  return (
    <section
      id="shop"
      className="border-t border-white/10 px-6 py-20 text-[#F7F3EA] lg:px-12 lg:py-24"
      aria-label="Shop all pieces"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em] text-gold">
              <span aria-hidden="true" className="h-px w-10 bg-gold" />
              The Shop · Demo Preview
            </p>
            <h2 className="font-display mt-4 text-4xl font-medium text-[#F7F3EA] md:text-5xl">
              Every piece on the rail
            </h2>
            <p className="mt-3 leading-relaxed text-[#F7F3EA]/65">
              Tap any piece to see it hanging in the hero rail above —
              choose its colourway and size there, or add it straight to
              your bag.
            </p>
          </div>
          <p className="rounded-full border border-[#C6A15B]/60 bg-white/5 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#C6A15B]">
            {visible.length} pieces
          </p>
        </div>

        {/* toolbar */}
        <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-white/15 bg-white/[0.06] p-4 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#F7F3EA]/50"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search — নাম বা Category লিখুন (e.g. heels, saree, dress)"
              aria-label="Search products"
              className="w-full rounded-full border border-white/20 bg-white/10 py-3 pl-11 pr-4 text-sm text-[#F7F3EA] outline-none transition placeholder:text-[#F7F3EA]/40 focus:border-[#C6A15B] focus:bg-white/15"
            />
          </div>
          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter by category"
          >
            {FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                aria-pressed={filter === f.id}
                onClick={() => setFilter(f.id)}
                className={
                  "rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.15em] transition " +
                  (filter === f.id
                    ? "bg-[#F7F3EA] text-[#0B2E21]"
                    : "border border-white/25 bg-transparent text-[#F7F3EA]/75 hover:border-[#C6A15B] hover:text-white")
                }
              >
                {f.label}
              </button>
            ))}
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#F7F3EA]/60">
            Sort
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortMode)}
              aria-label="Sort products"
              className="rounded-full border border-white/20 bg-[#0B2E21] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#F7F3EA] outline-none focus:border-[#C6A15B]"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price · Low to High</option>
              <option value="price-desc">Price · High to Low</option>
              <option value="name">Name · A–Z</option>
            </select>
          </label>
        </div>

        {/* grid */}
        {visible.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-white/25 bg-white/5 px-6 py-14 text-center text-[#F7F3EA]/65">
            কোনো piece পাওয়া যায়নি — অন্য নাম বা category দিয়ে খুঁজুন।
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {visible.map((entry) => {
              const p = entry.product;
              return (
                <article
                  key={p.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-black/5 bg-[#FBF8F1] text-[#252321] shadow-sm transition hover:shadow-xl hover:shadow-black/25"
                >
                  <button
                    type="button"
                    onClick={() => openInHero(entry.categoryId, p.id)}
                    aria-label={"View " + p.name + " in the hero rail"}
                    className="relative block aspect-[4/5] w-full overflow-hidden bg-[#EFE9DC] focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#7A1E2B]"
                  >
                    <Image
                      src={entry.image}
                      alt={entry.alt}
                      fill
                      sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 320px"
                      className={
                        entry.garment
                          ? "object-contain p-5 drop-shadow-[0_16px_24px_rgba(0,0,0,0.25)] transition duration-500 group-hover:scale-[1.04]"
                          : "object-cover object-center transition duration-500 group-hover:scale-[1.04]"
                      }
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#C6A15B] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.15em] text-[#0B2E21]">
                      Demo
                    </span>
                  </button>
                  <div className="flex flex-1 flex-col p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
                      {entry.categoryLabel}
                    </p>
                    <h3 className="font-display mt-1.5 line-clamp-2 text-lg font-semibold leading-snug text-[#33251B]">
                      {p.name}
                    </h3>
                    <div className="mt-2 flex items-center justify-between">
                      <p className="text-[15px] font-extrabold text-[#55142A]">
                        {formatBdt(p.priceBdt)}
                      </p>
                      <span className="flex gap-1" aria-hidden="true">
                        {p.colors.slice(0, 4).map((c) => (
                          <span
                            key={c.name}
                            className="h-3 w-3 rounded-full border border-black/20"
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </span>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="button"
                        onClick={() => openInHero(entry.categoryId, p.id)}
                        className="flex-1 rounded-full border border-[#55142A]/35 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#55142A] transition hover:border-[#55142A] hover:bg-[#55142A] hover:text-[#F7F3EA]"
                      >
                        View in hero
                      </button>
                      <button
                        type="button"
                        aria-label={"Add " + p.name + " to bag"}
                        onClick={() => {
                          addToCart(
                            p,
                            defaultSize(p),
                            p.colors[0]?.name ?? "",
                            1,
                          );
                          setCartOpen(true);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#7A1E2B] px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F7F3EA] transition hover:bg-[#93253A] active:scale-95"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        Add
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
