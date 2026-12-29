"use client";

/**
 * RUPVELLE standalone hero — "One Grace. Five Moods." (orbit edition)
 *
 * A single full-viewport outfit switcher, modelled on the reference
 * interaction the project owner shared (all copy, prices and imagery
 * are Rupvelle's own):
 *  - Serif headline sits BEHIND the model.
 *  - Outfit cards travel a slow elliptical orbit around the model,
 *    passing behind and in front of her with depth (scale/opacity/
 *    z-index follow the ellipse). Hovering pauses the orbit.
 *  - Clicking a card (or "Next") cross-fades the outfit and updates
 *    the Now Wearing list, prices, name and description.
 *  - Model imagery: transparent-background photos
 *    (/images/models/model-1.png … model-5.png) when the owner adds
 *    them; until then each set's editorial poster is the placeholder.
 *  - On phones the orbit becomes a swipe row below the model.
 *
 * "Add to Bag" adds the current set to the demo cart and opens the
 * cart drawer (real checkout arrives with the Phase E backend).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { HERO_SETS, heroSetDemoProduct, heroSetShortLabel } from "./hero-sets";
import type { HeroSet } from "./hero-sets";
import { formatBdt } from "@/data/demo-products";
import { useShop } from "@/store/shop-context";

/** Ellipse geometry in percent of the panel. */
const ORBIT = { cx: 54, cy: 55, rx: 34, ry: 33 };
const INITIAL_ANGLE = 2.0;
const ROT_SPEED = 0.16; // rad/s — one revolution ≈ 39s

function orbitPos(index: number, offset: number) {
  const a = offset + (index * 2 * Math.PI) / HERO_SETS.length;
  const sin = Math.sin(a);
  const front = (sin + 1) / 2; // 0 = behind the model, 1 = in front
  return {
    x: ORBIT.cx + ORBIT.rx * Math.cos(a),
    y: ORBIT.cy + ORBIT.ry * sin,
    scale: 0.76 + 0.32 * front,
    opacity: 0.5 + 0.5 * front,
    front,
  };
}

function orbitStyle(index: number, offset: number): React.CSSProperties {
  const p = orbitPos(index, offset);
  return {
    left: `${p.x}%`,
    top: `${p.y}%`,
    transform: `translate(-50%, -50%) scale(${p.scale})`,
    opacity: p.opacity,
    zIndex: p.front > 0.42 ? 30 + Math.round(p.front * 10) : 3,
  };
}

/** Set photo with automatic placeholder fallback (poster until the
 *  owner's transparent model-N.png files are added). */
function ModelPhoto({ set }: { set: HeroSet }) {
  const [src, setSrc] = useState(set.photoSrc);
  return (
    <Image
      src={src}
      alt={set.photoAlt}
      fill
      priority
      sizes="(max-width: 640px) 80vw, 420px"
      className="object-contain object-bottom"
      onError={() => {
        if (src !== set.posterSrc) setSrc(set.posterSrc);
      }}
    />
  );
}

function SetCard({
  set,
  active,
  onSelect,
  className = "",
  style,
  cardRef,
}: {
  set: HeroSet;
  active: boolean;
  onSelect: () => void;
  className?: string;
  style?: React.CSSProperties;
  cardRef?: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <button
      ref={cardRef}
      type="button"
      onClick={onSelect}
      aria-pressed={active}
      aria-label={"Show " + set.name}
      style={style}
      className={
        "group block overflow-hidden rounded-lg bg-white p-1 shadow-lg transition-shadow " +
        (active
          ? "shadow-maroon/30 ring-2 ring-maroon"
          : "shadow-maroon/15 ring-1 ring-black/5 hover:ring-2 hover:ring-gold") +
        " " +
        className
      }
    >
      <span className="relative block aspect-[4/3] overflow-hidden rounded-[4px] bg-beige/60">
        <Image
          src={set.posterSrc}
          alt=""
          fill
          sizes="120px"
          className="object-cover object-top transition duration-500 group-hover:scale-110"
        />
      </span>
      <span className="flex items-center justify-center gap-1 px-0.5 pb-0.5 pt-1">
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 shrink-0 rounded-full border border-black/10"
          style={{ backgroundColor: set.dot }}
        />
        <span className="whitespace-nowrap text-[7px] font-bold uppercase tracking-[0.06em] text-charcoal/70 sm:text-[8px] sm:tracking-[0.08em]">
          {heroSetShortLabel(set)}
        </span>
      </span>
    </button>
  );
}

