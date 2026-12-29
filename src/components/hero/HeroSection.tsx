"use client";

/**
 * RUPVELLE 3D Hero — "One Grace. Five Moods."
 *
 * One tap (or auto-cycle) switches the WHOLE look: a different CC0
 * fashion model, a new pastel backdrop colour, a fresh "Now Wearing"
 * price card and a new set name/price — selected from small cards
 * orbiting the model, connected by fine lines (the interaction the
 * project owner's reference demonstrates; all copy/assets are
 * Rupvelle's own). "Add to Bag" adds the current set to the real
 * (demo) cart and opens the cart drawer; "Next" advances the set.
 *
 * Desktop: real-time WebGL (lazy chunk), pointer parallax, GSAP
 * pinned scroll dolly. Mobile / weak devices / reduced-motion /
 * WebGL failure: per-set static editorial poster with a slow drift.
 * Decision is made after first paint so LCP is never blocked by 3D.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  ArrowRight,
  Gauge,
  MousePointer2,
  Move3d,
  Scale,
  Shirt,
  ShoppingBag,
  Smartphone,
} from "lucide-react";
import { HeroFallbackImage } from "./HeroFallbackImage";
import { HERO_SETS, heroSetDemoProduct, heroSetShortLabel } from "./hero-sets";
import { formatBdt } from "@/data/demo-products";
import { useShop } from "@/store/shop-context";
import type { ScrollProgress } from "./HeroCanvas";

const HeroCanvas = dynamic(() => import("./HeroCanvas"), {
  ssr: false,
  loading: () => <HeroFallbackImage />,
});

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

const NOTE_CARDS = [
  {
    icon: MousePointer2,
    title: "One Tap — Whole Outfit Changes",
    body: "Model-এর চারপাশে ভাসমান Set কার্ডগুলোতে ক্লিক করলেই পোশাক, ব্যাকগ্রাউন্ডের রঙ, Now Wearing-এর দাম আর Set-এর নাম একসাথে বদলে যায়। Auto-cycle ও চলছে — আপনি ক্লিক করলে ১২ সেকেন্ড বিরতি নেয়।",
  },
  {
    icon: Move3d,
    title: "Scroll Cinematic Dolly",
    body: "Desktop-এ স্ক্রল করলে Hero Pin হয়ে ক্যামেরা ধীরে Model-এর দিকে এগিয়ে যায় (GSAP ScrollTrigger)। Model ধীরে Turntable-এর মতো ঘোরে, Mouse/Touch-এ Camera Perspective বদলায়।",
  },
  {
    icon: Gauge,
    title: "Performance",
    body: "৫টি Model-ই Draco-compressed (প্রতিটি ~0.8–2.2 MB)। সক্রিয় Set-টিই প্রথমে লোড হয়, বাকিগুলো Idle-এ Preload। DPR সর্বোচ্চ 1.8, স্ক্রিনের বাইরে Rendering Pause, Poster ছবি তাৎক্ষণিক।",
  },
  {
    icon: Smartphone,
    title: "Mobile ও Fallback",
    body: "সক্ষম ফোনে পূর্ণ 3D; দুর্বল ডিভাইস, WebGL নেই এমন ব্রাউজার বা Reduced-Motion-এ প্রতি Set-এর নিজস্ব Editorial Poster — পোশাক বদলানো সেখানেও কাজ করে।",
  },
  {
    icon: Shirt,
    title: "Garment ও Fabric Motion",
    body: "প্রতিটি Set-এ আলাদা CC0 Fashion Model (Sky / Terracotta / Crimson / Cocktail / Summer)। গাউনের নিচে সূক্ষ্ম Procedural Sway আছে — True Cloth Simulation নয়, কোড ও UI-তে সেভাবেই লেবেল করা।",
  },
  {
    icon: Scale,
    title: "Source ও License",
    body: "সব Model mint.gg থেকে CC0 1.0, HDRI PolyHaven থেকে CC0 — সম্পূর্ণ মুক্ত বাণিজ্যিক ব্যবহারযোগ্য, কোনো Paid Asset কেনা হয়নি। বিস্তারিত: docs/ASSETS.md।",
  },
] as const;

/**
 * Orbiting selector-card anchor points (percent of panel), ordered to
 * match HERO_SETS: sky, terracotta, crimson, cocktail, summer.
 * Cards sit around the model like the reference constellation.
 */
