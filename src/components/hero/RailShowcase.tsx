"use client";

/**
 * RUPVELLE "hanging rail" showcase — rebuilt frame-by-frame from the
 * owner's reference video: a deep-green botanical stage, a brass rail
 * with the garment swaying on a wooden hanger, a giant translucent
 * category word behind it, vertical colour swatches, size pills, a
 * maroon "Add to bag" pill — and on add, the garment flies down into
 * the maroon Rupvelle bag rising from the bottom centre (bounce +
 * count badge), exactly as in the video.
 *
 * Used as the homepage hero (`embedded`) and as the standalone /hero
 * page. Placeholder editorial photos feather into the stage until
 * the owner's transparent cutout PNGs arrive (public/images/models/).
 * Real catalog/checkout state lives in the shop context (unchanged).
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ChevronLeft, ChevronRight, Search, ShoppingBag } from "lucide-react";
import {
  ORBIT_CATEGORIES,
  orbitItemDemoProduct,
  orbitItemShortLabel,
} from "./orbit-catalog";
import type { OrbitItem } from "./orbit-catalog";
import { RupvelleBag } from "./BagIntro";
import { formatBdt } from "@/data/demo-products";
import { useShop } from "@/store/shop-context";

const FEATHER_MASK =
  "linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%), " +
  "linear-gradient(to bottom, transparent 0%, black 3%, black 97%, transparent 100%)";
const featherStyle = {
  WebkitMaskImage: FEATHER_MASK,
  maskImage: FEATHER_MASK,
  WebkitMaskComposite: "source-in",
  maskComposite: "intersect",
} as React.CSSProperties;

function centerOf(rect: DOMRect) {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/** Wooden hanger with a metal hook (matches the video). */
function Hanger({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 96" className={className} aria-hidden="true">
      <path
        d="M110 34 L110 14 a10 10 0 1 1 10 10"
        fill="none"
        stroke="#D8C9A3"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <line x1="110" y1="34" x2="110" y2="46" stroke="#D8C9A3" strokeWidth="4" strokeLinecap="round" />
      <polygon points="110,44 20,72 34,86 110,58 186,86 200,72" fill="#9A6B45" />
      <polygon points="110,44 20,72 34,86 110,58" fill="#7C5233" opacity="0.55" />
      <rect x="56" y="60" width="11" height="20" rx="2" fill="#6E4A2E" />
      <rect x="153" y="60" width="11" height="20" rx="2" fill="#6E4A2E" />
    </svg>
  );
}

/** Garment photo with automatic cutout→poster fallback. */
function GarmentImage({ item }: { item: OrbitItem }) {
  const [src, setSrc] = useState(item.photoSrc);
  const isCutout = src === item.photoSrc;
  return (
    <Image
      src={src}
      alt={item.photoAlt}
      fill
      priority
      sizes="(max-width: 640px) 80vw, 420px"
      className={
        isCutout && item.photoFit !== "cover"
          ? "object-contain object-bottom"
          : "object-cover object-center"
      }
      onError={() => {
        if (src !== item.posterSrc) setSrc(item.posterSrc);
      }}
    />
  );
}

/**
 * The maroon Rupvelle bag rising from the bottom centre (video):
 * garment thumbnail flies into its mouth, bag bounces, count badge
 * pops — then the bag sinks away. Clicking it opens Your Bag.
 */
