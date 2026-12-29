"use client";

/**
 * The hanging-rail journey hero.
 *
 * Default view ("signature") is the reference video exactly:
 * empty garments on wooden hangers along one brass rail against
 * the deep-green botanical wall, camera travelling the rail as
 * the visitor scrolls (GSAP pin+scrub), giant word behind the
 * featured garment, colourway swatches that recolour it, size
 * pills, wide maroon "Add to bag" pill — and the garment flying
 * into the maroon RUPVELLE bag rising from the bottom centre.
 *
 * Category mode: clicking a category/product below the hero swaps
 * the rail to that category's products (poster cards hang on the
 * same rail, same camera journey, same bag-pop flow).
 *
 * Reduced-motion: native horizontal snap-scroll, no pinning.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronLeft, ChevronRight, ShoppingBag } from "lucide-react";
import { RAIL_STOPS, railGarmentSrc } from "@/data/rail-stops";
import { formatBdt } from "@/data/demo-products";
import type { DemoProduct } from "@/data/demo-products";
import {
  ORBIT_CATEGORIES,
  orbitItemDemoProduct,
  orbitItemShortLabel,
} from "@/components/hero/orbit-catalog";
import { useShop } from "@/store/shop-context";

/** Garment cutout aspect ratios (width / height) for stable layout. */
const GARMENT_ASPECT: Record<string, number> = {
  dress: 720 / 1471,
  skirt: 720 / 1307,
  shirt: 720 / 1042,
  jacket: 720 / 1100,
  slip: 720 / 2424,
  top: 720 / 1177,
};

/** Per-garment hanger widths (fraction of garment width). */
const HANGER_W: Record<string, number> = {
  dress: 0.96,
  skirt: 0.68,
  shirt: 0.9,
  jacket: 0.97,
  slip: 0.86,
  top: 0.94,
};

interface HeroStop {
  key: string;
  word: string;
  name: string;
  descriptor: string;
  price: number;
  sizes: string[];
  colors: { name: string; hex: string }[];
  product: DemoProduct;
  kind: "garment" | "poster";
  garment?: string;
  image?: string;
  alt: string;
  categoryLabel?: string;
}

function stopsForCategory(categoryId: string): HeroStop[] {
  if (categoryId === "signature") {
    return RAIL_STOPS.map((s) => ({
      key: s.product.id,
      word: s.word,
      name: s.product.name,
      descriptor: s.descriptor,
      price: s.product.priceBdt,
      sizes: s.product.sizes,
      colors: s.product.colors,
      product: s.product,
      kind: "garment" as const,
      garment: s.garment,
      alt: s.product.imageAlt,
    }));
  }
  const category = ORBIT_CATEGORIES.find((c) => c.id === categoryId);
  if (!category) return stopsForCategory("signature");
  return category.items.map((item) => ({
    key: "orbit-" + category.id + "-" + item.id,
    word: orbitItemShortLabel(item),
    name: item.name,
    descriptor: item.description,
    price: item.price,
    sizes: item.sizes,
    colors: item.colors,
    product: orbitItemDemoProduct(category, item),
    kind: "poster" as const,
    image: item.posterSrc,
    alt: item.photoAlt,
    categoryLabel: category.label,
  }));
}

