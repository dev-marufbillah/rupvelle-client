"use client";

/**
 * Supporting sections below the rail hero + shop: editorial
 * parallax banner, demo-offer countdown, brand promises and the
 * newsletter signup — all in the deep-green boutique palette.
 */

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useScroll, useTransform } from "framer-motion";
import { Check, RefreshCcw, Sparkles, Truck } from "lucide-react";

/* ---------------- Editorial parallax banner ---------------- */

export function EditorialBanner() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <section ref={ref} className="relative overflow-hidden" aria-label="Editorial">
      <div className="relative h-[62svh] min-h-[430px]">
        <motion.div style={{ y }} className="absolute inset-0 -top-[10%] h-[120%]">
          <Image
            src="/images/hero-fallback.jpg"
            alt="Model wearing a deep maroon embroidered three-piece outfit with gold detailing"
            fill
            sizes="100vw"
            className="object-cover object-center"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#06231A]/85 via-[#06231A]/35 to-transparent" />
        <div className="relative flex h-full max-w-7xl flex-col justify-center px-6 lg:px-12">
          <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em] text-gold">
            <span aria-hidden="true" className="h-px w-10 bg-gold" />
            Editorial · Demo
          </p>
          <h2 className="font-display mt-4 max-w-xl text-4xl font-medium leading-tight text-[#F7F3EA] md:text-6xl">
            Evening pieces, worn with grace
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-[#F7F3EA]/75">
            Hand-finished sets for Eid evenings and celebration nights.
            The full editorial catalog arrives with the live server —
            this preview shows the boutique mood.
          </p>
          <div className="mt-8">
            <a
              href="#collections"
              className="inline-flex rounded-full bg-[#C6A15B] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#0B2E21] transition hover:bg-[#F7F3EA]"
            >
              Shop the preview
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Promo countdown ---------------- */

function nextSundayEnd(): number {
  const now = new Date();
  const d = new Date(now);
  d.setHours(23, 59, 59, 999);
  const add = (7 - d.getDay()) % 7;
  d.setDate(d.getDate() + add);
  if (d.getTime() <= now.getTime()) d.setDate(d.getDate() + 7);
  return d.getTime();
}

export function PromoBanner() {
  const [target] = useState(nextSundayEnd);
  const [left, setLeft] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setLeft(Math.max(0, target - Date.now()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target]);

  const units = [
    { v: left === null ? "--" : String(Math.floor(left / 86400000)).padStart(2, "0"), l: "Days" },
    { v: left === null ? "--" : String(Math.floor(left / 3600000) % 24).padStart(2, "0"), l: "Hours" },
    { v: left === null ? "--" : String(Math.floor(left / 60000) % 60).padStart(2, "0"), l: "Mins" },
    { v: left === null ? "--" : String(Math.floor(left / 1000) % 60).padStart(2, "0"), l: "Secs" },
  ];

  return (
    <section id="promo" className="px-6 py-20 lg:px-12" aria-label="Demo offer">
      <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-br from-[#7A1E2B] via-[#641626] to-[#55142A] px-6 py-14 text-center shadow-2xl lg:px-12">
        <p className="text-xs font-bold uppercase tracking-[0.35em] text-[#E8C9A8]">
          Limited Demo Offer
        </p>
        <h2 className="font-display mx-auto mt-4 max-w-2xl text-4xl font-medium leading-tight text-[#F7F3EA] md:text-5xl">
          Up to 30% off the preview rail
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#F7F3EA]/70">
          A little preview of launch pricing — real offers arrive with
          the live catalog. Ends Sunday night.
        </p>
        <div className="mt-8 flex justify-center gap-3" role="timer" aria-label="Offer countdown">
          {units.map((u) => (
            <div
              key={u.l}
              className="w-[70px] rounded-2xl bg-white/10 py-4 ring-1 ring-white/20 backdrop-blur sm:w-20"
            >
              <p className="font-sans text-2xl font-extrabold text-white sm:text-3xl">{u.v}</p>
              <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.22em] text-white/60">
                {u.l}
              </p>
            </div>
          ))}
        </div>
        <a
          href="#collections"
          className="mt-9 inline-flex rounded-full bg-[#F7F3EA] px-8 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#55142A] transition hover:bg-[#C6A15B] hover:text-[#0B2E21]"
        >
          Browse the rail
        </a>
        <p className="mt-5 text-[11px] text-[#F7F3EA]/50">
          Demo pricing preview — no real orders yet (Phase E).
        </p>
      </div>
    </section>
  );
}

/* ---------------- Brand promises ---------------- */

const PROMISES = [
  {
    icon: Truck,
    title: "Cash on Delivery",
    body: "সারাদেশে ক্যাশ অন ডেলিভারি — পণ্য হাতে পেয়ে মূল্য পরিশোধ করুন। (Demo)",
  },
  {
    icon: RefreshCcw,
    title: "Easy Exchange",
    body: "Size না মিললে সহজ exchange সুবিধা — live catalog চালু হলে সক্রিয় হবে। (Demo)",
  },
  {
    icon: Sparkles,
    title: "Premium Fabrics",
    body: "Hand-finished satin, cotton-satin and silk-touch fabrics chosen piece by piece.",
  },
];

export function BrandStory() {
  return (
    <section
      id="brand-story"
      className="mx-auto max-w-7xl border-t border-white/10 px-6 py-20 text-[#F7F3EA] lg:px-12 lg:py-24"
      aria-label="Why Rupvelle"
    >
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em] text-gold">
          <span aria-hidden="true" className="h-px w-10 bg-gold" />
          Brand Story
        </p>
        <h2 className="font-display mt-4 text-4xl font-medium text-[#F7F3EA] md:text-5xl">
          Wear your grace
        </h2>
        <p className="mt-3 leading-relaxed text-[#F7F3EA]/65">
          RUPVELLE began with one maroon shopping bag and a simple promise —
          graceful pieces, honestly priced, delivered anywhere in Bangladesh.
        </p>
      </div>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {PROMISES.map((p) => (
          <article
            key={p.title}
            className="rounded-2xl border border-white/10 bg-white/[0.06] p-6"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#C6A15B]/15 text-[#C6A15B]">
              <p.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <h3 className="font-display mt-4 text-xl font-semibold text-[#F7F3EA]">
              {p.title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#F7F3EA]/65">{p.body}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

/* ---------------- Newsletter ---------------- */

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "error" | "done">("idle");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setState("error");
      return;
    }
    setState("done");
  };

  return (
    <section
      id="newsletter"
      className="border-t border-white/10 bg-[#06231A] px-6 py-20 text-[#F7F3EA] lg:px-12"
      aria-label="Newsletter signup"
    >
      <div className="mx-auto max-w-xl text-center">
        <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em] text-gold">
          <span aria-hidden="true" className="h-px w-10 bg-gold" />
          Newsletter
          <span aria-hidden="true" className="h-px w-10 bg-gold" />
        </p>
        <h2 className="font-display mt-4 text-4xl font-medium text-[#F7F3EA]">
          Join the Rupvelle list
        </h2>
        <p className="mt-3 leading-relaxed text-[#F7F3EA]/70">
          নতুন drop, editorial আর member offer — সবার আগে আপনার inbox-এ।
          (Demo — এখনো connect হয়নি)
        </p>
        {state === "done" ? (
          <p
            role="status"
            className="mx-auto mt-8 flex max-w-md items-center justify-center gap-2 rounded-full border border-[#C6A15B]/50 bg-white/5 px-5 py-3.5 text-sm font-semibold text-[#F7F3EA]"
          >
            <Check className="h-4 w-4 text-[#C6A15B]" aria-hidden="true" />
            ধন্যবাদ! You&apos;re on the list. (Demo)
          </p>
        ) : (
          <form onSubmit={submit} className="mt-8" noValidate>
            <div className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="newsletter-email" className="sr-only">
                Email address
              </label>
              <input
                id="newsletter-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setState("idle");
                }}
                placeholder="Your email address"
                className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-sm text-[#F7F3EA] outline-none transition placeholder:text-[#F7F3EA]/40 focus:border-[#C6A15B]"
              />
              <button
                type="submit"
                className="shrink-0 rounded-full bg-[#7A1E2B] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[#F7F3EA] transition hover:bg-[#93253A]"
              >
                Subscribe
              </button>
            </div>
            {state === "error" && (
              <p role="alert" className="mt-3 text-sm font-semibold text-[#FCA5A5]">
                সঠিক একটি email address দিন।
              </p>
            )}
          </form>
        )}
      </div>
    </section>
  );
}