function BagPop({
  from,
  imageSrc,
  onDone,
}: {
  from: { x: number; y: number };
  imageSrc: string;
  onDone: () => void;
}) {
  const { cartCount, setCartOpen } = useShop();
  const prefersReduced = useReducedMotion();
  const mouthRef = useRef<HTMLDivElement>(null);
  const [mouth, setMouth] = useState<{ x: number; y: number } | null>(null);
  const [landed, setLanded] = useState(false);
  const [sinking, setSinking] = useState(false);
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  }, [onDone]);

  /* Measure the bag mouth once it has risen into place. */
  useEffect(() => {
    const t = window.setTimeout(() => {
      const r = mouthRef.current?.getBoundingClientRect();
      if (r) setMouth(centerOf(r));
    }, 560);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!landed) return;
    const t = window.setTimeout(() => setSinking(true), 1500);
    return () => window.clearTimeout(t);
  }, [landed]);

  useEffect(() => {
    if (!sinking) return;
    const t = window.setTimeout(finish, 480);
    return () => window.clearTimeout(t);
  }, [sinking, finish]);

  useEffect(() => {
    if (!prefersReduced) return;
    const t = window.setTimeout(() => setSinking(true), 1100);
    return () => window.clearTimeout(t);
  }, [prefersReduced]);

  useEffect(() => {
    const t = window.setTimeout(finish, 5400);
    return () => window.clearTimeout(t);
  }, [finish]);

  const peak = mouth
    ? {
        x: (from.x + mouth.x) / 2,
        y: Math.min(from.y, mouth.y) - 110,
      }
    : from;

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex justify-center">
        <motion.div
          initial={{ y: "108%" }}
          animate={
            sinking
              ? { y: "108%" }
              : landed
                ? { y: [0, -14, 2, -4, 0] }
                : { y: 0 }
          }
          transition={
            sinking
              ? { duration: 0.45, ease: "easeIn" }
              : landed
                ? { duration: 0.55, ease: "easeOut" }
                : { type: "spring", stiffness: 210, damping: 22 }
          }
          className="pointer-events-auto relative w-[176px] sm:w-[205px]"
        >
          <button
            type="button"
            onClick={() => {
              setCartOpen(true);
              finish();
            }}
            aria-label={"Open your bag, " + cartCount + " items"}
            className="block w-full cursor-pointer"
          >
            <RupvelleBag />
          </button>
          <div
            ref={mouthRef}
            aria-hidden="true"
            className="absolute left-[54%] top-[31%] h-2 w-2"
          />
          <AnimatePresence>
            {landed && cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 480, damping: 16 }}
                className="absolute -right-2 top-[16%] flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F3EA] text-sm font-extrabold text-[#0B2E21] shadow-lg"
                aria-hidden="true"
              >
                {cartCount}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {!prefersReduced && mouth && !landed && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[60] h-[76px] w-[76px] overflow-hidden rounded-md shadow-2xl ring-1 ring-white/40"
          initial={{ x: from.x - 38, y: from.y - 38, scale: 0.95, opacity: 0 }}
          animate={{
            x: [from.x - 38, peak.x - 38, mouth.x - 40, mouth.x - 38],
            y: [from.y - 38, peak.y - 38, mouth.y - 44, mouth.y - 24],
            scale: [0.95, 1, 0.35, 0.12],
            opacity: [0, 1, 1, 0],
          }}
          transition={{ duration: 0.95, delay: 0.1, ease: "easeInOut", times: [0, 0.45, 0.82, 1] }}
          onAnimationComplete={() => setLanded(true)}
        >
          <Image src={imageSrc} alt="" fill sizes="96px" className="object-cover" />
        </motion.div>
      )}
    </>
  );
}

const slideVariants = {
  enter: (d: number) => ({ x: 72 * d, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: -72 * d, opacity: 0 }),
};