const ORBIT_SLOTS: { x: number; y: number }[] = [
  { x: 29, y: 41 },
  { x: 22, y: 62 },
  { x: 58, y: 76 },
  { x: 68, y: 68 },
  { x: 71, y: 40 },
];
const ORBIT_CENTER = { x: 50, y: 56 };

/**
 * Compact (phone) anchors: cards hug the sides so none cover the
 * bottom-left set info (index/name/price/buttons stack).
 */
const ORBIT_SLOTS_MOBILE: { x: number; y: number }[] = [
  { x: 27, y: 35 },
  { x: 20, y: 54 },
  { x: 78, y: 75 },
  { x: 74, y: 57 },
  { x: 73, y: 36 },
];

function orbitPath(slot: { x: number; y: number }): string {
  const cx = (slot.x + ORBIT_CENTER.x) / 2;
  const cy = (slot.y + ORBIT_CENTER.y) / 2 - 5;
  return `M ${slot.x} ${slot.y} Q ${cx} ${cy} ${ORBIT_CENTER.x} ${ORBIT_CENTER.y}`;
}

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef<ScrollProgress>({ current: 0 });
  const resumeTimer = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [use3d, setUse3d] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const prefersReduced = useReducedMotion();
  const { addToCart, setCartOpen } = useShop();
  const [compactOrbit, setCompactOrbit] = useState(false);

  const set = HERO_SETS[activeIndex] ?? HERO_SETS[0];

  const selectSet = useCallback((index: number) => {
    setActiveIndex(index);
    setPaused(true);
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setPaused(false), 12000);
  }, []);

  const goNext = useCallback(() => {
    selectSet((activeIndex + 1) % HERO_SETS.length);
  }, [activeIndex, selectSet]);

  const handleAddToBag = useCallback(() => {
    addToCart(heroSetDemoProduct(set), "M", set.colorName, 1);
    setCartOpen(true);
  }, [addToCart, setCartOpen, set]);

  /* Compact orbit layout on phones */
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const update = () => setCompactOrbit(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const orbitSlots = compactOrbit ? ORBIT_SLOTS_MOBILE : ORBIT_SLOTS;

  /* Device capability decision (after first paint) */
  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(motionQuery.matches);
    if (motionQuery.matches) return;
    const smallScreen = window.innerWidth < 640;
    const weakCpu = (navigator.hardwareConcurrency ?? 4) <= 2;
    if (smallScreen && weakCpu) return;
    if (!hasWebGL()) return;
    setUse3d(true);
  }, []);

  /* Auto-cycle sets every 6s unless paused / hidden / reduced motion */
  useEffect(() => {
    if (paused || reducedMotion || prefersReduced) return undefined;
    const id = window.setInterval(() => {
      if (document.hidden) return;
      setActiveIndex((i) => (i + 1) % HERO_SETS.length);
    }, 6000);
    return () => window.clearInterval(id);
  }, [paused, reducedMotion, prefersReduced]);

  /* Pause rendering when hero is off-screen */
  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(
      (entries) => setHeroVisible(entries[0]?.isIntersecting ?? true),
      { threshold: 0.04 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  /* GSAP entrance + desktop pinned scroll dolly */
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const el = sectionRef.current;
      if (!el) return undefined;
      const reveal = gsap.fromTo(
        el.querySelectorAll(".hero-reveal"),
        { y: 44, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 1, stagger: 0.12, ease: "power3.out", delay: 0.15 },
      );
      const scrollTween = gsap.to(el.querySelector(".hero-copy"), {
        y: -56,
        autoAlpha: 0.15,
        ease: "none",
        scrollTrigger: {
          trigger: el,
          start: "top top",
          end: "+=70%",
          scrub: true,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => {
            progressRef.current.current = self.progress;
          },
        },
      });
      return () => {
        reveal.kill();
        scrollTween.scrollTrigger?.kill();
        scrollTween.kill();
      };
    });
    mm.add("(max-width: 1023px)", () => {
      const el = sectionRef.current;
      if (!el) return undefined;
      const reveal = gsap.fromTo(
        el.querySelectorAll(".hero-reveal"),
        { y: 32, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.9, stagger: 0.1, ease: "power3.out", delay: 0.1 },
      );
      return () => {
        reveal.kill();
      };
    });
    return () => mm.revert();
  }, []);

  return (
    <>
      <section
        ref={sectionRef}
        className="relative overflow-hidden bg-ivory text-charcoal"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,#E8DED0_0%,#F8F5EF_60%)]"
        />

        <div className="relative z-10 mx-auto max-w-7xl px-6 pb-16 pt-10 lg:px-12 lg:pt-14">
          {/* -------- Stage (reference-style full-bleed set panel) -------- */}
          <div className="hero-reveal relative mx-auto h-[80svh] max-h-[780px] min-h-[560px] w-full max-w-6xl overflow-hidden rounded-[2.5rem] border border-gold/30 shadow-2xl shadow-maroon/15">
            {/* backdrop colour cross-fade per set */}
            <AnimatePresence initial={false}>
              <motion.div
                key={set.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.9, ease: "easeInOut" }}
                className="absolute inset-0"
                style={{
                  backgroundImage: `linear-gradient(165deg, ${set.bgFrom} 0%, ${set.bgTo} 100%)`,
                }}
                aria-hidden="true"
              />
            </AnimatePresence>

            {/* headline */}
            <div className="hero-copy pointer-events-none absolute inset-x-0 top-0 z-20 px-6 pt-8 text-center">
              <p className="hero-reveal text-[11px] font-bold uppercase tracking-[0.4em] text-maroon/70">
                RUPVELLE · Wear Your Grace
              </p>
              <h1 className="font-display mt-3 text-5xl font-medium leading-[1.04] text-maroon md:text-7xl">
                <span className="hero-reveal block">One Grace.</span>
                <span className="hero-reveal block italic text-[#9a7b3f]">Five Moods.</span>
              </h1>
            </div>

            {/* "Now Wearing" card (top-right, desktop) */}
            <div className="absolute right-5 top-5 z-30 hidden w-52 rounded-2xl bg-white/80 p-4 shadow-md shadow-maroon/5 backdrop-blur lg:block">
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
            </div>

            {/* model / poster */}
            <div className="absolute inset-x-0 bottom-0 top-[17%] z-10">
              {use3d ? (
                <HeroCanvas
                  set={set}
                  scrollProgress={progressRef.current}
                  reducedMotion={reducedMotion}
                  active={heroVisible}
                />
              ) : (
                <AnimatePresence initial={false}>
                  <motion.div
                    key={set.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.7 }}
                    className="absolute inset-0"
                  >
                    <HeroFallbackImage src={set.posterSrc} alt={set.posterAlt} priority />
                  </motion.div>
                </AnimatePresence>
              )}
            </div>

            {/* orbiting set selector cards + connector lines */}
            <div className="hero-reveal pointer-events-none absolute inset-0 z-30">
              <svg
                aria-hidden="true"
                className="absolute inset-0 h-full w-full"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                {HERO_SETS.map((s, i) => (
                  <path
                    key={s.id}
                    d={orbitPath(orbitSlots[i] ?? ORBIT_CENTER)}
                    fill="none"
                    strokeWidth={1.25}
                    vectorEffect="non-scaling-stroke"
                    className={
                      i === activeIndex
                        ? "stroke-maroon/40 transition-colors duration-500"
                        : "stroke-charcoal/20 transition-colors duration-500"
                    }
                  />
                ))}
              </svg>

              {HERO_SETS.map((s, i) => {
                const slot = orbitSlots[i] ?? ORBIT_CENTER;
                const isActive = i === activeIndex;
                return (
                  <div
                    key={s.id}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                    style={{ left: `${slot.x}%`, top: `${slot.y}%` }}
                  >
                    <motion.button
                      type="button"
                      onClick={() => selectSet(i)}
                      aria-pressed={isActive}
                      aria-label={"Show " + s.name}
                      animate={prefersReduced ? { y: 0 } : { y: [0, -7, 0] }}
                      transition={{
                        duration: 4.6 + i * 0.6,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: i * 0.35,
                      }}
                      className={
                        "group pointer-events-auto block w-[68px] overflow-hidden rounded-lg bg-white p-1 shadow-lg transition sm:w-20 " +
                        (isActive
                          ? "shadow-maroon/30 ring-2 ring-maroon"
                          : "shadow-maroon/15 ring-1 ring-black/5 hover:ring-2 hover:ring-gold")
                      }
                    >
                      <span className="relative block aspect-[4/3] overflow-hidden rounded-[4px] bg-beige/60">
                        <Image
                          src={s.posterSrc}
                          alt=""
                          fill
                          sizes="96px"
                          className="object-cover object-top transition duration-500 group-hover:scale-110"
                        />
                      </span>
                      <span className="flex items-center justify-center gap-1 px-0.5 pb-0.5 pt-1">
                        <span
                          aria-hidden="true"
                          className="h-1.5 w-1.5 shrink-0 rounded-full border border-black/10"
                          style={{ backgroundColor: s.dot }}
                        />
                        <span className="whitespace-nowrap text-[7px] font-bold uppercase tracking-[0.06em] text-charcoal/70 sm:text-[8px] sm:tracking-[0.08em]">
                          {heroSetShortLabel(s)}
                        </span>
                      </span>
                    </motion.button>
                  </div>
                );
              })}
            </div>

            {/* set info — bottom left */}
            <div className="hero-reveal absolute bottom-5 left-5 z-30 max-w-[280px] sm:left-7 sm:max-w-[260px] sm:bottom-7">
              <motion.div
                key={set.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
              >
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-charcoal/50">
                    {String(activeIndex + 1).padStart(2, "0")} / 05 · Signature Edit
                  </p>
                  <p className="font-display mt-1 text-xl italic text-maroon sm:text-2xl">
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
            </div>
          </div>

          {/* interaction hint + scroll cue */}
          <div className="hero-reveal mt-7 flex flex-col items-center gap-3">
            <p className="inline-flex items-center gap-2 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal/50">
              <MousePointer2 className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              Move / Drag · Scroll = Dolly · Tap a card to change the outfit
            </p>
            <a
              href="#prototype-notes"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-maroon underline-offset-4 hover:underline"
            >
              কীভাবে কাজ করে দেখুন <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* notes */}
      <section
        id="prototype-notes"
        className="border-t border-beige bg-white px-6 py-20 lg:px-12 lg:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em] text-gold">
            <span aria-hidden="true" className="h-px w-10 bg-gold" />
            One Grace. Five Moods.
          </p>
          <h2 className="font-display mt-4 text-4xl font-medium text-maroon md:text-5xl">
            এক Tap-এ পুরো লুক বদলে যায়
          </h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-charcoal/70">
            Platform যেমনই হোক একজন Model-এর পাঁচটি আলাদা Fashion Set —
            পোশাক, ব্যাকগ্রাউন্ডের রঙ আর দাম সব একসাথে বদলায়। প্রতিটি
            Set-ই আসল Real-time 3D Model; কোনো ছবি-কৌশল নয়।
          </p>

          <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {NOTE_CARDS.map((card, i) => (
              <motion.article
                key={card.title}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ duration: 0.55, delay: i * 0.06 }}
                className="rounded-2xl border border-beige bg-ivory p-6 shadow-sm"
              >
                <card.icon className="h-6 w-6 text-gold" aria-hidden="true" />
                <h3 className="font-display mt-4 text-2xl font-semibold text-maroon">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{card.body}</p>
              </motion.article>
            ))}
          </div>

          <p className="mt-10 rounded-2xl border border-gold/50 bg-beige/50 px-6 py-5 text-sm leading-relaxed text-charcoal/80">
            <strong className="font-semibold text-maroon">স্বচ্ছতা নোট:</strong>{" "}
            পাঁচটি Set-ই CC0 mint.gg Model (docs/ASSETS.md)। Fabric
            Movement Procedural Vertex Sway — True Cloth Simulation নয়।
            নিচের Shop পণ্যগুলো Demo; আসল Products, Checkout ও অর্ডার
            Backend API (MongoDB) চালু হলে সক্রিয় হবে।
          </p>
        </div>
      </section>

      <footer className="border-t border-beige bg-ivory py-8 text-center">
        <p className="font-display text-lg font-semibold tracking-[0.35em] text-maroon">
          RUPVELLE
        </p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.3em] text-charcoal/50">
          Wear Your Grace · One Grace. Five Moods.
        </p>
      </footer>
    </>
  );
}
