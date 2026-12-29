"use client";

/**
 * RUPVELLE standalone hero — orbit outfit switcher (photo edition).
 *
 * Layout follows the owner's reference: sage-grey stage in a rounded
 * frame, serif headline BEHIND the model, outfit cards travelling a
 * slow elliptical orbit (passing behind and in front with depth,
 * pausing on hover), "Now Wearing" price card top-right and set info
 * bottom-left. All copy, prices and imagery are Rupvelle's own Demo
 * data; the reference brand's text/assets are never copied.
 *
 * Features:
 *  - Category bar (Women / Men / Jewellery / Shoes / Bags) bottom
 *    center — switches the whole card set + model with a crossfade.
 *  - Try-on flight: clicking a card flies its thumbnail in a curved
 *    arc to the model, then the photo crossfades (with a light
 *    sweep) to the look wearing it. No flat cut-out pasted on body.
 *  - "View details" zoom modal: fabric-level zoom on the outfit (or
 *    neck/ear/hand for jewellery) with size, colour and price.
 *  - 3D-style paper shopping bag (bottom right) with Rupvelle logo
 *    and live count; Add to Bag flies the item in, the bag bounces
 *    and a toast with a Checkout shortcut appears.
 *  - Bag opens the "Your Bag" popup (BagPopup) over a blurred bg.
 *
 * Model photos: owner-supplied transparent PNGs
 * (/images/models/model-*.png) take over automatically; until then
 * each item's editorial poster is the placeholder. On phones the
 * orbit becomes a swipe row below the model.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, ShoppingBag, X, ZoomIn } from "lucide-react";
import {
  ORBIT_CATEGORIES,
  orbitItemDemoProduct,
  orbitItemShortLabel,
} from "./orbit-catalog";
import type { OrbitItem } from "./orbit-catalog";
import { formatBdt } from "@/data/demo-products";
import { useShop } from "@/store/shop-context";

/** Ellipse geometry in percent of the panel. */
const ORBIT = { cx: 54, cy: 55, rx: 34, ry: 33 };
const INITIAL_ANGLE = 2.0;
const ROT_SPEED = 0.16; // rad/s — one revolution ≈ 39s

interface Flight {
  key: number;
  src: string;
  from: { x: number; y: number };
  peak: { x: number; y: number };
  to: { x: number; y: number };
  dest: "model" | "bag";
}