function centerOf(rect: DOMRect) {
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/** Wooden hanger with metal hook, drawn behind the garment. */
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

/**
 * The maroon RUPVELLE bag rising from the bottom centre (video):
 * the garment thumbnail flies into its mouth, the bag bounces and
 * the white count badge pops. Clicking the bag opens Your Bag.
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

  useEffect(() => {
    const t = window.setTimeout(() => {
      const r = mouthRef.current?.getBoundingClientRect();
      if (r) setMouth(centerOf(r));
    }, 520);
    return () => window.clearTimeout(t);
  }, []);

  useEffect(() => {
    if (prefersReduced) {
      const t1 = window.setTimeout(() => setLanded(true), 250);
      const t2 = window.setTimeout(() => setSinking(true), 1500);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }
    if (!landed) return undefined;
    const t = window.setTimeout(() => setSinking(true), 1500);
    return () => window.clearTimeout(t);
  }, [landed, prefersReduced]);

  useEffect(() => {
    if (!sinking) return undefined;
    const t = window.setTimeout(finish, 520);
    return () => window.clearTimeout(t);
  }, [sinking, finish]);

  useEffect(() => {
    const t = window.setTimeout(finish, 6000);
    return () => window.clearTimeout(t);
  }, [finish]);

  const peak = mouth
    ? { x: (from.x + mouth.x) / 2, y: Math.min(from.y, mouth.y) - 120 }
    : from;

  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex justify-center">
        <motion.div
          initial={{ y: "106%" }}
          animate={
            sinking
              ? { y: "106%" }
              : landed
                ? { y: [0, -16, 2, -5, 0] }
                : { y: 0 }
          }
          transition={
            sinking
              ? { duration: 0.5, ease: "easeIn" }
              : landed
                ? { duration: 0.55, ease: "easeOut" }
                : { type: "spring", stiffness: 200, damping: 22 }
          }
          className="pointer-events-auto relative w-[min(430px,64vw)]"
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
            <Image
              src="/images/bag-cutout.webp"
              alt=""
              width={1000}
              height={881}
              className="h-auto w-full drop-shadow-[0_18px_40px_rgba(0,0,0,0.45)]"
            />
          </button>
          <div
            ref={mouthRef}
            aria-hidden="true"
            className="absolute left-[54%] top-[24%] h-2 w-2"
          />
          <AnimatePresence>
            {landed && cartCount > 0 && (
              <motion.span
                key={cartCount}
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                transition={{ type: "spring", stiffness: 480, damping: 15 }}
                className="absolute right-[2%] top-[13%] flex h-11 w-11 items-center justify-center rounded-full bg-[#F7F3EA] text-lg font-extrabold text-[#55142A] shadow-xl"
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
          className="pointer-events-none fixed left-0 top-0 z-[60] h-[84px] w-[84px] overflow-hidden rounded-md shadow-2xl ring-1 ring-white/40"
          initial={{ x: from.x - 42, y: from.y - 42, scale: 0.95, opacity: 0 }}
          animate={{
            x: [from.x - 42, peak.x - 42, mouth.x - 42, mouth.x - 40],
            y: [from.y - 42, peak.y - 42, mouth.y - 48, mouth.y - 26],
            scale: [0.95, 1, 0.35, 0.12],
            opacity: [0, 1, 1, 0],
          }}
          transition={{ duration: 0.95, delay: 0.12, ease: "easeInOut", times: [0, 0.45, 0.82, 1] }}
          onAnimationComplete={() => setLanded(true)}
        >
          <Image src={imageSrc} alt="" fill sizes="96px" className="object-contain" />
        </motion.div>
      )}
    </>
  );
}

export default function RailJourney({ introZoom = false }: { introZoom?: boolean }) {
  const { addToCart, cartCount, setCartOpen, heroCategoryId, heroFocus, openInHero } =
    useShop();
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrollWrapRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const centersRef = useRef<number[]>([]);
  const xsRef = useRef<number[]>([]);
  const garmentEls = useRef(new Map<string, HTMLDivElement>());
  const handledNonceRef = useRef<number>(0);

  const stops = useMemo(() => stopsForCategory(heroCategoryId), [heroCategoryId]);
  const [active, setActive] = useState(0);
  const [size, setSize] = useState("M");
  const [colorByStop, setColorByStop] = useState<Record<string, number>>({});
  const [bagPop, setBagPop] = useState<{ key: number; from: { x: number; y: number }; img: string } | null>(null);

  const stop = stops[active] ?? stops[0];
  const colorIdx = colorByStop[stop.key] ?? 0;
  const activeRef = useRef(active);
  activeRef.current = active;
  const stopsCountRef = useRef(stops.length);
  stopsCountRef.current = stops.length;

  const measure = useCallback(() => {
    const track = trackRef.current;
    const pin = pinRef.current;
    if (!track || !pin) return;
    const els = Array.from(track.querySelectorAll<HTMLElement>("[data-stop]"));
    centersRef.current = els.map((el) => el.offsetLeft + el.offsetWidth / 2);
    xsRef.current = centersRef.current.map((c) => pin.clientWidth / 2 - c);
  }, []);

  const syncFromProgress = useCallback((progress: number) => {
    const n = stopsCountRef.current;
    const idx = Math.min(n - 1, Math.max(0, Math.round(progress * (n - 1))));
    if (idx !== activeRef.current) setActive(idx);
  }, []);

  /* Camera journey: pin + scrub along the rail (rebuilt per category). */
  useEffect(() => {
    if (prefersReduced) return undefined;
    gsap.registerPlugin(ScrollTrigger);
    const section = sectionRef.current;
    const track = trackRef.current;
    if (!section || !track) return undefined;
    measure();
    gsap.set(track, { x: () => xsRef.current[0] ?? 0 });
    const tween = gsap.fromTo(
      track,
      { x: () => xsRef.current[0] ?? 0 },
      {
        x: () => xsRef.current[xsRef.current.length - 1] ?? 0,
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => "+=" + Math.max(1, stopsCountRef.current - 1) * window.innerHeight * 0.85,
          scrub: 1,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onRefresh: () => measure(),
          onUpdate: (self) => syncFromProgress(self.progress),
        },
      },
    );
    stRef.current = tween.scrollTrigger ?? null;
    const raf = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener("resize", onResize);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      tween.scrollTrigger?.kill();
      tween.kill();
      stRef.current = null;
    };
  }, [heroCategoryId, prefersReduced, measure, syncFromProgress]);

  /* Reset featured index + size when the category changes. */
  useEffect(() => {
    setActive(0);
    setSize("M");
    setBagPop(null);
  }, [heroCategoryId]);

  /* External "open in hero" requests from sections below. */
  useEffect(() => {
    if (!heroFocus || heroFocus.nonce === handledNonceRef.current) return;
    handledNonceRef.current = heroFocus.nonce;
    const targetStops = stopsForCategory(heroFocus.categoryId);
    const found = heroFocus.productId
      ? targetStops.findIndex((s) => s.key === heroFocus.productId)
      : 0;
    const i = found >= 0 ? found : 0;
    const raf = window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => {
        measure();
        if (prefersReduced) {
          setActive(i);
          const wrap = scrollWrapRef.current;
          const c = centersRef.current[i];
          if (wrap && c !== undefined) {
            wrap.scrollTo({ left: c - wrap.clientWidth / 2, behavior: "auto" });
          }
          window.scrollTo({ top: 0, behavior: "auto" });
          return;
        }
        ScrollTrigger.refresh();
        const st = stRef.current;
        if (st && targetStops.length > 1) {
          const y =
            st.start +
            (i / (targetStops.length - 1)) * (st.end - st.start);
          window.scrollTo({ top: y, behavior: "auto" });
        } else {
          window.scrollTo({ top: 0, behavior: "auto" });
        }
        setActive(i);
      }),
    );
    return () => window.cancelAnimationFrame(raf);
  }, [heroFocus, prefersReduced, measure]);

  const goTo = useCallback(
    (index: number) => {
      const n = stopsCountRef.current;
      const i = Math.min(n - 1, Math.max(0, index));
      if (prefersReduced) {
        const wrap = scrollWrapRef.current;
        const c = centersRef.current[i];
        if (wrap && c !== undefined) {
          wrap.scrollTo({ left: c - wrap.clientWidth / 2, behavior: "smooth" });
        }
        setActive(i);
        return;
      }
      const st = stRef.current;
      if (st && n > 1) {
        const y = st.start + (i / (n - 1)) * (st.end - st.start);
        window.scrollTo({ top: y, behavior: "smooth" });
      }
    },
    [prefersReduced],
  );

  const handleAdd = () => {
    if (bagPop) return;
    const el = garmentEls.current.get(stop.key);
    const from = el
      ? centerOf(el.getBoundingClientRect())
      : { x: window.innerWidth / 2, y: window.innerHeight * 0.4 };
    const color = stop.colors[colorIdx] ?? stop.colors[0];
    addToCart(stop.product, size, color.name, 1);
    setBagPop({
      key: Date.now(),
      from,
      img:
        stop.kind === "garment" && stop.garment
          ? railGarmentSrc(stop.garment, colorIdx)
          : (stop.image ?? stop.product.image),
    });
  };

  /* Reduced-motion fallback: active stop from native scroll position. */
  const onScrollFallback = () => {
    if (!prefersReduced) return;
    const wrap = scrollWrapRef.current;
    if (!wrap) return;
    const center = wrap.scrollLeft + wrap.clientWidth / 2;
    let best = 0;
    let bestDist = Infinity;
    centersRef.current.forEach((c, i) => {
      const d = Math.abs(c - center);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    });
    if (best !== activeRef.current) setActive(best);
  };

  useEffect(() => {
    if (prefersReduced) measure();
  }, [prefersReduced, measure, heroCategoryId]);

  const hangerWidth = (s: HeroStop) =>
    s.kind === "garment" && s.garment
      ? `${(HANGER_W[s.garment] ?? 1) * 100}%`
      : "104%";

  return (
    <section
      ref={sectionRef}
      aria-label={"RUPVELLE hanging rail — " + stop.name}
      className="relative h-svh overflow-hidden bg-[#0B2E21] text-[#F7F3EA] [--stopw:min(86vw,560px)] sm:[--stopw:min(56vw,640px)]"
    >
      {/* intro zoom wrapper (camera pulls back from the curtain) */}
      <motion.div
        className="absolute inset-0"
        style={{ visibility: introZoom ? "hidden" : "visible" }}
        initial={false}
        animate={{ scale: introZoom ? 1.45 : 1 }}
        transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* botanical backdrop */}
        <div className="absolute inset-0" aria-hidden="true">
          <Image
            src="/images/green-boutique-bg.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B2E21]/70 via-[#0B2E21]/25 to-[#0B2E21]/85" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_40%,rgba(4,24,17,0.45)_100%)]" />
        </div>

        <div ref={pinRef} className="absolute inset-0">
          {/* giant word behind the featured garment */}
          <div
            className="pointer-events-none absolute inset-x-0 top-[27%] z-[1] overflow-hidden text-center"
            aria-hidden="true"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={stop.word + "-" + heroCategoryId}
                initial={{ opacity: 0, x: 60 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -60 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="block whitespace-nowrap font-sans text-[24vw] font-extrabold uppercase leading-none tracking-[-0.02em] text-[#A8DFBE]/30 md:text-[19vw] lg:text-[13.5rem]"
              >
                {stop.word}
              </motion.span>
            </AnimatePresence>
          </div>

          {/* brass rail */}
          <div
            aria-hidden="true"
            className="absolute left-0 right-0 top-[16svh] z-[2] h-[3px] bg-gradient-to-r from-[#8A6D3B] via-[#D9BE7A] to-[#8A6D3B] shadow-[0_2px_12px_rgba(0,0,0,0.5)] sm:top-[17svh]"
          />

          {/* the long rail track with hanging garments */}
          <div
            ref={scrollWrapRef}
            onScroll={onScrollFallback}
            className={
              "absolute inset-0 z-[3] " +
              (prefersReduced
                ? "overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                : "overflow-hidden")
            }
          >
            <div
              ref={trackRef}
              className="relative flex h-full w-max pt-[16svh] sm:pt-[17svh]"
              style={{
                paddingLeft: "max(0px, calc((100vw - var(--stopw)) / 2))",
                paddingRight: "max(0px, calc((100vw - var(--stopw)) / 2))",
              }}
            >
              {stops.map((s, i) => (
                <div
                  key={s.key}
                  data-stop
                  className="relative flex h-full shrink-0 justify-center"
                  style={{ width: "var(--stopw)" }}
                >
                  <motion.div
                    animate={prefersReduced ? undefined : { rotate: [1.15, -1.15] }}
                    transition={{
                      duration: 3.6,
                      repeat: Infinity,
                      repeatType: "mirror",
                      ease: "easeInOut",
                      delay: i * 0.4,
                    }}
                    style={{ transformOrigin: "50% 0%" }}
                    className="mt-[clamp(30px,5svh,58px)]"
                  >
                    <div
                      ref={(el) => {
                        if (el) garmentEls.current.set(s.key, el);
                        else garmentEls.current.delete(s.key);
                      }}
                      className={
                        "relative h-[44svh] max-h-[560px] sm:h-[56svh] " +
                        (s.kind === "poster" ? "aspect-[3/4]" : "")
                      }
                      style={
                        s.kind === "garment" && s.garment
                          ? { aspectRatio: String(GARMENT_ASPECT[s.garment] ?? 0.6) }
                          : undefined
                      }
                    >
                      <HangerSvg
                        className="absolute bottom-full left-1/2 z-0 mb-[-12px] max-w-none -translate-x-1/2"
                        style={{ width: hangerWidth(s) }}
                      />
                      {s.kind === "garment" && s.garment ? (
                        s.colors.map((_, ci) => (
                          <motion.div
                            key={ci}
                            className="absolute inset-0 z-[1]"
                            initial={false}
                            animate={{
                              opacity:
                                ci === (colorByStop[s.key] ?? 0) ? 1 : 0,
                            }}
                            transition={{ duration: 0.45, ease: "easeOut" }}
                          >
                            <Image
                              src={railGarmentSrc(s.garment!, ci)}
                              alt={ci === 0 ? s.alt : ""}
                              fill
                              sizes="(max-width: 640px) 70vw, 420px"
                              className="object-contain object-top drop-shadow-[0_24px_36px_rgba(0,0,0,0.4)]"
                            />
                          </motion.div>
                        ))
                      ) : (
                        <div className="absolute inset-0 z-[1] overflow-hidden rounded-[4px] shadow-2xl shadow-black/60 ring-1 ring-white/20">
                          <Image
                            src={s.image ?? s.product.image}
                            alt={s.alt}
                            fill
                            sizes="(max-width: 640px) 70vw, 420px"
                            className="object-cover object-center"
                          />
                        </div>
                      )}
                    </div>
                  </motion.div>
                </div>
              ))}
            </div>
          </div>

          {/* prev / next */}
          <button
            type="button"
            onClick={() => goTo(active - 1)}
            disabled={active === 0}
            aria-label="Previous item"
            className="absolute left-4 top-[60%] z-20 hidden h-11 w-11 items-center justify-center rounded-full border border-[#F7F3EA]/35 bg-[#0B2E21]/40 text-[#F7F3EA] backdrop-blur transition hover:bg-white/10 disabled:opacity-25 md:flex lg:left-8"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => goTo(active + 1)}
            disabled={active === stops.length - 1}
            aria-label="Next item"
            className="absolute right-4 top-[60%] z-20 hidden h-11 w-11 items-center justify-center rounded-full border border-[#F7F3EA]/35 bg-[#0B2E21]/40 text-[#F7F3EA] backdrop-blur transition hover:bg-white/10 disabled:opacity-25 md:flex lg:right-8"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* colour swatches — vertical, right edge (video) */}
          <div
            className="absolute right-4 top-[33%] z-20 flex flex-col gap-3 sm:right-10"
            role="radiogroup"
            aria-label={"Colour — " + (stop.colors[colorIdx]?.name ?? "")}
          >
            {stop.colors.map((c, ci) => (
              <button
                key={c.name}
                type="button"
                role="radio"
                aria-checked={ci === colorIdx}
                aria-label={c.name}
                onClick={() =>
                  setColorByStop((prev) => ({ ...prev, [stop.key]: ci }))
                }
                className={
                  "h-10 w-10 rounded-full border border-black/25 shadow-md transition sm:h-11 sm:w-11 " +
                  (ci === colorIdx
                    ? "scale-110 ring-2 ring-[#F7F3EA] ring-offset-2 ring-offset-[#0B2E21]"
                    : "hover:scale-105")
                }
                style={{ backgroundColor: c.hex }}
              />
            ))}
          </div>

          {/* product info — bottom left (video) */}
          <div className="absolute bottom-[7.25rem] left-5 z-20 sm:bottom-40 sm:left-10">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={stop.key}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: "easeOut" }}
                className="w-[min(340px,72vw)] [text-shadow:0_2px_14px_rgba(0,0,0,0.6)]"
              >
                {stop.categoryLabel ? (
                  <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#C6A15B]">
                    {stop.categoryLabel}
                  </p>
                ) : null}
                <div className="flex items-baseline justify-between gap-4">
                  <h2 className="font-sans text-[22px] font-bold leading-tight sm:text-[27px]">
                    {stop.name}
                  </h2>
                  <p className="shrink-0 font-sans text-lg font-extrabold sm:text-xl">
                    {formatBdt(stop.price)}
                  </p>
                </div>
                <p className="mt-1 text-[13px] leading-snug text-[#F7F3EA]/65">
                  {stop.descriptor}
                </p>
                <p className="mt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#C6A15B]">
                  Demo preview
                </p>
                <div className="mt-3.5 flex flex-wrap gap-2" role="radiogroup" aria-label="Size">
                  {stop.sizes.map((s) => (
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

          {/* add to bag — wide maroon pill along the bottom (video) */}
          <button
            type="button"
            onClick={handleAdd}
            className={
              "absolute bottom-5 left-5 right-5 z-20 rounded-full bg-[#7A1E2B] py-4 text-[15px] font-semibold text-[#F7F3EA] shadow-xl shadow-black/40 transition hover:bg-[#93253A] active:scale-[0.99] sm:left-10 sm:right-10 " +
              (bagPop ? "pointer-events-none opacity-70" : "")
            }
          >
            Add to bag
          </button>
        </div>

        {/* top bar: owner logo left, links + bag right (video) */}
        <div className="absolute inset-x-0 top-0 z-30 flex items-start justify-between px-5 pt-3 sm:px-8 sm:pt-4">
          <button
            type="button"
            onClick={() => openInHero("signature")}
            aria-label="RUPVELLE — back to the signature rail"
            className="block cursor-pointer"
          >
            <Image
              src="/images/logo-lockup.png"
              alt="RUPVELLE — Wear Your Grace"
              width={1100}
              height={924}
              priority
              className="h-[52px] w-auto sm:h-[62px]"
            />
          </button>
          <div className="flex items-center gap-1.5 pt-2 sm:gap-3">
            <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
              <button
                type="button"
                onClick={() => openInHero("signature")}
                className="cursor-pointer text-[11px] font-bold uppercase tracking-[0.22em] text-[#F7F3EA]/80 transition hover:text-white"
              >
                New
              </button>
              <a
                href="#collection"
                className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#F7F3EA]/80 transition hover:text-white"
              >
                Collection
              </a>
            </nav>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={"Shopping bag, " + cartCount + " items"}
              className="relative rounded-full p-2.5 text-[#F7F3EA]/90 transition hover:bg-white/10 hover:text-white"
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
      </motion.div>

      {/* bag pop-over on add */}
      <AnimatePresence>
        {bagPop && (
          <BagPop
            key={bagPop.key}
            from={bagPop.from}
            imageSrc={bagPop.img}
            onDone={() => setBagPop(null)}
          />
        )}
      </AnimatePresence>
    </section>
  );
}
