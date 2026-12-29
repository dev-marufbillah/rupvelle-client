import { env } from "@/lib/env";

const FOUNDATION_ITEMS = [
  {
    title: "Client Website",
    status: "Phase 1 foundation ready",
    detail: "Public storefront. Separated from the server repo and deployment.",
  },
  {
    title: "Secure API",
    status: "Not connected yet — Phase 4",
    detail: "All data will come from the server deployment via its secure API.",
  },
] as const;

export default function HomePage() {
  return (
    <main className="min-h-screen bg-ivory text-charcoal">
      <header className="border-b border-beige">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          <span className="font-display text-2xl font-semibold tracking-[0.35em] text-maroon">
            RUPVELLE
          </span>
          <span className="text-xs font-semibold uppercase tracking-[0.25em] text-gold">
            Wear Your Grace
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-24 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-gold">
          Premium Fashion &amp; Lifestyle
        </p>
        <h1 className="font-display mt-6 text-6xl font-medium text-maroon md:text-7xl">
          Wear Your Grace
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-charcoal/70">
          RUPVELLE-এর Phase 1 foundation প্রস্তুত। এই পেজটি ইচ্ছাকৃতভাবে
          সাধারণ রাখা হয়েছে — কোনো ভুয়া প্রোডাক্ট, দাম বা Analytics দেখানো
          হচ্ছে না। Design System ও 3D Hero আসবে Phase 2-তে, অনুমোদিত
          Visual Research-এর ভিত্তিতে।
        </p>
        <div className="mx-auto mt-12 grid max-w-4xl gap-4 text-left md:grid-cols-2">
          {FOUNDATION_ITEMS.map((item) => (
            <article
              key={item.title}
              className="rounded-2xl border border-beige bg-white p-6 shadow-sm"
            >
              <h2 className="font-display text-xl font-semibold text-maroon">
                {item.title}
              </h2>
              <p className="mt-2 text-sm font-semibold text-gold">{item.status}</p>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/70">
                {item.detail}
              </p>
            </article>
          ))}
        </div>
        <p className="mt-10 text-xs uppercase tracking-[0.25em] text-charcoal/50">
          API base (planned): {env.apiUrl}
        </p>
      </section>

      <footer className="border-t border-beige py-8 text-center text-xs uppercase tracking-[0.25em] text-charcoal/50">
        RUPVELLE — Phase 1 Foundation
      </footer>
    </main>
  );
}
