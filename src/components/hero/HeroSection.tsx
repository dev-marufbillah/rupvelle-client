"use client";

/**
 * RUPVELLE Phase 2 — 3D Hero prototype section.
 *
 * Desktop: real-time GLB model (lazy-loaded, code-split) inside an
 * editorial maroon arch. GSAP ScrollTrigger pins the hero on desktop
 * and drives the cinematic camera dolly; pointer parallax comes from
 * React Three Fiber's pointer state (mouse move + touch drag).
 *
 * Mobile / weak devices / reduced-motion / WebGL-failure:
 * premium static editorial image with a slow Ken Burns drift.
 * The decision is made client-side after mount (poster-first paint),
 * so first paint is never blocked by 3D assets.
 */

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowDown,
  Gauge,
  MousePointer2,
  Move3d,
  Scale,
  Shirt,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { HeroFallbackImage } from "./HeroFallbackImage";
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
    return Boolean(
      canvas.getContext("webgl2") ?? canvas.getContext("webgl"),
    );
  } catch {
    return false;
  }
}

const NOTE_CARDS = [
  {
    icon: MousePointer2,
    title: "Camera Interaction",
    body: "Mouse নাড়ালে অথবা Touch Drag করলে ক্যামেরার Perspective বদলায়। Model ধীরে ধীরে Turntable-এর মতো ঘোরে — পুরো ঘূর্ণন একবার হতে প্রায় ৫২ সেকেন্ড লাগে।",
  },
  {
    icon: Move3d,
    title: "Scroll Cinematic Dolly",
    body: "Desktop-এ স্ক্রল করলে Hero Pin হয়ে থাকে এবং GSAP ScrollTrigger দিয়ে ক্যামেরা ধীরে Model-এর দিকে এগিয়ে যায় (Dolly-in)। Mobile-এ Pin নেই — স্ক্রল মসৃণ থাকে।",
  },
  {
    icon: Gauge,
    title: "Performance",
    body: "Model মাত্র 19,096 Triangles ও 1.29 MB (GLB)। 3D Lazy-Load (Code Split), Device Pixel Ratio সর্বোচ্চ 1.8, Hero স্ক্রিনের বাইরে গেলে Rendering Pause। Poster ছবি আগেই দেখা যায়, তাই প্রথম দৃশ্যে দেরি হয় না।",
  },
  {
    icon: Smartphone,
    title: "Mobile ও Fallback",
    body: "দুর্বল ডিভাইস, WebGL নেই এমন ব্রাউজার, বা Reduced-Motion সেটিং থাকলে স্বয়ংক্রিয়ভাবে Premium Static Editorial ছবিতে চলে যায় — Shopping Experience কখনো আটকায় না।",
  },
  {
    icon: Shirt,
    title: "Garment সম্পর্কে সততা",
    body: "এই Prototype-এর Model-এর পোশাক এখনো সাধারণ Base-Mesh (Plain Top + Leggings) — এটি চূড়ান্ত Fashion Garment নয়। চূড়ান্ত Editorial পোশাকের জন্য Licensed অথবা Custom (Blender) Asset প্রয়োজন — আপনার Feedback-এর পর সিদ্ধান্ত হবে।",
  },
  {
    icon: Scale,
    title: "Model Source ও License",
    body: "CC0 1.0 (সম্পূর্ণ মুক্ত ব্যবহারযোগ্য) — mint.gg-এর Clothed Female Base Mesh। Attribution প্রয়োজন নেই, তবু স্বচ্ছতার জন্য docs/ASSETS.md-এ Source উল্লেখ করা আছে। কোনো Paid Asset কেনা হয়নি।",
  },
] as const;

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const progressRef = useRef<ScrollProgress>({ current: 0 });
  const [use3d, setUse3d] = useState(false);
  const [heroVisible, setHeroVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  /* Device capability decision (runs once, after first paint) */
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

  /* Pause rendering when the hero is scrolled out of view */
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
        {
          y: 0,
          autoAlpha: 1,
          duration: 1,
          stagger: 0.12,
          ease: "power3.out",
          delay: 0.15,
        },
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
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.9,
          stagger: 0.1,
          ease: "power3.out",
          delay: 0.1,
        },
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
        className="relative min-h-svh overflow-hidden bg-ivory text-charcoal"
      >
        {/* soft studio gradient + oversized editorial ghost type */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#E8DED0_0%,#F8F5EF_55%)]"
        />
        <span
          aria-hidden="true"
          className="font-display pointer-events-none absolute -right-6 top-24 select-none text-[22vw] font-semibold leading-none text-maroon/[0.045] lg:text-[15vw]"
        >
          RUPVELLE
        </span>

        {/* header */}
        <header className="absolute inset-x-0 top-0 z-30 flex items-center justify-between px-6 py-6 lg:px-12">
          <span className="font-display text-2xl font-semibold tracking-[0.35em] text-maroon">
            RUPVELLE
          </span>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-white/70 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.22em] text-maroon backdrop-blur">
            <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
            Phase 2 · 3D Hero Prototype
          </span>
        </header>

        <div className="relative z-10 mx-auto grid min-h-svh max-w-7xl items-center gap-10 px-6 pb-20 pt-32 lg:grid-cols-[1.05fr_1fr] lg:px-12 lg:pt-24">
          {/* copy */}
          <div className="hero-copy max-w-xl">
            <p className="hero-reveal inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em] text-gold">
              <span aria-hidden="true" className="h-px w-10 bg-gold" />
              New Season Editorial
            </p>
            <h1 className="font-display mt-6 text-6xl font-medium leading-[1.02] text-maroon md:text-7xl lg:text-8xl">
              <span className="hero-reveal block">Wear Your</span>
              <span className="hero-reveal block italic text-gold">Grace</span>
            </h1>
            <p className="hero-reveal mt-7 text-base leading-relaxed text-charcoal/70 md:text-lg">
              RUPVELLE-এর প্রথম Real-time 3D Fashion Experience —{" "}
              <strong className="font-semibold text-charcoal">
                Mouse নাড়ান, Touch Drag করুন, Scroll করুন
              </strong>
              ; ক্যামেরা ও Model আপনার সাথে সাথে সাড়া দেবে। এটি একটি
              Prototype — চূড়ান্ত Homepage এর পরের ধাপে আসবে।
            </p>

            <div className="hero-reveal mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#prototype-notes"
                className="inline-flex items-center gap-2 rounded-full bg-maroon px-7 py-3.5 text-sm font-bold uppercase tracking-[0.18em] text-ivory shadow-lg shadow-maroon/25 transition hover:bg-gold hover:text-maroon focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-maroon"
              >
                Prototype Notes
                <ArrowDown className="h-4 w-4" aria-hidden="true" />
              </a>
              <span className="text-xs font-semibold uppercase tracking-[0.2em] text-charcoal/55">
                19,096 Triangles · 1.29 MB GLB · CC0
              </span>
            </div>
          </div>

          {/* visual: arch-framed 3D canvas (or static fallback) */}
          <div className="hero-reveal relative h-[54svh] min-h-[380px] lg:h-[76svh]">
            <div
              aria-hidden="true"
              className="absolute inset-x-5 bottom-6 top-2 rounded-t-[999px] bg-gradient-to-b from-maroon to-[#5d1d38] shadow-2xl shadow-maroon/30 sm:inset-x-12"
            />
            <div className="absolute inset-x-5 bottom-6 top-2 overflow-hidden rounded-t-[999px] border border-gold/40 shadow-2xl shadow-maroon/25 sm:inset-x-12">
              {use3d ? (
                <HeroCanvas
                  scrollProgress={progressRef.current}
                  reducedMotion={reducedMotion}
                  active={heroVisible}
                />
              ) : (
                <HeroFallbackImage priority />
              )}
            </div>

            <p className="absolute bottom-0 left-1/2 z-20 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-beige bg-white/80 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-maroon shadow-sm backdrop-blur">
              <MousePointer2 className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              <span className="hidden sm:inline">Move Mouse / Drag · Scroll = Dolly</span>
              <span className="sm:hidden">Drag · Scroll</span>
            </p>
          </div>
        </div>
      </section>

      {/* prototype notes */}
      <section
        id="prototype-notes"
        className="border-t border-beige bg-white px-6 py-20 lg:px-12 lg:py-24"
      >
        <div className="mx-auto max-w-6xl">
          <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em] text-gold">
            <span aria-hidden="true" className="h-px w-10 bg-gold" />
            Phase 2 Prototype
          </p>
          <h2 className="font-display mt-4 text-4xl font-medium text-maroon md:text-5xl">
            যা যা পরীক্ষা করছেন
          </h2>
          <p className="mt-4 max-w-3xl leading-relaxed text-charcoal/70">
            এই পেজের উদ্দেশ্য একটাই — সম্পূর্ণ Homepage বানানোর আগে 3D
            অভিজ্ঞতার মান যাচাই করা। নিচের প্রতিটি বিষয় এই Prototype-এ
            সত্যিকারের কাজ করছে; ভালো না লাগলে এখানেই বদলানো হবে।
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
                <card.icon
                  className="h-6 w-6 text-gold"
                  aria-hidden="true"
                />
                <h3 className="font-display mt-4 text-2xl font-semibold text-maroon">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-charcoal/70">
                  {card.body}
                </p>
              </motion.article>
            ))}
          </div>

          <p className="mt-10 rounded-2xl border border-gold/50 bg-beige/50 px-6 py-5 text-sm leading-relaxed text-charcoal/80">
            <strong className="font-semibold text-maroon">
              পরবর্তী সিদ্ধান্ত (আপনার Feedback-এর পর):
            </strong>{" "}
            চূড়ান্ত গারমেন্টের দিক (এই Prototype-এর Fallback ছবির মতো
            Maroon Three-Piece Editorial লুক) ও Asset পথ — (ক) Licensed
            Premium Model কেনা, (খ) Blender-এ Custom তৈরি, অথবা (গ)
            বর্তমান CC0 Model-কেই উন্নত করে এগোনো। কোনো Paid Asset
            কেনার আগে অবশ্যই আপনার অনুমতি নেওয়া হবে।
          </p>
        </div>
      </section>

      <footer className="border-t border-beige bg-ivory py-8 text-center">
        <p className="font-display text-lg font-semibold tracking-[0.35em] text-maroon">
          RUPVELLE
        </p>
        <p className="mt-1 text-[11px] uppercase tracking-[0.3em] text-charcoal/50">
          Wear Your Grace · Phase 2 Prototype
        </p>
      </footer>
    </>
  );
}
