"use client";

/**
 * Closing wide shot — rebuilt from the reference video's final
 * scene: the camera pulls back to the whole rail (every garment
 * hanging in a row against the green botanical wall, plant vase at
 * bottom-left) with a bold white "Collection" at bottom-right.
 * Subtle name/price + quick-add under each garment keep the shop
 * functional without changing the look.
 */

import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { Plus } from "lucide-react";
import { RAIL_STOPS, railGarmentSrc } from "@/data/rail-stops";
import { formatBdt } from "@/data/demo-products";
import { useShop } from "@/store/shop-context";

const HANGER_W: Record<string, number> = {
  dress: 0.96,
  skirt: 0.68,
  shirt: 0.9,
  jacket: 0.97,
  slip: 0.86,
  top: 0.94,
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
  const { addToCart, setCartOpen } = useShop();
  const prefersReduced = useReducedMotion();

  const handleAdd = (stopId: string) => {
    const stop = RAIL_STOPS.find((s) => s.id === stopId);
    if (!stop) return;
    addToCart(
      stop.product,
      "M",
      stop.product.colors[0]?.name ?? "",
      1,
    );
    setCartOpen(true);
  };

  return (
    <section
      id="collection"
      aria-label="The Collection — the whole rail"
      className="relative flex min-h-svh flex-col overflow-hidden bg-[#0B2E21] text-[#F7F3EA]"
    >
      <h2 className="sr-only">Collection — all garments on the rail</h2>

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
      </div>

      {/* brass rail */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 top-[15svh] z-[2] h-[3px] bg-gradient-to-r from-[#8A6D3B] via-[#D9BE7A] to-[#8A6D3B] shadow-[0_2px_12px_rgba(0,0,0,0.5)]"
      />

      {/* the whole rail, swaying gently */}
      <div className="relative z-[3] flex-1 overflow-x-auto pt-[15svh] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <div className="mx-auto flex w-max items-start justify-between gap-10 px-[6vw] pb-44 pt-[clamp(28px,5svh,54px)] sm:gap-12 lg:w-full lg:gap-6">
          {RAIL_STOPS.map((stop, i) => (
            <motion.article
              key={stop.id}
              animate={prefersReduced ? undefined : { rotate: [0.9, -0.9] }}
              transition={{
                duration: 3.4 + (i % 3) * 0.5,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
                delay: i * 0.45,
              }}
              style={{ transformOrigin: "50% 0%" }}
              className="flex w-[168px] shrink-0 flex-col items-center sm:w-[190px] lg:w-auto lg:flex-1"
            >
              <div className="relative w-full">
                <HangerSvg
                  className="absolute bottom-full left-1/2 z-0 mb-[-10px] max-w-none -translate-x-1/2"
                  style={{ width: `${(HANGER_W[stop.garment] ?? 1) * 100}%` }}
                />
                <div className="relative z-[1] h-[34svh] max-h-[400px] w-full sm:h-[42svh]">
                  <Image
                    src={railGarmentSrc(stop.garment, 0)}
                    alt={stop.product.imageAlt}
                    fill
                    sizes="(max-width: 640px) 180px, 240px"
                    className="object-contain object-top drop-shadow-[0_20px_30px_rgba(0,0,0,0.4)]"
                  />
                </div>
              </div>
              <div className="mt-4 flex w-full items-start justify-between gap-2 px-1">
                <div className="min-w-0">
                  <h3 className="truncate text-[13px] font-bold leading-tight">
                    {stop.product.name}
                  </h3>
                  <p className="mt-0.5 text-[11px] font-semibold tracking-[0.08em] text-[#F7F3EA]/60">
                    {formatBdt(stop.product.priceBdt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAdd(stop.id)}
                  aria-label={"Add " + stop.product.name + " to bag"}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7A1E2B] text-[#F7F3EA] shadow-lg transition hover:bg-[#93253A] active:scale-95"
                >
                  <Plus className="h-4.5 w-4.5" aria-hidden="true" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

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