function orbitPos(index: number, count: number, offset: number) {
  const a = offset + (index * 2 * Math.PI) / count;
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

function orbitStyle(index: number, count: number, offset: number): React.CSSProperties {
  const p = orbitPos(index, count, offset);
  return {
    left: `${p.x}%`,
    top: `${p.y}%`,
    transform: `translate(-50%, -50%) scale(${p.scale})`,
    opacity: p.opacity,
    zIndex: p.front > 0.42 ? 30 + Math.round(p.front * 10) : 3,
  };
}

function centerOf(rect: DOMRect): { x: number; y: number } {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

function peakOf(
  from: { x: number; y: number },
  to: { x: number; y: number },
): { x: number; y: number } {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  return {
    x: (from.x + to.x) / 2 + (-dy / len) * 56,
    y: (from.y + to.y) / 2 + (dx / len) * 56 - 46,
  };
}

/** Owner photo with automatic placeholder fallback (poster). */
function ModelPhoto({ item }: { item: OrbitItem }) {
  const [src, setSrc] = useState(item.photoSrc);
  return (
    <Image
      src={src}
      alt={item.photoAlt}
      fill
      priority
      sizes="(max-width: 640px) 80vw, 440px"
      className={
        item.photoFit === "cover" ? "object-cover object-center" : "object-contain object-bottom"
      }
      onError={() => {
        if (src !== item.posterSrc) setSrc(item.posterSrc);
      }}
    />
  );
}

function SetCard({
  item,
  active,
  onSelect,
  className = "",
  style,
  cardRef,
}: {
  item: OrbitItem;
  active: boolean;
  onSelect: (el: HTMLButtonElement) => void;
  className?: string;
  style?: React.CSSProperties;
  cardRef?: (el: HTMLButtonElement | null) => void;
}) {
  return (
    <button
      ref={cardRef}
      type="button"
      onClick={(e) => onSelect(e.currentTarget)}
      aria-pressed={active}
      aria-label={"Show " + item.name}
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
          src={item.posterSrc}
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
          style={{ backgroundColor: item.dot }}
        />
        <span className="whitespace-nowrap text-[7px] font-bold uppercase tracking-[0.06em] text-charcoal/70 sm:text-[8px] sm:tracking-[0.08em]">
          {orbitItemShortLabel(item)}
        </span>
      </span>
    </button>
  );
}

/** Stylised 3D paper shopping bag with the Rupvelle logo. */
function PaperBag() {
  return (
    <svg viewBox="0 0 100 112" className="h-full w-full drop-shadow-xl" aria-hidden="true">
      {/* handles */}
      <path d="M36 26 C36 7, 64 7, 64 26" fill="none" stroke="#4A1428" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M42 26 C42 13, 58 13, 58 26" fill="none" stroke="#C6A15B" strokeWidth="2.2" strokeLinecap="round" />
      {/* back rim */}
      <polygon points="22,14 78,14 82,24 18,24" fill="#CBB99B" />
      {/* side face */}
      <polygon points="82,24 91,33 93,98 84,104" fill="#D8C9AC" />
      {/* front face */}
      <polygon points="18,24 82,24 84,104 16,104" fill="#F6F0E1" stroke="rgba(74,20,40,0.08)" />
      {/* top fold line */}
      <line x1="18" y1="24" x2="82" y2="24" stroke="rgba(74,20,40,0.14)" strokeWidth="1.2" />
      {/* logo */}
      <text
        x="50"
        y="66"
        textAnchor="middle"
        fill="#4A1428"
        fontSize="10.5"
        fontWeight="600"
        letterSpacing="2.5"
        style={{ fontFamily: "var(--font-cormorant), serif" }}
      >
        RUPVELLE
      </text>
      <text
        x="50"
        y="79"
        textAnchor="middle"
        fill="#9A7B3F"
        fontSize="5"
        letterSpacing="2.2"
        style={{ fontFamily: "var(--font-manrope), sans-serif" }}
      >
        WEAR YOUR GRACE
      </text>
    </svg>
  );
}

/** Zoomed product details modal (size / colour / price). */
function DetailsModal({
  categoryLabel,
  item,
  onClose,
  onAdd,
}: {
  categoryLabel: string;
  item: OrbitItem;
  onClose: () => void;
  onAdd: (size: string, color: string) => void;
}) {
  const [size, setSize] = useState<string>(
    item.sizes.includes("M") ? "M" : (item.sizes[0] ?? "Free Size"),
  );
  const [color, setColor] = useState<string>(item.colors[0]?.name ?? item.colorName);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[92] flex items-center justify-center p-4"
      role="presentation"
    >
      <div
        className="absolute inset-0 bg-maroon/50 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={item.name + " details"}
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="relative z-10 grid max-h-[92svh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-ivory shadow-2xl sm:grid-cols-2 sm:overflow-hidden"
      >
        {/* zoomed image */}
        <div className="relative h-60 overflow-hidden bg-beige/60 sm:h-auto sm:min-h-[440px]">
          <motion.div
            key={item.id}
            className="absolute inset-0"
            initial={{ scale: 1.06 }}
            animate={{ scale: item.detailFocus.scale }}
            style={{
              transformOrigin: `${item.detailFocus.x}% ${item.detailFocus.y}%`,
            }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            <Image
              src={item.posterSrc}
              alt={item.photoAlt}
              fill
              priority
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover object-center"
            />
          </motion.div>
          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-maroon backdrop-blur">
            <ZoomIn className="h-3 w-3" aria-hidden="true" /> Fabric detail
          </span>
        </div>

        {/* details */}
        <div className="relative flex flex-col gap-4 p-6 sm:min-h-[440px] sm:overflow-y-auto sm:p-8">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close details"
            className="absolute right-4 top-4 rounded-full p-2 text-maroon transition hover:bg-beige/70"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-gold">
              {categoryLabel} · Signature Edit
            </p>
            <h2 className="font-display mt-1 pr-8 text-3xl font-semibold text-maroon">
              {item.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{item.description}</p>
          </div>

          <p className="font-display text-2xl font-semibold text-maroon">
            {formatBdt(item.price)}
            <span className="ml-2 align-middle font-sans text-[11px] font-bold uppercase tracking-[0.18em] text-charcoal/45">
              Demo price
            </span>
          </p>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal/55">
              Size — {size}
            </p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Choose size">
              {item.sizes.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  aria-pressed={size === s}
                  className={
                    "rounded-full border px-3.5 py-1.5 text-xs font-bold transition " +
                    (size === s
                      ? "border-maroon bg-maroon text-ivory"
                      : "border-beige bg-white text-charcoal/75 hover:border-gold")
                  }
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal/55">
              Colour — {color}
            </p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Choose colour">
              {item.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColor(c.name)}
                  aria-pressed={color === c.name}
                  aria-label={c.name}
                  className={
                    "h-9 w-9 rounded-full border border-black/10 transition " +
                    (color === c.name ? "ring-2 ring-maroon ring-offset-2 ring-offset-ivory" : "hover:ring-2 hover:ring-gold")
                  }
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          </div>

          {item.pieces.length > 1 && (
            <ul className="space-y-1.5 border-t border-charcoal/10 pt-3 text-[11px] text-charcoal/75">
              {item.pieces.map((piece) => (
                <li key={piece.label} className="flex items-baseline justify-between gap-3">
                  <span>{piece.label}</span>
                  <span className="font-semibold text-maroon">{formatBdt(piece.priceBdt)}</span>
                </li>
              ))}
            </ul>
          )}

          <button
            type="button"
            onClick={() => onAdd(size, color)}
            className="mt-auto inline-flex w-full items-center justify-center gap-2 rounded-full bg-charcoal py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-maroon"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            Add to Bag — {formatBdt(item.price)}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function OrbitHero() {
  const [catIndex, setCatIndex] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [bagBounce, setBagBounce] = useState(0);
  const [bagToast, setBagToast] = useState(false);
  const prefersReduced = useReducedMotion();
  const { addToCart, setCartOpen, cartCount } = useShop();

  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const modelRef = useRef<HTMLDivElement>(null);
  const bagRef = useRef<HTMLButtonElement>(null);
  const offsetRef = useRef(INITIAL_ANGLE);
  const hoverRef = useRef(false);
  const flyingRef = useRef(false);
  const flightSeq = useRef(0);
  const pendingIndexRef = useRef<number | null>(null);
  const itemsCountRef = useRef(ORBIT_CATEGORIES[0]?.items.length ?? 5);
  const toastTimer = useRef<number | null>(null);

  const category = ORBIT_CATEGORIES[catIndex] ?? ORBIT_CATEGORIES[0];
  const items = category.items;
  const item = items[activeIndex] ?? items[0];
  const itemKey = category.id + "-" + item.id;
  const isDetailCategory = category.id !== "women" && category.id !== "men";

  useEffect(() => {
    itemsCountRef.current = items.length;
  }, [items.length]);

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
      const count = itemsCountRef.current;
      cardRefs.current.forEach((el, i) => {
        if (!el || i >= count) return;
        const p = orbitPos(i, count, off);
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

  /* Cleanup toast timer */
  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const showBagToast = useCallback(() => {
    setBagToast(true);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setBagToast(false), 5200);
  }, []);

  const startFlight = useCallback(
    (
      fromEl: HTMLElement,
      toEl: HTMLElement,
      src: string,
      dest: "model" | "bag",
      focus?: { x: number; y: number },
    ) => {
      const from = centerOf(fromEl.getBoundingClientRect());
      const tr = toEl.getBoundingClientRect();
      const to: { x: number; y: number } = focus
        ? {
            x: tr.left + (tr.width * focus.x) / 100,
            y: tr.top + (tr.height * focus.y) / 100,
          }
        : centerOf(tr);
      flyingRef.current = true;
      flightSeq.current += 1;
      setFlight({ key: flightSeq.current, src, from, peak: peakOf(from, to), to, dest });
    },
    [],
  );

  const handleFlightDone = useCallback(() => {
    const dest = flight?.dest;
    setFlight(null);
    flyingRef.current = false;
    if (dest === "bag") {
      setBagBounce((b) => b + 1);
      showBagToast();
      return;
    }
    if (pendingIndexRef.current !== null) {
      setActiveIndex(pendingIndexRef.current);
      pendingIndexRef.current = null;
    }
  }, [flight?.dest, showBagToast]);

  /** Card click → thumbnail flies to the model → outfit crossfades. */
  const tryOn = useCallback(
    (index: number, fromEl: HTMLButtonElement) => {
      if (index === activeIndex || flyingRef.current) return;
      const target = items[index];
      const modelEl = modelRef.current;
      if (!target || !modelEl) {
        setActiveIndex(index);
        return;
      }
      pendingIndexRef.current = index;
      startFlight(fromEl, modelEl, target.posterSrc, "model", target.detailFocus);
    },
    [activeIndex, items, startFlight],
  );

  const goNext = useCallback(() => {
    if (flyingRef.current) return;
    setActiveIndex((i) => (i + 1) % items.length);
  }, [items.length]);

  const switchCategory = useCallback(
    (ci: number) => {
      if (ci === catIndex || flyingRef.current) return;
      setCatIndex(ci);
      setActiveIndex(0);
      setDetailsOpen(false);
      setBagToast(false);
    },
    [catIndex],
  );

  /** Add to bag: fly the item into the bag, then bounce + toast. */
  const addCurrentToBag = useCallback(
    (size: string, color: string, fromEl: HTMLElement | null) => {
      addToCart(orbitItemDemoProduct(category, item), size, color, 1);
      const bagEl = bagRef.current;
      if (fromEl && bagEl && !flyingRef.current) {
        startFlight(fromEl, bagEl, item.posterSrc, "bag");
      } else {
        setBagBounce((b) => b + 1);
        showBagToast();
      }
    },
    [addToCart, category, item, showBagToast, startFlight],
  );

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
        {/* backdrop colour cross-fade per item */}
        <AnimatePresence initial={false}>
          <motion.div
            key={itemKey}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
            className="absolute inset-0 z-0"
            style={{
              backgroundImage: `linear-gradient(165deg, ${item.backdrop[0]} 0%, ${item.backdrop[1]} 100%)`,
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
        <div
          className={
            "pointer-events-none absolute inset-x-0 top-0 px-6 pt-10 text-center sm:pt-12 " +
            (isDetailCategory ? "z-[15]" : "z-[4]")
          }
        >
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
          ref={modelRef}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.25, ease: "easeOut" }}
          className="absolute bottom-[21rem] left-1/2 z-10 h-[40%] w-[min(72%,300px)] -translate-x-1/2 sm:bottom-0 sm:h-[82%] sm:w-[min(48%,440px)]"
        >
          <div className="relative h-full w-full overflow-hidden rounded-t-[999px]">
            <AnimatePresence initial={false}>
              <motion.div
                key={itemKey}
                className="absolute inset-0"
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
              >
                <ModelPhoto item={item} />
              </motion.div>
            </AnimatePresence>
            {/* soft light sweep on outfit change */}
            <motion.div
              key={"sweep-" + itemKey}
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent blur-[3px]"
              initial={{ x: "-130%", skewX: -14 }}
              animate={{ x: "330%", skewX: -14 }}
              transition={{ duration: 0.95, ease: "easeInOut", delay: 0.12 }}
            />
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
        <motion.div
          key={category.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0 hidden sm:block"
          aria-label={category.label + " outfits"}
        >
          {items.map((it, i) => (
            <SetCard
              key={it.id}
              item={it}
              active={i === activeIndex}
              onSelect={(el) => tryOn(i, el)}
              className="absolute w-20"
              style={orbitStyle(i, items.length, INITIAL_ANGLE)}
              cardRef={(el) => {
                cardRefs.current[i] = el;
              }}
            />
          ))}
        </motion.div>

        {/* "Now Wearing" card (top-right, desktop) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="absolute right-6 top-6 z-40 hidden w-52 rounded-2xl bg-white/80 p-4 shadow-md shadow-maroon/5 backdrop-blur lg:block"
        >
          <motion.div
            key={itemKey}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-charcoal/45">
              Now Wearing
            </p>
            <ul className="mt-2.5 space-y-1.5 text-[11px] leading-snug text-charcoal/80">
              {item.pieces.map((piece) => (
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
                {formatBdt(item.price)}
              </span>
            </div>
          </motion.div>
        </motion.div>

        {/* set info — bottom left */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45 }}
          className="absolute bottom-[13.5rem] left-5 z-40 max-w-[280px] sm:bottom-7 sm:left-7 sm:max-w-[260px]"
        >
          <motion.div
            key={itemKey}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-charcoal/50">
              {String(activeIndex + 1).padStart(2, "0")} /{" "}
              {String(items.length).padStart(2, "0")} · {category.label} · Signature Edit
            </p>
            <p className="font-display mt-1 text-2xl italic text-maroon sm:text-3xl">
              {item.name}
            </p>
            <p className="mt-1 hidden text-[11px] leading-snug text-charcoal/65 sm:block">
              {item.description}
            </p>
            <p className="mt-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-charcoal/60">
              {formatBdt(item.price)} · Demo
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={(e) => addCurrentToBag("M", item.colorName, e.currentTarget)}
                className="inline-flex items-center gap-2 rounded-full bg-charcoal px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-ivory transition hover:bg-maroon"
              >
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                Add to Bag
              </button>
              <button
                type="button"
                onClick={() => setDetailsOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/30 bg-white/60 px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-charcoal backdrop-blur transition hover:border-maroon hover:text-maroon"
              >
                <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                View Details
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

        {/* category bar — bottom center */}
        <div className="absolute bottom-[7rem] left-1/2 z-40 -translate-x-1/2 sm:bottom-6">
          <div
            className="flex max-w-[94vw] items-center gap-0.5 overflow-x-auto rounded-full border border-black/10 bg-white/75 p-1 shadow-lg shadow-maroon/10 backdrop-blur [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label="Choose a category"
          >
            {ORBIT_CATEGORIES.map((c, ci) => (
              <button
                key={c.id}
                type="button"
                onClick={() => switchCategory(ci)}
                aria-pressed={ci === catIndex}
                className={
                  "whitespace-nowrap rounded-full px-2.5 py-2 text-[10px] font-bold uppercase tracking-[0.12em] transition sm:px-4 sm:text-[11px] sm:tracking-[0.14em] " +
                  (ci === catIndex
                    ? "bg-maroon text-ivory shadow"
                    : "text-charcoal/70 hover:text-maroon")
                }
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>

        {/* paper shopping bag — bottom right */}
        <div className="absolute bottom-[17.5rem] right-4 z-40 sm:bottom-36 sm:right-7">
          <AnimatePresence>
            {bagToast && (
              <motion.div
                key="bag-toast"
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 6, scale: 0.97 }}
                transition={{ duration: 0.25 }}
                className="mb-3 w-[220px] max-w-[72vw] rounded-2xl border border-beige bg-white/95 p-3 shadow-2xl backdrop-blur"
              >
                <div className="flex items-start gap-2">
                  <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-maroon text-ivory">
                    <Check className="h-3 w-3" aria-hidden="true" />
                  </span>
                  <p className="text-xs leading-snug text-charcoal/80">
                    {item.name} bag-এ যোগ হয়েছে (Demo)
                  </p>
                  <button
                    type="button"
                    onClick={() => setBagToast(false)}
                    aria-label="Dismiss"
                    className="ml-auto shrink-0 rounded-full p-0.5 text-charcoal/40 hover:text-maroon"
                  >
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBagToast(false);
                    setCartOpen(true);
                  }}
                  className="mt-2.5 w-full rounded-full bg-maroon py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-ivory transition hover:bg-gold hover:text-maroon"
                >
                  Checkout
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <button
          ref={bagRef}
          type="button"
          onClick={() => setCartOpen(true)}
          aria-label={"Shopping bag, " + cartCount + " items"}
          className="absolute bottom-[11.5rem] right-4 z-40 h-[84px] w-[76px] sm:bottom-6 sm:right-7 sm:h-[104px] sm:w-[96px]"
        >
          <motion.div
            key={bagBounce}
            initial={false}
            animate={
              bagBounce > 0
                ? { y: [0, -12, 0, -5, 0], rotate: [0, -3, 0, 2, 0] }
                : { y: 0, rotate: 0 }
            }
            transition={{ duration: 0.55, ease: "easeOut" }}
            className="h-full w-full"
          >
            <PaperBag />
          </motion.div>
          <AnimatePresence>
            {cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.4 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 18 }}
                className="absolute -right-1.5 -top-1.5 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-extrabold text-maroon shadow"
              >
                {cartCount}
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        {/* mobile: swipe row of cards below the model */}
        <div className="absolute inset-x-0 bottom-3 z-40 sm:hidden">
          <div
            className="flex snap-x gap-3 overflow-x-auto px-4 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="group"
            aria-label={"Choose a " + category.label.toLowerCase() + " item"}
          >
            {items.map((it, i) => (
              <SetCard
                key={it.id}
                item={it}
                active={i === activeIndex}
                onSelect={(el) => tryOn(i, el)}
                className="w-[72px] shrink-0 snap-center"
              />
            ))}
          </div>
        </div>
      </div>

      {/* curved flight thumbnail (card → model / item → bag) */}
      <AnimatePresence>
        {flight && (
          <motion.div
            key={flight.key}
            aria-hidden="true"
            className="pointer-events-none fixed left-0 top-0 z-[95] h-[72px] w-[72px] overflow-hidden rounded-xl shadow-2xl ring-1 ring-black/10"
            initial={{ x: flight.from.x - 36, y: flight.from.y - 36, scale: 0.9, opacity: 1 }}
            animate={{
              x: [flight.from.x - 36, flight.peak.x - 36, flight.to.x - 36],
              y: [flight.from.y - 36, flight.peak.y - 36, flight.to.y - 36],
              scale: [0.9, 1.05, 0.55],
              opacity: [1, 1, 0.9],
            }}
            transition={{ duration: 0.85, ease: "easeInOut", times: [0, 0.45, 1] }}
            onAnimationComplete={handleFlightDone}
          >
            <Image src={flight.src} alt="" fill sizes="96px" className="object-cover" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* details zoom modal */}
      <AnimatePresence>
        {detailsOpen && (
          <DetailsModal
            key={itemKey}
            categoryLabel={category.label}
            item={item}
            onClose={() => setDetailsOpen(false)}
            onAdd={(size, color) => {
              setDetailsOpen(false);
              window.setTimeout(() => {
                addCurrentToBag(size, color, modelRef.current);
              }, 60);
            }}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
