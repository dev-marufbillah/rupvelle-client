"use client";

/**
 * "Collection" rail — rebuilt from the reference video's closing
 * sequence: garments hanging on wooden hangers along a brass rail
 * against the deep-green botanical wall, with the camera panning
 * horizontally across the rail as the visitor scrolls (GSAP
 * ScrollTrigger pin + scrub on desktop; swipe row on mobile).
 * Placeholder editorial photos stand in for owner cutouts.
 */

import { useEffect, useRef } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Plus } from "lucide-react";
import {
  ORBIT_CATEGORIES,
  orbitItemDemoProduct,
} from "@/components/hero/orbit-catalog";
import type { OrbitCategory, OrbitItem } from "@/components/hero/orbit-catalog";
import { formatBdt } from "@/data/demo-products";
import { useShop } from "@/store/shop-context";

function MiniHanger({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 96" className={className} aria-hidden="true">
      <path
        d="M110 34 L110 14 a10 10 0 1 1 10 10"
        fill="none"
        stroke="#D8C9A3"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <line x1="110" y1="34" x2="110" y2="46" stroke="#D8C9A3" strokeWidth="5" strokeLinecap="round" />
      <polygon points="110,44 20,72 34,86 110,58 186,86 200,72" fill="#9A6B45" />
      <polygon points="110,44 20,72 34,86 110,58" fill="#7C5233" opacity="0.55" />
      <rect x="56" y="60" width="11" height="20" rx="2" fill="#6E4A2E" />
      <rect x="153" y="60" width="11" height="20" rx="2" fill="#6E4A2E" />
    </svg>
  );
}

interface RailPick {
  category: OrbitCategory;
  item: OrbitItem;
}

export default function RailCollection() {
  const { addToCart, setCartOpen } = useShop();
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  const picks: RailPick[] = ORBIT_CATEGORIES.flatMap((category) =>
    category.items.map((item) => ({ category, item })),
  )
    .filter((_, i) => i % 2 === 0)
    .slice(0, 10);

  /* Camera pan along the rail while scrolling (desktop, motion-safe). */
  useEffect(() => {
    if (prefersReduced) return undefined;
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const track = trackRef.current;
      const section = sectionRef.current;
      if (!track || !section) return undefined;
      const distance = () => Math.max(0, track.scrollWidth - window.innerWidth + 120);
      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => "+=" + distance(),
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });
      return () => {
        tween.scrollTrigger?.kill();
        tween.kill();
      };
    });
    return () => mm.revert();
  }, [prefersReduced]);

  const handleAdd = (pick: RailPick) => {
    const { category, item } = pick;
    addToCart(
      orbitItemDemoProduct(category, item),
      item.sizes.includes("M") ? "M" : (item.sizes[0] ?? "Free Size"),
      item.colors[0]?.name ?? item.colorName,
      1,
    );
    setCartOpen(true);
  };

  return (
    <section
      ref={sectionRef}
      aria-label="The Collection rail"
      className="relative overflow-hidden bg-[#0B2E21] text-[#F7F3EA]"
    >
      {/* botanical backdrop */}
      <div className="absolute inset-0" aria-hidden="true">
        <Image
          src="/images/green-boutique-bg.jpg"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B2E21]/80 via-[#0B2E21]/45 to-[#0B2E21]/90" />
      </div>

      <div className="relative px-5 pt-16 sm:px-10 lg:px-14 lg:pt-20">
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#C6A15B]">
          The Rail · Demo Preview
        </p>
        <h2 className="mt-2 font-sans text-3xl font-extrabold sm:text-4xl">
          Hang it, love it, wear it
        </h2>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#F7F3EA]/65">
          Scroll — the camera travels along the rail, পোশাকগুলো যেন সত্যিই
          হ্যাঙ্গারে দুলছে। Add করলেই আপনার ব্যাগে।
        </p>
      </div>

      {/* brass rail */}
      <div
        aria-hidden="true"
        className="relative z-[2] mx-0 mt-10 h-[3px] bg-gradient-to-r from-[#8A6D3B] via-[#D9BE7A] to-[#8A6D3B] shadow-[0_2px_12px_rgba(0,0,0,0.5)] lg:mt-14"
      />

      {/* hanging garments row */}
      <div className="relative overflow-x-auto pb-12 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:overflow-visible lg:pb-16">
        <div
          ref={trackRef}
          className="flex w-max items-start gap-10 px-6 pt-0 sm:gap-14 sm:px-12 lg:gap-20 lg:px-16"
        >
          {picks.map(({ category, item }, i) => (
            <motion.article
              key={category.id + "-" + item.id}
              animate={prefersReduced ? undefined : { rotate: [0.9, -0.9] }}
              transition={{
                duration: 3.2 + (i % 4) * 0.4,
                repeat: Infinity,
                repeatType: "mirror",
                ease: "easeInOut",
                delay: i * 0.35,
              }}
              style={{ transformOrigin: "50% 0%" }}
              className="flex w-[200px] shrink-0 flex-col items-center sm:w-[230px]"
            >
              <MiniHanger className="relative z-10 -mb-5 w-[150px] sm:w-[170px]" />
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[3px] shadow-2xl shadow-black/50">
                <Image
                  src={item.posterSrc}
                  alt={item.photoAlt}
                  fill
                  sizes="260px"
                  className="object-cover object-center"
                />
                <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#C6A15B] px-2 py-0.5 text-[8px] font-bold uppercase tracking-[0.15em] text-[#0B2E21]">
                  Demo
                </span>
              </div>
              <div className="mt-4 flex w-full items-start justify-between gap-2 px-0.5">
                <div className="min-w-0">
                  <h3 className="truncate font-sans text-[15px] font-bold">{item.name}</h3>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F7F3EA]/55">
                    {formatBdt(item.price)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleAdd({ category, item })}
                  aria-label={"Add " + item.name + " to bag"}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#7A1E2B] text-[#F7F3EA] shadow-lg transition hover:bg-[#93253A] active:scale-95"
                >
                  <Plus className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* giant Collection word (video closing frame) */}
      <p
        aria-hidden="true"
        className="pointer-events-none absolute bottom-6 right-6 z-[1] font-sans text-[13vw] font-extrabold leading-none tracking-[-0.02em] text-[#A8DFBE]/15 lg:text-[7.5rem]"
      >
        Collection
      </p>
    </section>
  );
}