export default function OrbitHero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReduced = useReducedMotion();
  const { addToCart, setCartOpen } = useShop();
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const offsetRef = useRef(INITIAL_ANGLE);
  const hoverRef = useRef(false);

  const set = HERO_SETS[activeIndex] ?? HERO_SETS[0];

  const selectSet = useCallback((index: number) => {
    setActiveIndex(index);
  }, []);

  const goNext = useCallback(() => {
    setActiveIndex((i) => (i + 1) % HERO_SETS.length);
  }, []);

  const handleAddToBag = useCallback(() => {
    addToCart(heroSetDemoProduct(set), "M", set.colorName, 1);
    setCartOpen(true);
  }, [addToCart, setCartOpen, set]);

  /* Slow elliptical orbit (pauses on hover / hidden tab / reduced motion) */
  useEffect(() => {
    if (prefersReduced) return undefined;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!hoverRef.current && !document.hidden) {
        offsetRef.current += ROT_SPEED * dt;
      }
      const off = offsetRef.current;
      cardRefs.current.forEach((el, i) => {
        if (!el) return;
        const p = orbitPos(i, off);
        el.style.left = `${p.x}%`;
        el.style.top = `${p.y}%`;
        el.style.transform = `translate(-50%, -50%) scale(${p.scale})`;
        el.style.opacity = String(p.opacity);
        el.style.zIndex = p.front > 0.42 ? String(30 + Math.round(p.front * 10)) : "3";
      });
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [prefersReduced]);

  return (
    <section
      className="relative min-h-svh overflow-hidden bg-[#E7E9E1] text-charcoal"
      onPointerEnter={() => {
        hoverRef.current = true;
      }}
      onPointerLeave={() => {
        hoverRef.current = false;
      }}
    >
      <div className="relative mx-3 my-3 h-[calc(100svh-1.5rem)] overflow-hidden rounded-[2rem] border border-black/10 shadow-2xl shadow-maroon/10 sm:mx-5 sm:my-5 sm:h-[calc(100svh-2.5rem)]">
        {/* backdrop colour cross-fade per set */}
        <AnimatePresence initial={false}>
          <motion.div
            key={set.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
            className="absolute inset-0 z-0"
            style={{
              backgroundImage: `linear-gradient(165deg, ${set.bgFrom} 0%, ${set.bgTo} 100%)`,
            }}
            aria-hidden="true"
          />
        </AnimatePresence>

        {/* back half of the orbit ring */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 z-[2] hidden h-full w-full sm:block"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <ellipse
            cx={ORBIT.cx}
            cy={ORBIT.cy}
            rx={ORBIT.rx}
            ry={ORBIT.ry}
            fill="none"
            strokeWidth={1.25}
            vectorEffect="non-scaling-stroke"
            className="stroke-charcoal/25"
          />
        </svg>

        {/* headline — behind the model */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-[4] px-6 pt-10 text-center sm:pt-12">
          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-[11px] font-bold uppercase tracking-[0.4em] text-maroon/70"
          >
            RUPVELLE · Wear Your Grace
          </motion.p>
          <h1 className="font-display mt-3 text-5xl font-medium leading-[1.04] text-maroon sm:text-6xl lg:text-7xl">
            <motion.span
              className="block"
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
            >
              One Grace.
            </motion.span>
            <motion.span
              className="block italic text-[#9a7b3f]"
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.34, ease: "easeOut" }}
            >
              Five Moods.
            </motion.span>
          </h1>
        </div>

        {/* model photo (arch) + soft floor shadow */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25, ease: "easeOut" }}
          className="absolute bottom-[7.5rem] left-1/2 z-10 h-[54%] w-[min(82%,340px)] -translate-x-1/2 sm:bottom-0 sm:h-[82%] sm:w-[min(48%,440px)]"
        >
          <div className="relative h-full w-full overflow-hidden rounded-t-[999px]">
            <AnimatePresence initial={false}>
              <motion.div
                key={set.id}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
              >
                <ModelPhoto set={set} />
              </motion.div>
            </AnimatePresence>
          </div>
          <div
            aria-hidden="true"
            className="absolute -bottom-2 left-1/2 h-7 w-3/4 -translate-x-1/2 rounded-[100%] bg-black/25 blur-md"
          />
        </motion.div>

        {/* front arc of the orbit ring (passes in front of the model) */}
        <svg
          aria-hidden="true"
          className="absolute inset-0 z-20 hidden h-full w-full sm:block"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <path
            d={`M ${ORBIT.cx - ORBIT.rx} ${ORBIT.cy} A ${ORBIT.rx} ${ORBIT.ry} 0 0 0 ${ORBIT.cx + ORBIT.rx} ${ORBIT.cy}`}
            fill="none"
            strokeWidth={1.25}
            vectorEffect="non-scaling-stroke"
            className="stroke-charcoal/25"
          />
        </svg>

        {/* orbiting set cards (desktop / tablet) */}
        <div className="absolute inset-0 hidden sm:block" aria-label="Outfit sets">
          {HERO_SETS.map((s, i) => (
            <SetCard
              key={s.id}
              set={s}
              active={i === activeIndex}
              onSelect={() => selectSet(i)}
              className="absolute w-20"
              style={orbitStyle(i, INITIAL_ANGLE)}
              cardRef={(el) => {
                cardRefs.current[i] = el;
              }}
            />
          ))}
        </div>

        {/* "Now Wearing" card (top-right, desktop) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="absolute right-6 top-6 z-40 hidden w-52 rounded-2xl bg-white/80 p-4 shadow-md shadow-maroon/5 backdrop-blur lg:block"
        >
          <motion.div
            key={set.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-charcoal/45">
              Now Wearing
            </p>
            <ul className="mt-2.5 space-y-1.5 text-[11px] leading-snug text-charcoal/80">
              {set.pieces.map((piece) => (
                <li key={piece.label} className="flex items-baseline justify-between gap-3">
                  <span>{piece.label}</span>
                  <span className="shrink-0 font-semibold text-maroon">
                    {formatBdt(piece.priceBdt)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-2.5 flex items-baseline justify-between border-t border-charcoal/10 pt-2 text-[11px]">
              <span className="font-bold uppercase tracking-[0.18em] text-charcoal/50">
                Set total
              </span>
              <span className="font-display text-sm font-semibold text-maroon">
                {formatBdt(set.price)}
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* set info — bottom left */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="absolute bottom-[8.75rem] left-5 z-40 max-w-[280px] sm:bottom-7 sm:left-7 sm:max-w-[260px]"
        >
          <motion.div
            key={set.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-charcoal/50">
              {String(activeIndex + 1).padStart(2, "0")} / 05 · Signature Edit
            </p>
            <p className="font-display mt-1 text-2xl italic text-maroon sm:text-3xl">
              {set.name}
            </p>
            <p className="mt-1 hidden text-[11px] leading-snug text-charcoal/65 sm:block">
              {set.description}
            </p>
            <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-charcoal/60">
              {formatBdt(set.price)} · {set.pieces.length} pieces · Demo
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAddToBag}
                className="inline-flex items-center gap-2 rounded-full bg-charcoal px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ivory transition hover:bg-maroon"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                Add to Bag
              </button>
              <button
                type="button"
                onClick={goNext}
                className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/30 bg-white/60 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-charcoal backdrop-blur transition hover:border-maroon hover:text-maroon"
              >
                Next <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        </motion.div>

        {/* mobile: swipe row of set cards below the model */}
        <div className="absolute inset-x-0 bottom-3 z-40 sm:hidden">
          <div
            className="flex snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Choose an outfit set"
          >
            {HERO_SETS.map((s, i) => (
              <SetCard
                key={s.id}
                set={s}
                active={i === activeIndex}
                onSelect={() => selectSet(i)}
                className="w-[72px] shrink-0 snap-center"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
