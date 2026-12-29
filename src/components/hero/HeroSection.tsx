"use client";

/**
 * RUPVELLE 3D Hero — "One Grace. Five Moods."
 *
 * One tap (or auto-cycle) switches the WHOLE look: a different CC0
 * fashion model, a new pastel backdrop colour, fresh polaroid cards
 * and a new set name/price — like the reference the owner shared.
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
  Smartphone,
} from "lucide-react";
import { HeroFallbackImage } from "./HeroFallbackImage";
import { HERO_SETS } from "./hero-sets";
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
    body: "নিচের Mood পিলগুলোতে ক্লিক করলেই পোশাক, ব্যাকগ্রাউন্ডের রঙ, পোলারয়েড কার্ড আর Set-এর নাম একসাথে বদলে যায়। Auto-cycle ও চলছে — আপনি ক্লিক করলে ১২ সেকেন্ড বিরতি নেয়।",
  },
  {
    icon: Move3d,
    title: "Scroll Cinematic Dolly",
    body: "Desktop-এ স্ক্রল করলে Hero Pin হয়ে ক্যামেরা ধীরে Model-এর দিকে এগিয়ে যায় (GSAP ScrollTrigger)। Model ধীরে Turntable-এর মতো ঘোরে, Mouse/Touch-এ Camera Perspective বদলায়।",
  },
  {
    icon: Gauge,
    title: "Performance",
    body: "৫টি Model-ই Draco-compressed (প্রতিটি ~0.7–2.1 MB)। সক্রিয় Set-টিই প্রথমে লোড হয়, বাকিগুলো Idle-এ Preload। DPR সর্বোচ্চ 1.8, স্ক্রিনের বাইরে Rendering Pause, Poster ছবি তাৎক্ষণিক।",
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

const POLAROID_SLOTS = [
  "left-[3%] top-[36%] -rotate-6 hidden md:block",
  "right-[3%] top-[27%] rotate-3 hidden md:block",
  "right-[6%] bottom-[15%] -rotate-2 hidden lg:block",
] as const;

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

  const set = HERO_SETS[activeIndex] ?? HERO_SETS[0];

  const selectSet = useCallback((index: number) => {
    setActiveIndex(index);
    setPaused(true);
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setPaused(false), 12000);
  }, []);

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

            {/* spec card (top-right, desktop) */}
            <div className="absolute right-5 top-5 z-30 hidden w-44 rounded-2xl bg-white/75 p-3.5 text-[11px] leading-relaxed text-charcoal/75 shadow-sm backdrop-blur lg:block">
              <p className="font-display text-sm font-semibold text-maroon">{set.name}</p>
              <ul className="mt-1.5 space-y-1">
                {set.includes.map((line) => (
                  <li key={line}>· {line}</li>
                ))}
              </ul>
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

            {/* floating polaroid cards per set */}
            <AnimatePresence initial={false}>
              <motion.div
                key={set.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="pointer-events-none absolute inset-0 z-30"
                aria-hidden="true"
              >
                {set.polaroids.map((card, i) => (
                  <div key={card.caption} className={`absolute ${POLAROID_SLOTS[i] ?? ""}`}>
                    <motion.div
                      animate={prefersReduced ? { y: 0 } : { y: [0, -8, 0] }}
                      transition={{
                        duration: 4.5 + i * 0.7,
                        repeat: Infinity,
                        ease: "easeInOut",
                        delay: i * 0.4,
                      }}
                      className="w-28 rounded-md bg-white p-1.5 pb-2 shadow-xl shadow-maroon/20 xl:w-32"
                    >
                      <div className="relative aspect-square overflow-hidden rounded-sm">
                        <Image
                          src={card.src}
                          alt=""
                          fill
                          sizes="140px"
                          className="object-cover"
                        />
                      </div>
                      <p className="font-display mt-1 text-center text-[11px] italic text-charcoal/70">
                        {card.caption}
                      </p>
                    </motion.div>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>

            {/* set info — bottom left */}
            <div className="hero-reveal absolute bottom-5 left-5 z-30 sm:left-7 sm:bottom-7">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={set.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35 }}
                >
                  <p className="font-display text-xl italic text-maroon sm:text-2xl">
                    {set.name}
                  </p>
                  <p className="mt-0.5 text-xs font-semibold uppercase tracking-[0.18em] text-charcoal/60">
                    {set.priceLabel} · Demo
                  </p>
                  <a
                    href="#featured-products"
                    className="mt-3 inline-flex items-center gap-2 rounded-full bg-charcoal px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.16em] text-ivory transition hover:bg-maroon"
                  >
                    Shop the Set <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* mood selector */}
          <div className="hero-reveal mt-7 flex flex-col items-center gap-3">
            <div className="flex flex-wrap items-center justify-center gap-2" role="group" aria-label="Choose a mood set">
              {HERO_SETS.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => selectSet(i)}
                  aria-pressed={activeIndex === i}
                  aria-label={"Show " + s.name}
                  className={
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] shadow-sm transition " +
                    (activeIndex === i
                      ? "border-maroon bg-maroon text-ivory"
                      : "border-beige bg-white/80 text-charcoal/75 backdrop-blur hover:border-gold")
                  }
                >
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full border border-black/10"
                    style={{ backgroundColor: s.dot }}
                  />
                  {s.name.replace("The ", "")}
                </button>
              ))}
            </div>
            <p className="inline-flex items-center gap-2 text-center text-[11px] font-bold uppercase tracking-[0.2em] text-charcoal/50">
              <MousePointer2 className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              Move / Drag · Scroll = Dolly · Tap a Mood to change the outfit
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
            পোশাক, ব্যাকগ্রাউন্ডের রঙ আর পোলারয়েড কার্ড সব একসাথে বদলায়।
            প্রতিটি Set-ই আসল Real-time 3D Model; কোনো ছবি-কৌশল নয়।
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
