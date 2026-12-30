"use client";

/**
 * Closing wide shot — the reference video's final scene grown to
 * every collection: each collection (Signature Rail / Women / Men)
 * hangs in its own row on a brass rail against the green botanical
 * wall, gentle sway, name/price + quick-add under each garment.
 * Tapping a garment opens that collection in the hero rail focused
 * on the garment; the + button quick-adds to the bag.
 */

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Plus } from "lucide-react";
import { railGarmentSrc, type RailStop } from "@/data/rail-stops";
import { formatBdt } from "@/data/demo-products";
import { useShop } from "@/store/shop-context";
import { useCatalog } from "@/store/catalog-context";

const HANGER_W: Record<string, number> = {
  dress: 0.96,
  skirt: 0.68,
  shirt: 0.9,
  jacket: 0.97,
  slip: 0.86,
  top: 0.94,
  "w-kurti": 0.9,
  "w-gown": 0.96,
  "w-blouse": 0.92,
  "w-blazer": 0.94,
  "w-skirt": 0.68,
  "m-panjabi": 0.92,
  "m-kurta": 0.92,
  "m-shirt": 0.9,
  "m-blazer": 0.94,
  "m-polo": 0.9,
};

/** Garment cutout aspect ratios (width / height). */
const GARMENT_ASPECT: Record<string, number> = {
  dress: 720 / 1471,
  skirt: 720 / 1307,
  shirt: 720 / 1042,
  jacket: 720 / 1100,
  slip: 720 / 2424,
  top: 720 / 1177,
  "w-kurti": 720 / 1361,
  "w-gown": 720 / 1418,
  "w-blouse": 720 / 940,
  "w-blazer": 720 / 898,
  "w-skirt": 720 / 861,
  "m-panjabi": 720 / 1243,
  "m-kurta": 720 / 1262,
  "m-shirt": 720 / 940,
  "m-blazer": 720 / 966,
  "m-polo": 720 / 871,
};

function HangerSvg({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <svg viewBox="0 0 220 92" className={className} style={style} aria-hidden="true">
      <path
        d="M110 36 L110 16 a11 11 0 1 1 11 11"
        fill="none"
        stroke="#D8C9A3"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <line x1="110" y1="36" x2="110" y2="48" stroke="#D8C9A3" strokeWidth="4.5" strokeLinecap="round" />
      <polygon points="110,46 14,74 30,88 110,60 190,88 206,74" fill="#9A6B45" />
      <polygon points="110,46 14,74 30,88 110,60" fill="#7C5233" opacity="0.55" />
    </svg>
  );
}

export default function RailCollection() {
  const { addToCart, setCartOpen, openInHero } = useShop();
  const { collections } = useCatalog();
  const prefersReduced = useReducedMotion();

  const handleAdd = (stop: RailStop) => {
    addToCart(stop.product, "M", stop.product.colors[0]?.name ?? "", 1);
    setCartOpen(true);
  };

  return (
    <section
      id="collection"
      aria-label="The Collection — every collection on the rail"
      className="relative overflow-hidden bg-[#0B2E21] pb-40 text-[#F7F3EA]"
    >
      <h2 className="sr-only">Collection — all collections on the rail</h2>

      {/* botanical backdrop */}
      <div className="absolute inset-0" aria-hidden="true">
        <Image
          src="/images/green-boutique-bg.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B2E21]/75 via-[#0B2E21]/35 to-[#0B2E21]/90" />
        {/* seam blends: solid green pockets so hero hands over invisibly
            and the finale melts into the section below */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-[2] h-72 bg-gradient-to-b from-[#0B2E21] via-[#0B2E21]/50 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-52 bg-gradient-to-t from-[#0B2E21] via-[#0B2E21]/45 to-transparent"
        />
      </div>

      {collections.map((col, ci) => (
        <div key={col.id} className="relative z-[3] px-[6vw] pt-20 first-of-type:pt-24 sm:first-of-type:pt-28">
          {/* collection heading */}
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <h3 className="font-display text-2xl font-semibold text-white sm:text-3xl">
              {col.label}
              <span className="ml-3 align-middle text-[11px] font-bold uppercase tracking-[0.2em] text-[#F7F3EA]/50">
                {col.stops.length} pieces
              </span>
            </h3>
            <button
              type="button"
              onClick={() => openInHero(col.id)}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.2em] text-gold transition hover:text-white"
            >
              Open in hero
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* one brass rail per collection */}
          <div className="mt-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <div className="relative w-max min-w-full pt-[84px]">
              <div
                aria-hidden="true"
                className="absolute inset-x-0 top-[18px] h-[3px] bg-gradient-to-r from-[#8A6D3B] via-[#D9BE7A] to-[#8A6D3B] shadow-[0_2px_12px_rgba(0,0,0,0.5)]"
              />
              <div className="relative flex items-start justify-between gap-10 px-1 sm:gap-12 lg:gap-6">
                {col.stops.map((stop, i) => (
                  <motion.article
                    key={stop.id}
                    animate={prefersReduced ? undefined : { rotate: [0.9, -0.9] }}
                    transition={{
                      duration: 3.4 + ((i + ci) % 3) * 0.5,
                      repeat: Infinity,
                      repeatType: "mirror",
                      ease: "easeInOut",
                      delay: (i + ci * 2) * 0.45,
                    }}
                    style={{ transformOrigin: "50% 0%" }}
                    className="flex w-[168px] shrink-0 flex-col items-center sm:w-[190px] lg:w-auto lg:flex-1"
                  >
                    <button
                      type="button"
                      onClick={() => openInHero(col.id, stop.product.id)}
                      aria-label={
                        "View " + stop.product.name + " on the hero rail"
                      }
                      className="group relative block w-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
                    >
                      <div
                        className="relative mx-auto"
                        style={{
                          width: `min(100%, 300px, calc(36svh * ${GARMENT_ASPECT[stop.garment] ?? 0.6}))`,
                          aspectRatio: String(GARMENT_ASPECT[stop.garment] ?? 0.6),
                        }}
                      >
                        <HangerSvg
                          className="absolute bottom-full left-1/2 z-0 mb-[-10px] max-w-none -translate-x-1/2"
                          style={{
                            width: `${(HANGER_W[stop.garment] ?? 0.94) * 100}%`,
                          }}
                        />
                        <div className="relative z-[1] h-full w-full">
                          <Image
                            src={railGarmentSrc(stop.garment, 0)}
                            alt={stop.product.imageAlt}
                            fill
                            sizes="(max-width: 640px) 180px, 240px"
                            className="object-contain object-top drop-shadow-[0_20px_30px_rgba(0,0,0,0.4)] transition duration-500 group-hover:scale-[1.03]"
                          />
                        </div>
                      </div>
                    </button>
                    <div className="mt-4 flex w-full items-start justify-between gap-2 px-1">
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-bold leading-tight">
                          {stop.product.name}
                        </p>
                        <p className="mt-0.5 text-[11px] font-semibold tracking-[0.08em] text-[#F7F3EA]/60">
                          {formatBdt(stop.product.priceBdt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleAdd(stop)}
                        aria-label={"Add " + stop.product.name + " to bag"}
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7A1E2B] text-[#F7F3EA] shadow-lg transition hover:bg-[#93253A] active:scale-95"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </motion.article>
                ))}
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* bold white Collection (video closing frame) */}
      <p
        aria-hidden="true"
        className="pointer-events-none absolute bottom-7 right-6 z-[1] font-sans text-[15vw] font-extrabold leading-none tracking-[-0.02em] text-white/90 sm:right-10 lg:text-[7rem]"
      >
        Collection
      </p>
    </section>
  );
}