export default function RailShowcase({ embedded = false }: { embedded?: boolean }) {
  const { addToCart, cartCount, setCartOpen } = useShop();
  const prefersReduced = useReducedMotion();
  const [catIndex, setCatIndex] = useState(0);
  const [itemIndex, setItemIndex] = useState(0);
  const [dir, setDir] = useState(1);
  const [size, setSize] = useState<string>("M");
  const [colorName, setColorName] = useState<string>("");
  const [bagPop, setBagPop] = useState<{ key: number; from: { x: number; y: number } } | null>(null);
  const garmentRef = useRef<HTMLDivElement>(null);

  const category = ORBIT_CATEGORIES[catIndex] ?? ORBIT_CATEGORIES[0];
  const items = category.items;
  const item = items[itemIndex] ?? items[0];
  const itemKey = category.id + "-" + item.id;
  const word = orbitItemShortLabel(item);

  /* Reset size/colour defaults per item. */
  useEffect(() => {
    setSize(item.sizes.includes("M") ? "M" : (item.sizes[0] ?? "Free Size"));
    setColorName(item.colors[0]?.name ?? item.colorName);
  }, [itemKey, item]);

  const goTo = useCallback(
    (next: number, direction: number) => {
      setDir(direction);
      setItemIndex(((next % items.length) + items.length) % items.length);
    },
    [items.length],
  );
  const goNext = useCallback(() => goTo(itemIndex + 1, 1), [goTo, itemIndex]);
  const goPrev = useCallback(() => goTo(itemIndex - 1, -1), [goTo, itemIndex]);

  const switchCategory = (ci: number) => {
    if (ci === catIndex) return;
    setDir(1);
    setCatIndex(ci);
    setItemIndex(0);
  };

  const handleAdd = () => {
    const rect = garmentRef.current?.getBoundingClientRect();
    const from = rect
      ? centerOf(rect)
      : { x: window.innerWidth / 2, y: window.innerHeight * 0.4 };
    addToCart(orbitItemDemoProduct(category, item), size, colorName, 1);
    setBagPop({ key: Date.now(), from });
  };

  /* Mouse parallax (desktop, motion-safe only). */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 55, damping: 18 });
  const sy = useSpring(my, { stiffness: 55, damping: 18 });
  const wordX = useTransform(sx, (v) => v * -20);
  const garX = useTransform(sx, (v) => v * 10);
  const garY = useTransform(sy, (v) => v * 6);

  const onMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };

  return (
    <section
      onMouseMove={onMouseMove}
      className={
        "relative overflow-hidden bg-[#0B2E21] text-[#F7F3EA] " +
(embedded ? "min-h-[calc(100svh-6.75rem)]" : "min-h-svh")
      }
      aria-label={"RUPVELLE rail showcase — " + item.name}
    >
      {/* botanical backdrop */}
      <div className="absolute inset-0" aria-hidden="true">
        <Image
          src="/images/green-boutique-bg.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B2E21]/75 via-[#0B2E21]/30 to-[#0B2E21]/90" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(4,24,17,0.5)_100%)]" />
      </div>

      {/* standalone top bar (video: logo left, bag/search right) */}
      {!embedded && (
        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-4 sm:px-8">
          <p className="font-display text-xl font-semibold tracking-[0.32em]">RUPVELLE</p>
          <div className="flex items-center gap-1.5">
            <Link
              href="/#new-arrivals"
              aria-label="Search the shop"
              className="rounded-full p-2.5 text-[#F7F3EA]/85 transition hover:bg-white/10 hover:text-white"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={"Shopping bag, " + cartCount + " items"}
              className="relative rounded-full p-2.5 text-[#F7F3EA]/85 transition hover:bg-white/10 hover:text-white"
            >
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
              {cartCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F7F3EA] px-1 text-[10px] font-extrabold text-[#0B2E21]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      )}

      {/* giant category word behind the garment */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[29%] z-[1] overflow-hidden text-center"
        aria-hidden="true"
      >
        <motion.div style={{ x: wordX }}>
          <AnimatePresence mode="wait" initial={false} custom={dir}>
            <motion.span
              key={word}
              custom={dir}
              variants={slideVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="block whitespace-nowrap font-sans text-[32vw] font-extrabold uppercase leading-none tracking-[-0.02em] text-[#B9E8CC]/40 sm:text-[23vw] lg:text-[19rem]"
            >
              {word}
            </motion.span>
          </AnimatePresence>
        </motion.div>
      </div>

      {/* brass rail */}
      <div
        aria-hidden="true"
        className="absolute left-0 right-0 top-[15%] z-[2] h-[3px] shadow-[0_2px_12px_rgba(0,0,0,0.5)] bg-gradient-to-r from-[#8A6D3B] via-[#D9BE7A] to-[#8A6D3B] sm:top-[17%]"
      />

      {/* hanging garment (sways gently, mouse parallax) */}
      <div className="absolute left-1/2 top-[15%] z-[3] -translate-x-1/2 sm:top-[17%]">
        <motion.div style={{ x: garX, y: garY }}>
          <motion.div
            animate={prefersReduced ? undefined : { rotate: [1.1, -1.1] }}
            transition={{ duration: 3.4, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }}
            style={{ transformOrigin: "50% 0%" }}
            className="flex flex-col items-center"
          >
            <Hanger className="relative z-10 -mb-6 w-[190px] sm:w-[220px]" />
            <div
              ref={garmentRef}
              className="relative aspect-[3/4] h-[31svh] max-h-[450px] sm:h-[42svh]"
            >
              <AnimatePresence mode="wait" initial={false} custom={dir}>
                <motion.div
                  key={itemKey}
                  custom={dir}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.45, ease: "easeOut" }}
                  className="absolute inset-0 overflow-hidden rounded-[3px] shadow-2xl shadow-black/60"
                  style={featherStyle}
                >
                  <GarmentImage item={item} />
                  <span className="absolute bottom-3 left-3 rounded-full bg-[#C6A15B] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.15em] text-[#0B2E21]">
                    Demo
                  </span>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* prev / next */}
      <button
        type="button"
        onClick={goPrev}
        aria-label="Previous item"
        className="absolute left-4 top-[46%] z-10 hidden h-11 w-11 items-center justify-center rounded-full border border-[#F7F3EA]/30 text-[#F7F3EA] transition hover:bg-white/10 sm:flex lg:left-8"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={goNext}
        aria-label="Next item"
        className="absolute right-4 top-[58%] z-10 hidden h-11 w-11 items-center justify-center rounded-full border border-[#F7F3EA]/30 text-[#F7F3EA] transition hover:bg-white/10 sm:flex lg:right-8"
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>

      {/* colour swatches (vertical, video) */}
      <div
        className="absolute right-4 top-[36%] z-10 flex flex-col gap-3 sm:right-10 lg:right-16"
        role="radiogroup"
        aria-label={"Colour — " + colorName}
      >
        {item.colors.map((c) => (
          <button
            key={c.name}
            type="button"
            role="radio"
            aria-checked={colorName === c.name}
            aria-label={c.name}
            onClick={() => setColorName(c.name)}
            className={
              "h-9 w-9 rounded-full border border-black/25 shadow-md transition sm:h-11 sm:w-11 " +
              (colorName === c.name
                ? "scale-110 ring-2 ring-[#F7F3EA] ring-offset-2 ring-offset-[#0B2E21]"
                : "hover:scale-105")
            }
            style={{ backgroundColor: c.hex }}
          />
        ))}
      </div>

      {/* product info — bottom left */}
      <div className="absolute bottom-[11rem] left-5 z-10 sm:bottom-[9.5rem] sm:left-12">
        <AnimatePresence mode="wait" initial={false} custom={dir}>
          <motion.div
            key={itemKey}
            custom={dir}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#F7F3EA]/55">
              {category.label} · {String(itemIndex + 1).padStart(2, "0")} /{" "}
              {String(items.length).padStart(2, "0")}
              <span className="ml-2 text-[#C6A15B]">Demo</span>
            </p>
            <h2 className="mt-1.5 max-w-[300px] font-sans text-[22px] font-bold leading-tight sm:text-[28px]">
              {item.name}
            </h2>
            <p className="mt-1 hidden max-w-[300px] text-[13px] leading-snug text-[#F7F3EA]/70 sm:block">
              {item.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
              {item.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  role="radio"
                  aria-checked={size === s}
                  onClick={() => setSize(s)}
                  className={
                    "min-w-10 rounded-full border px-3 py-1.5 text-[13px] font-semibold transition " +
                    (size === s
                      ? "border-[#F7F3EA] bg-[#F7F3EA] font-bold text-[#0B2E21]"
                      : "border-[#F7F3EA]/40 text-[#F7F3EA]/85 hover:border-[#F7F3EA]")
                  }
                >
                  {s}
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* price — bottom right */}
      <div className="absolute bottom-[11rem] right-5 z-10 text-right sm:bottom-[9.5rem] sm:right-12">
        <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#F7F3EA]/55">Price</p>
        <p className="mt-1 font-sans text-2xl font-extrabold sm:text-3xl">{formatBdt(item.price)}</p>
        <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#F7F3EA]/55">
          {item.pieces.length} {item.pieces.length === 1 ? "piece" : "pieces"}
        </p>
      </div>

      {/* add to bag (wide maroon pill, video) */}
      <button
        type="button"
        onClick={handleAdd}
        className="absolute bottom-[5.25rem] left-5 right-5 z-10 rounded-full bg-[#7A1E2B] py-4 text-[15px] font-semibold text-[#F7F3EA] shadow-xl shadow-black/40 transition hover:bg-[#93253A] active:scale-[0.99] sm:bottom-10 sm:left-12 sm:right-auto sm:w-[340px]"
      >
        Add to bag
      </button>

      {/* category switcher — bottom centre (hidden while the bag is up) */}
      <div
        className={
          "absolute bottom-4 left-1/2 z-10 -translate-x-1/2 transition-opacity duration-300 sm:bottom-10 " +
          (bagPop ? "pointer-events-none opacity-0" : "opacity-100")
        }
      >
        <div
          className="flex max-w-[94vw] items-center gap-0.5 overflow-x-auto rounded-full border border-[#F7F3EA]/20 bg-[#06231A]/70 p-1 backdrop-blur [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Category"
        >
          {ORBIT_CATEGORIES.map((c, ci) => (
            <button
              key={c.id}
              type="button"
              onClick={() => switchCategory(ci)}
              aria-pressed={ci === catIndex}
              className={
                "whitespace-nowrap rounded-full px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] transition sm:px-4 sm:text-[11px] " +
                (ci === catIndex
                  ? "bg-[#F7F3EA] text-[#0B2E21] shadow"
                  : "text-[#F7F3EA]/70 hover:text-white")
              }
            >
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* bag pop-over on add */}
      <AnimatePresence>
        {bagPop && (
          <BagPop
            key={bagPop.key}
            from={bagPop.from}
            imageSrc={item.posterSrc}
            onDone={() => setBagPop(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
