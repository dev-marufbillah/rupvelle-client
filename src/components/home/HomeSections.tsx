"use client";

/**
 * RUPVELLE homepage sections (Phase B) built on the DEMO catalog.
 * Real catalog data replaces DEMO_PRODUCTS when the server API (Phase E)
 * is live; every card is badged "Demo" until then.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  ArrowRight,
  Check,
  Clock3,
  Leaf,
  Mail,
  PackageCheck,
  Search,
  Sparkles,
  Truck,
} from "lucide-react";
import { DEMO_PRODUCTS } from "@/data/demo-products";
import type { DemoProduct } from "@/data/demo-products";
import { ProductCard, QuickViewModal } from "@/components/shop/ProductCard";
import { useShop } from "@/store/shop-context";
import RailCollection from "@/components/home/RailCollection";

/* ------------------------------------------------------------------ */

function SectionHeading({
  eyebrow,
  title,
  bn,
  onDark = false,
}: {
  eyebrow: string;
  title: string;
  bn?: string;
  onDark?: boolean;
}) {
  return (
    <div className="max-w-2xl">
      <p className="inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.35em] text-gold">
        <span aria-hidden="true" className="h-px w-10 bg-gold" />
        {eyebrow}
      </p>
      <h2
        className={
          "font-display mt-4 text-4xl font-medium md:text-5xl " +
          (onDark ? "text-[#F7F3EA]" : "text-maroon")
        }
      >
        {title}
      </h2>
      {bn ? (
        <p className={"mt-3 leading-relaxed " + (onDark ? "text-[#F7F3EA]/65" : "text-charcoal/65")}>
          {bn}
        </p>
      ) : null}
    </div>
  );
}

const fadeUp = {
  initial: { opacity: 0, y: 28 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
} as const;

/* ------------------------------------------------------------------ */

function Marquee() {
  const items = [
    "New Season Editorial",
    "সারাদেশে Cash on Delivery",
    "Premium Fabrics",
    "Wear Your Grace",
    "Limited Editorial Pieces",
  ];
  const row = [...items, ...items];
  return (
    <div className="overflow-hidden border-b border-black/20 bg-[#7A1E2B] py-3" aria-hidden="true">
      <div className="animate-marquee flex w-max whitespace-nowrap">
        {[0, 1].map((half) => (
          <span key={half} className="flex">
            {row.map((item, i) => (
              <span
                key={half + "-" + i}
                className="mx-6 inline-flex items-center gap-6 text-xs font-bold uppercase tracking-[0.3em] text-ivory/90"
              >
                {item}
                <Sparkles className="h-3.5 w-3.5 text-gold" aria-hidden="true" />
              </span>
            ))}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function Collections() {
  return (
    <section id="collections" className="mx-auto max-w-7xl px-6 py-20 text-[#F7F3EA] lg:px-12 lg:py-24">
      <SectionHeading
        onDark
        eyebrow="Collections"
        title="Curated for Her & Him"
        bn="Women's ও Men's — দুটি সম্পূর্ণ জগৎ, একই RUPVELLE সিগনেচার: সংযত, প্রিমিয়াম, সময়জয়ী।"
      />
      <div className="mt-12 grid gap-6 md:grid-cols-2">
        <motion.a
          id="womens-collection"
          href="#new-arrivals"
          {...fadeUp}
          transition={{ duration: 0.6 }}
          className="group relative block h-[420px] overflow-hidden rounded-[2rem] shadow-lg shadow-maroon/15 md:h-[520px]"
        >
          <Image
            src="/images/hero-fallback.jpg"
            alt="Women's collection — model in a deep maroon embroidered three-piece outfit"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-maroon/85 via-maroon/10 to-transparent" />
          <span className="absolute bottom-0 p-8">
            <span className="block text-xs font-bold uppercase tracking-[0.3em] text-gold">
              Women&apos;s Collection
            </span>
            <span className="font-display mt-2 block text-4xl font-medium text-ivory">
              Grace, Tailored
            </span>
            <span className="mt-3 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-ivory">
              Explore <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </span>
        </motion.a>

        <motion.a
          id="mens-collection"
          href="#new-arrivals"
          {...fadeUp}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="group relative block h-[420px] overflow-hidden rounded-[2rem] shadow-lg shadow-maroon/15 md:h-[520px]"
        >
          <Image
            src="/images/men-panjabi.jpg"
            alt="Men's collection — model in an ivory embroidered panjabi"
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
          <span className="absolute inset-0 bg-gradient-to-t from-maroon/85 via-maroon/10 to-transparent" />
          <span className="absolute bottom-0 p-8">
            <span className="block text-xs font-bold uppercase tracking-[0.3em] text-gold">
              Men&apos;s Collection
            </span>
            <span className="font-display mt-2 block text-4xl font-medium text-ivory">
              Quiet Authority
            </span>
            <span className="mt-3 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-ivory">
              Explore <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </span>
        </motion.a>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

type AudienceFilter = "all" | "women" | "men";
type SortKey = "featured" | "price-asc" | "price-desc" | "name";

function ShopSection({ onQuickView }: { onQuickView: (p: DemoProduct) => void }) {
  const [query, setQuery] = useState("");
  const [audience, setAudience] = useState<AudienceFilter>("all");
  const [sort, setSort] = useState<SortKey>("featured");

  const products = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = DEMO_PRODUCTS.filter((p) => {
      if (audience !== "all" && p.audience !== audience) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.nameBn.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
    switch (sort) {
      case "price-asc":
        return [...filtered].sort((a, b) => a.priceBdt - b.priceBdt);
      case "price-desc":
        return [...filtered].sort((a, b) => b.priceBdt - a.priceBdt);
      case "name":
        return [...filtered].sort((a, b) => a.name.localeCompare(b.name));
      default:
        return filtered;
    }
  }, [query, audience, sort]);

  const audienceBtn = (value: AudienceFilter, label: string) => (
    <button
      key={value}
      type="button"
      onClick={() => setAudience(value)}
      aria-pressed={audience === value}
      className={
        "rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-[0.15em] transition " +
        (audience === value
          ? "bg-[#F7F3EA] text-[#0B2E21]"
          : "border border-white/25 bg-transparent text-[#F7F3EA]/75 hover:border-[#C6A15B] hover:text-white")
      }
    >
      {label}
    </button>
  );

  return (
    <section id="new-arrivals" className="px-6 py-20 lg:px-12 lg:py-24">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading
            onDark
            eyebrow="New Arrivals · Demo Preview"
            title="Just Landed"
            bn="এগুলো Demo পণ্য — আসল ক্যাটালগ, দাম ও স্টক Server API (Phase E) থেকে আসবে।"
          />
          <span className="rounded-full border border-[#C6A15B]/60 bg-white/5 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#C6A15B]">
            {products.length}টি পণ্য দেখানো হচ্ছে
          </span>
        </div>

        {/* toolbar: search + audience + sort (all functional on demo data) */}
        <div className="mt-10 flex flex-col gap-4 rounded-2xl border border-white/15 bg-white/[0.06] p-4 lg:flex-row lg:items-center">
          <label className="relative flex-1">
            <span className="sr-only">Search demo products</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4.5 w-4.5 -translate-y-1/2 text-[#F7F3EA]/50" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search — নাম বা Category লিখুন (যেমন: saree, পাঞ্জাবি)"
              className="w-full rounded-full border border-white/20 bg-white/10 py-3 pl-11 pr-4 text-sm text-[#F7F3EA] outline-none transition placeholder:text-[#F7F3EA]/40 focus:border-[#C6A15B] focus:bg-white/15"
            />
          </label>
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by audience">
            {audienceBtn("all", "All")}
            {audienceBtn("women", "Women")}
            {audienceBtn("men", "Men")}
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.15em] text-[#F7F3EA]/60">
            Sort
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              className="rounded-full border border-white/20 bg-[#0B2E21] px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#F7F3EA] outline-none focus:border-[#C6A15B]"
              aria-label="Sort products"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price ↑</option>
              <option value="price-desc">Price ↓</option>
              <option value="name">Name</option>
            </select>
          </label>
        </div>

        {products.length === 0 ? (
          <p className="mt-10 rounded-2xl border border-dashed border-white/25 bg-white/5 px-6 py-14 text-center text-[#F7F3EA]/65">
            কোনো Demo পণ্য পাওয়া যায়নি — Search বদলে দেখুন।
          </p>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} onQuickView={onQuickView} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function EditorialBanner() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <section ref={ref} className="relative overflow-hidden" aria-label="Editorial campaign">
      <motion.div style={{ y }} className="relative -my-[8%] h-[560px] md:h-[640px]">
        <Image
          src="/images/women-saree.jpg"
          alt="Editorial campaign — model in a deep maroon silk saree with gold zari border"
          fill
          sizes="100vw"
          className="object-cover"
        />
      </motion.div>
      <div className="absolute inset-0 bg-gradient-to-r from-[#06231A]/85 via-[#06231A]/35 to-transparent" />
      <div className="absolute inset-0 flex items-center">
        <div className="mx-auto w-full max-w-7xl px-6 lg:px-12">
          <motion.div {...fadeUp} transition={{ duration: 0.7 }} className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.35em] text-gold">
              Editorial Campaign
            </p>
            <h2 className="font-display mt-4 text-5xl font-medium leading-tight text-ivory md:text-6xl">
              The Maroon <span className="italic text-gold">Edit</span>
            </h2>
            <p className="mt-4 leading-relaxed text-ivory/85">
              গভীর মারুন, নরম গোল্ড — RUPVELLE-এর সিগনেচার প্যালেটে সাজা
              সীমিত এডিটোরিয়াল কালেকশন।
            </p>
            <a
              href="#featured-products"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-maroon transition hover:bg-ivory"
            >
              Featured দেখুন <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function FeaturedSection({ onQuickView }: { onQuickView: (p: DemoProduct) => void }) {
  const featured = DEMO_PRODUCTS.filter((p) => p.tag === "Featured");
  return (
    <section id="featured-products" className="mx-auto max-w-7xl border-t border-white/10 px-6 py-20 text-[#F7F3EA] lg:px-12 lg:py-24">
      <SectionHeading
        onDark
        eyebrow="Featured Products · Demo"
        title="Editor's Selection"
        bn="হাতে বেছে নেওয়া সিগনেচার পিস — Demo Preview।"
      />
      <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {featured.map((product) => (
          <ProductCard key={product.id} product={product} onQuickView={onQuickView} />
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function PromoBanner() {
  const [target, setTarget] = useState<number | null>(null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const t = Date.now() + 6 * 24 * 60 * 60 * 1000;
    setTarget(t);
    setNow(Date.now());
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const parts = useMemo(() => {
    if (!target || !now) return null;
    const diff = Math.max(0, target - now);
    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor(diff / 3600000) % 24,
      minutes: Math.floor(diff / 60000) % 60,
      seconds: Math.floor(diff / 1000) % 60,
    };
  }, [target, now]);

  const box = (value: string | number, label: string) => (
    <div className="min-w-[72px] rounded-2xl border border-gold/40 bg-white/10 px-4 py-3 text-center backdrop-blur">
      <p className="font-display text-3xl font-semibold text-ivory">
        {String(value).padStart(2, "0")}
      </p>
      <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold">{label}</p>
    </div>
  );

  return (
    <section id="promo" className="bg-maroon px-6 py-20 lg:px-12">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-10 lg:flex-row lg:items-center">
        <motion.div {...fadeUp} transition={{ duration: 0.6 }} className="max-w-xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.35em] text-gold">
            <Clock3 className="h-4 w-4" aria-hidden="true" /> Seasonal Campaign · Demo
          </p>
          <h2 className="font-display mt-4 text-4xl font-medium text-ivory md:text-5xl">
            The Season Sale — <span className="italic text-gold">up to 30% off*</span>
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ivory/70">
            *Demo ক্যাম্পেইন — আসল ছাড়, কুপন ও শর্ত Admin Panel থেকে
            (Phase F) নির্ধারণ করা হবে।
          </p>
          <a
            href="#new-arrivals"
            className="mt-7 inline-flex items-center gap-2 rounded-full bg-gold px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-maroon transition hover:bg-ivory"
          >
            Shop the Sale <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </motion.div>
        {parts ? (
          <div className="flex gap-3" aria-label="Sale countdown">
            {box(parts.days, "Days")}
            {box(parts.hours, "Hours")}
            {box(parts.minutes, "Mins")}
            {box(parts.seconds, "Secs")}
          </div>
        ) : (
          <div className="flex gap-3" aria-hidden="true">
            {box("--", "Days")}
            {box("--", "Hours")}
            {box("--", "Mins")}
            {box("--", "Secs")}
          </div>
        )}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function BrandStory() {
  const values = [
    {
      icon: Leaf,
      title: "Conscious Fabrics",
      body: "টেকসই ও আরামদায়ক ফ্যাব্রিক — প্রতিটি পিস দীর্ঘদিনের জন্য।",
    },
    {
      icon: Sparkles,
      title: "Editorial Craft",
      body: "বাংলাদেশের সূচিশিল্প ও আধুনিক সিলুয়েটের মিলন।",
    },
    {
      icon: Truck,
      title: "Careful Delivery",
      body: "যত্নে প্যাকেজিং, সারাদেশে Cash on Delivery (Phase E-তে সক্রিয়)।",
    },
    {
      icon: PackageCheck,
      title: "Honest Commerce",
      body: "ভুয়া রিভিউ বা মিথ্যা সংখ্যা নয় — আসল পণ্য, আসল কথা।",
    },
  ] as const;

  return (
    <section id="brand-story" className="mx-auto max-w-7xl border-t border-white/10 px-6 py-20 text-[#F7F3EA] lg:px-12 lg:py-24">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <motion.div {...fadeUp} transition={{ duration: 0.65 }}>
          <SectionHeading
            onDark
            eyebrow="Brand Story"
            title="Wear Your Grace"
            bn="RUPVELLE শুরু বাংলাদেশের জন্য — কিন্তু ডিজাইনের মান আন্তর্জাতিক। আইভরি, গভীর মারুন আর নরম গোল্ডের প্যালেটে প্রতিটি কালেকশন সাজা হয় একটি করে এডিটোরিয়াল গল্প হিসেবে: সংযত, মার্জিত, আত্মবিশ্বাসী।"
          />
          <div className="mt-10 grid gap-5 sm:grid-cols-2">
            {values.map((v) => (
              <div key={v.title} className="rounded-xl border border-white/10 bg-white/[0.06] p-5">
                <v.icon className="h-6 w-6 text-gold" aria-hidden="true" />
                <h3 className="font-display mt-3 text-xl font-semibold text-[#F7F3EA]">{v.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-[#F7F3EA]/65">{v.body}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div
          {...fadeUp}
          transition={{ duration: 0.65, delay: 0.12 }}
          className="relative mx-auto aspect-[3/4] w-full max-w-md overflow-hidden rounded-t-[999px] rounded-b-[2rem] border border-gold/40 shadow-2xl shadow-maroon/20"
        >
          <Image
            src="/images/women-kurti.jpg"
            alt="RUPVELLE brand story — model wearing an embroidered kurti in soft studio light"
            fill
            sizes="(max-width: 1024px) 100vw, 40vw"
            className="object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function Newsletter() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setError("সঠিক Email ঠিকানা দিন।");
      setDone(false);
      return;
    }
    try {
      const raw = window.localStorage.getItem("rupvelle-demo-newsletter");
      const list: string[] = raw ? (JSON.parse(raw) as string[]) : [];
      if (!list.includes(value)) window.localStorage.setItem(
        "rupvelle-demo-newsletter",
        JSON.stringify([...list, value]),
      );
    } catch {
      // ignore storage failures — still show honest demo confirmation
    }
    setError(null);
    setDone(true);
  };

  return (
    <section id="newsletter" className="border-t border-white/10 bg-[#06231A] px-6 py-20 text-[#F7F3EA] lg:px-12">
      <div className="mx-auto max-w-2xl text-center">
        <Mail className="mx-auto h-8 w-8 text-gold" aria-hidden="true" />
        <h2 className="font-display mt-4 text-4xl font-medium text-[#F7F3EA]">
          Join the <span className="italic text-gold">Grace List</span>
        </h2>
        <p className="mt-3 leading-relaxed text-[#F7F3EA]/70">
          নতুন কালেকশন ও প্রাইভেট সেলের খবর সবার আগে পেতে Email দিন।
        </p>

        {done ? (
          <p
            role="status"
            className="mx-auto mt-7 inline-flex items-center gap-2 rounded-full border border-gold/60 bg-white px-6 py-3.5 text-sm font-semibold text-maroon"
          >
            <Check className="h-4 w-4 text-gold" aria-hidden="true" />
            ধন্যবাদ! Demo Mode-এ আপনার Email এই ব্রাউজারে সংরক্ষিত হয়েছে —
            Server-এ পাঠানো হয়নি (Phase E-তে সক্রিয় হবে)।
          </p>
        ) : (
          <form onSubmit={submit} className="mx-auto mt-7 flex max-w-md gap-2" noValidate>
            <label htmlFor="newsletter-email" className="sr-only">
              Email address
            </label>
            <input
              id="newsletter-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="min-w-0 flex-1 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-sm text-[#F7F3EA] outline-none transition placeholder:text-[#F7F3EA]/40 focus:border-[#C6A15B]"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-[#7A1E2B] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.15em] text-ivory transition hover:bg-gold hover:text-maroon"
            >
              Subscribe
            </button>
          </form>
        )}
        {error ? (
          <p role="alert" className="mt-3 text-sm font-semibold text-[#F7F3EA]">
            {error}
          </p>
        ) : null}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function Footer() {
  const cols = [
    {
      title: "Shop",
      links: [
        { label: "New Arrivals", href: "#new-arrivals" },
        { label: "Women", href: "#womens-collection" },
        { label: "Men", href: "#mens-collection" },
        { label: "Featured", href: "#featured-products" },
      ],
    },
    {
      title: "Brand",
      links: [
        { label: "Brand Story", href: "#brand-story" },
        { label: "Collections", href: "#collections" },
        { label: "Sale", href: "#promo" },
        { label: "Newsletter", href: "#newsletter" },
      ],
    },
  ] as const;

  return (
    <footer className="bg-[#04180F] px-6 pb-10 pt-16 text-ivory lg:px-12">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-3xl font-semibold tracking-[0.35em]">RUPVELLE</p>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.3em] text-gold">
              Wear Your Grace
            </p>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ivory/70">
              Premium fashion &amp; lifestyle — বাংলাদেশ থেকে বিশ্বের জন্য।
            </p>
            <div className="mt-6 flex gap-3" aria-label="Social links (launching soon)">
              {[
                { short: "IG", label: "Instagram" },
                { short: "FB", label: "Facebook" },
                { short: "YT", label: "YouTube" },
              ].map((s) => (
                <span
                  key={s.short}
                  title={s.label + " — শীঘ্রই আসছে"}
                  aria-label={s.label + " (coming soon)"}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-ivory/25 text-[11px] font-bold tracking-wider text-ivory/60"
                >
                  {s.short}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs text-ivory/50">
              যোগাযোগের তথ্য Admin Settings থেকে আসবে (Phase F)।
            </p>
          </div>

          {cols.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h3 className="text-xs font-bold uppercase tracking-[0.3em] text-gold">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a
                      href={link.href}
                      className="text-sm text-ivory/80 transition hover:text-gold"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-ivory/15 pt-6 text-xs text-ivory/55 sm:flex-row">
          <p>© {new Date().getFullYear()} RUPVELLE — Wear Your Grace</p>
          <p>Demo Preview · আসল পণ্য ও অর্ডার Backend চালু হলে সক্রিয় হবে</p>
        </div>
      </div>
    </footer>
  );
}

/* ------------------------------------------------------------------ */

export function ShopToast() {
  const { toast, setCartOpen } = useShop();
  return (
    <AnimatePresence>
      {toast ? (
        <motion.button
          type="button"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          onClick={() => setCartOpen(true)}
          className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-maroon px-6 py-3.5 text-sm font-semibold text-ivory shadow-2xl"
          aria-live="polite"
        >
          {toast} — Cart দেখুন
        </motion.button>
      ) : null}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------ */

export default function HomeSections() {
  const [quickView, setQuickView] = useState<DemoProduct | null>(null);

  return (
    <>
      <Marquee />
      <RailCollection />
      <Collections />
      <ShopSection onQuickView={setQuickView} />
      <EditorialBanner />
      <FeaturedSection onQuickView={setQuickView} />
      <PromoBanner />
      <BrandStory />
      <Newsletter />
      <Footer />
      <QuickViewModal product={quickView} onClose={() => setQuickView(null)} />
    </>
  );
}
