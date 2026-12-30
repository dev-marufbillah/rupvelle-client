"use client";

/**
 * RUPVELLE admin panel — one login controls the whole demo store:
 * dashboard, products (edit / add / hide / reorder source data),
 * collections (labels + order), demo orders from the bag checkout,
 * and homepage section settings. Design matches the homepage
 * (deep maroon, gold, cream; Cormorant + Manrope).
 *
 * Data layer: `src/lib/catalog.ts` (localStorage overlay over the
 * base catalog). The same read API will map to the Phase 4 server
 * API when MongoDB/auth go live — admin UI stays unchanged.
 */

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Layers,
  LayoutDashboard,
  LogOut,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Settings as SettingsIcon,
  ShoppingBag,
  Store,
  Trash2,
  X,
} from "lucide-react";
import { useCatalog } from "@/store/catalog-context";
import {
  COLLECTIONS as BASE_COLLECTIONS,
  railGarmentSrc,
  type RailStop,
} from "@/data/rail-stops";
import { formatBdt } from "@/data/demo-products";
import {
  clearOrders,
  loadOrders,
  ORDERS_EVENT,
  updateOrderStatus,
  type DemoOrder,
  type OrderStatus,
} from "@/lib/catalog";

const ADMIN_EMAIL = "admin@rupvelle.com";
const ADMIN_PASSWORD = "rupvelle2026";
const SESSION_KEY = "rupvelle-admin";

const inputCls =
  "w-full rounded-lg border border-[#E7DECD] bg-white px-3 py-2 text-sm text-charcoal outline-none transition focus:border-gold focus:ring-2 focus:ring-gold/25";

type TabId = "dashboard" | "products" | "collections" | "orders" | "settings";

const TABS: { id: TabId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "products", label: "Products", icon: Package },
  { id: "collections", label: "Collections", icon: Layers },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "settings", label: "Settings", icon: SettingsIcon },
];

/* ------------------------------------------------------------------ */

function Login({ onLogin }: { onLogin: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      onLogin();
    } else {
      setError("Email বা password ভুল — demo access নিচে দেওয়া আছে।");
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0B2E21] px-4 py-10">
      <div className="w-full max-w-[400px] rounded-2xl bg-[#FBF8F1] p-8 shadow-2xl">
        <Image
          src="/images/logo-lockup.png"
          alt="RUPVELLE — Wear Your Grace"
          width={1100}
          height={924}
          className="mx-auto h-20 w-auto"
        />
        <h1 className="font-display mt-5 text-center text-3xl font-semibold text-[#33251B]">
          Admin
        </h1>
        <p className="mt-1 text-center text-sm text-charcoal/60">
          একটা login দিয়ে পুরো দোকান নিয়ন্ত্রণ করুন।
        </p>
        <form onSubmit={submit} className="mt-6 space-y-3">
          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-[0.14em] text-charcoal/60">
              Email
            </span>
            <input
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
              placeholder="admin@rupvelle.com"
              required
            />
          </label>
          <label className="block">
            <span className="mb-1 block text-xs font-bold uppercase tracking-[0.14em] text-charcoal/60">
              Password
            </span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
              placeholder="••••••••••"
              required
            />
          </label>
          {error && (
            <p role="alert" className="text-sm font-semibold text-[#A31621]">
              {error}
            </p>
          )}
          <button
            type="submit"
            className="w-full rounded-full bg-maroon py-3 text-xs font-bold uppercase tracking-[0.18em] text-ivory transition hover:bg-gold hover:text-maroon"
          >
            Login
          </button>
        </form>
        <p className="mt-4 rounded-lg bg-beige/70 px-3 py-2 text-center text-xs leading-relaxed text-charcoal/70">
          Demo access — Email: <b>admin@rupvelle.com</b> · Password:{" "}
          <b>rupvelle2026</b>
        </p>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */

function DashboardTab({ goTab }: { goTab: (t: TabId) => void }) {
  const { collections } = useCatalog();
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  useEffect(() => {
    const reload = () => setOrders(loadOrders());
    reload();
    window.addEventListener(ORDERS_EVENT, reload);
    return () => window.removeEventListener(ORDERS_EVENT, reload);
  }, []);

  const productCount = collections.reduce((n, c) => n + c.stops.length, 0);
  const revenue = orders
    .filter((o) => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const stats = [
    { label: "দৃশ্যমান Products", value: String(productCount), icon: Package },
    { label: "Collections", value: String(collections.length), icon: Layers },
    { label: "মোট Orders (Demo)", value: String(orders.length), icon: ShoppingBag },
    { label: "Revenue (Demo)", value: formatBdt(revenue), icon: Store },
  ];

  return (
    <div>
      <h2 className="font-display text-3xl font-semibold text-[#33251B]">
        Dashboard
      </h2>
      <p className="mt-1 text-sm text-charcoal/60">
        RUPVELLE admin থেকে product, collection, order আর homepage setting
        সব নিয়ন্ত্রণ করা যায়।
      </p>

      <div className="mt-6 grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-2xl border border-[#E7DECD] bg-white p-5 shadow-sm"
          >
            <s.icon className="h-5 w-5 text-gold" aria-hidden="true" />
            <p className="font-display mt-3 text-3xl font-semibold text-maroon">
              {s.value}
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-[0.14em] text-charcoal/55">
              {s.label}
            </p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#E7DECD] bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-xl font-semibold text-[#33251B]">
              সাম্প্রতিক Orders
            </h3>
            <button
              type="button"
              onClick={() => goTab("orders")}
              className="text-xs font-bold uppercase tracking-[0.14em] text-maroon hover:text-gold"
            >
              সব দেখুন
            </button>
          </div>
          {orders.length === 0 ? (
            <p className="mt-3 text-sm text-charcoal/55">
              এখনো কোনো order নেই। কেউ bag থেকে checkout করলে এখানে
              দেখা যাবে।
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#E7DECD]">
              {orders.slice(0, 5).map((o) => (
                <li key={o.id} className="flex items-center justify-between py-2.5 text-sm">
                  <span>
                    <b className="text-[#33251B]">{o.id}</b>{" "}
                    <span className="text-charcoal/55">· {o.customer.name}</span>
                  </span>
                  <span className="font-semibold text-maroon">
                    {formatBdt(o.total)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[#E7DECD] bg-white p-5 shadow-sm">
          <h3 className="font-display text-xl font-semibold text-[#33251B]">
            Quick actions
          </h3>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => goTab("products")}
              className="rounded-full bg-maroon px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ivory transition hover:bg-gold hover:text-maroon"
            >
              + Product যোগ করুন
            </button>
            <button
              type="button"
              onClick={() => goTab("collections")}
              className="rounded-full border border-maroon/30 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-maroon transition hover:border-gold hover:text-gold"
            >
              Collection সাজান
            </button>
            <button
              type="button"
              onClick={() => goTab("settings")}
              className="rounded-full border border-maroon/30 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-maroon transition hover:border-gold hover:text-gold"
            >
              Homepage settings
            </button>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-charcoal/55">
            Demo data এই browser-এ save হয় — homepage ও admin একই
            catalog পড়ে, তাই এখানকার বদল homepage-এ সাথে সাথে দেখা
            যাবে। আসল multi-device data-র জন্য Phase 4 server API
            (MongoDB) চালু করতে হবে।
          </p>
        </section>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

interface EditForm {
  name: string;
  nameBn: string;
  word: string;
  price: string;
  descriptor: string;
  sizes: string;
  hidden: boolean;
}

function ProductsTab() {
  const { catalog, collections, update } = useCatalog();
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<RailStop | null>(null);
  const [form, setForm] = useState<EditForm | null>(null);
  const [adding, setAdding] = useState(false);

  const visibleRows = useMemo(() => {
    const rows: { collectionId: string; collectionLabel: string; stop: RailStop }[] = [];
    for (const c of collections) {
      if (filter !== "all" && c.id !== filter) continue;
      for (const stop of c.stops) {
        if (
          search &&
          !stop.product.name.toLowerCase().includes(search.toLowerCase())
        )
          continue;
        rows.push({ collectionId: c.id, collectionLabel: c.label, stop });
      }
    }
    return rows;
  }, [collections, filter, search]);

  const hiddenBase = useMemo(
    () => [
      ...BASE_COLLECTIONS.flatMap((c) =>
        c.stops
          .filter((s) => catalog.overrides[s.id]?.hidden)
          .map((s) => ({ collectionLabel: c.label, stop: s })),
      ),
      ...catalog.added
        .filter((a) => catalog.overrides[a.stop.id]?.hidden)
        .map((a) => ({
          collectionLabel:
            collections.find((c) => c.id === a.collectionId)?.label ??
            a.collectionId,
          stop: a.stop,
        })),
    ],
    [catalog.overrides, catalog.added, collections],
  );

  const openEdit = (stop: RailStop) => {
    setEditing(stop);
    setForm({
      name: stop.product.name,
      nameBn: stop.product.nameBn,
      word: stop.word,
      price: String(stop.product.priceBdt),
      descriptor: stop.descriptor,
      sizes: stop.product.sizes.join(", "),
      hidden: false,
    });
  };

  const saveEdit = () => {
    if (!editing || !form) return;
    const price = Math.max(0, Math.round(Number(form.price) || 0));
    const sizes = form.sizes
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    update((d) => ({
      ...d,
      overrides: {
        ...d.overrides,
        [editing.id]: {
          ...d.overrides[editing.id],
          name: form.name.trim() || editing.product.name,
          nameBn: form.nameBn.trim(),
          word: (form.word.trim() || editing.word).toUpperCase(),
          priceBdt: price,
          descriptor: form.descriptor.trim(),
          sizes: sizes.length ? sizes : editing.product.sizes,
          hidden: form.hidden,
        },
      },
    }));
    setEditing(null);
    setForm(null);
  };

  const toggleHidden = (stop: RailStop, hidden: boolean) => {
    update((d) => ({
      ...d,
      overrides: {
        ...d.overrides,
        [stop.id]: { ...d.overrides[stop.id], hidden },
      },
    }));
  };

  const deleteAdded = (stopId: string) => {
    update((d) => ({
      ...d,
      added: d.added.filter((a) => a.stop.id !== stopId),
    }));
  };

  const addedIds = useMemo(
    () => new Set(catalog.added.map((a) => a.stop.id)),
    [catalog.added],
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-3xl font-semibold text-[#33251B]">
            Products
          </h2>
          <p className="mt-1 text-sm text-charcoal/60">
            নাম, দাম, sizes বদলান — homepage সাথে সাথে বদলে যাবে।
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAdding((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full bg-maroon px-4 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ivory transition hover:bg-gold hover:text-maroon"
        >
          <Plus className="h-4 w-4" aria-hidden="true" /> Product যোগ করুন
        </button>
      </div>

      {adding && <AddProductForm onDone={() => setAdding(false)} />}

      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setFilter("all")}
          className={
            "rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition " +
            (filter === "all"
              ? "bg-maroon text-ivory"
              : "border border-maroon/25 text-maroon hover:border-gold hover:text-gold")
          }
        >
          সব
        </button>
        {collections.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setFilter(c.id)}
            className={
              "rounded-full px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition " +
              (filter === c.id
                ? "bg-maroon text-ivory"
                : "border border-maroon/25 text-maroon hover:border-gold hover:text-gold")
            }
          >
            {c.label}
          </button>
        ))}
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="খুঁজুন…"
          className="min-w-[160px] flex-1 rounded-full border border-[#E7DECD] bg-white px-4 py-2 text-sm outline-none focus:border-gold sm:max-w-[240px]"
        />
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border border-[#E7DECD] bg-white shadow-sm">
        {visibleRows.length === 0 ? (
          <p className="px-5 py-10 text-center text-sm text-charcoal/55">
            কোনো product পাওয়া যায়নি।
          </p>
        ) : (
          <ul className="divide-y divide-[#E7DECD]">
            {visibleRows.map(({ collectionLabel, stop }) => (
              <li key={stop.id} className="flex items-center gap-3 px-4 py-3 sm:gap-4 sm:px-5">
                <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-md bg-[#0B2E21]">
                  <Image
                    src={railGarmentSrc(stop.garment, 0)}
                    alt={stop.product.imageAlt}
                    fill
                    sizes="44px"
                    className="object-contain p-1"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-[#33251B]">
                    {stop.product.name}
                  </p>
                  <p className="truncate text-xs text-charcoal/55">
                    {collectionLabel} · {stop.word} · {stop.product.sizes.join(", ")}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-bold text-maroon">
                  {formatBdt(stop.product.priceBdt)}
                </p>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(stop)}
                    aria-label={"Edit " + stop.product.name}
                    className="rounded-full p-2 text-charcoal/60 transition hover:bg-beige hover:text-maroon"
                  >
                    <Pencil className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleHidden(stop, true)}
                    aria-label={"Hide " + stop.product.name}
                    className="rounded-full p-2 text-charcoal/60 transition hover:bg-beige hover:text-maroon"
                  >
                    <EyeOff className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {addedIds.has(stop.id) && (
                    <button
                      type="button"
                      onClick={() => deleteAdded(stop.id)}
                      aria-label={"Delete " + stop.product.name}
                      className="rounded-full p-2 text-charcoal/60 transition hover:bg-red-50 hover:text-[#A31621]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {hiddenBase.length > 0 && (
        <div className="mt-6">
          <h3 className="text-xs font-bold uppercase tracking-[0.18em] text-charcoal/55">
            লুকানো products
          </h3>
          <div className="mt-2 overflow-hidden rounded-2xl border border-dashed border-[#E7DECD] bg-white/60">
            <ul className="divide-y divide-[#E7DECD]">
              {hiddenBase.map(({ collectionLabel, stop }) => (
                <li key={stop.id} className="flex items-center justify-between px-5 py-3 text-sm">
                  <span className="text-charcoal/70">
                    <b>{stop.product.name}</b>{" "}
                    <span className="text-charcoal/45">· {collectionLabel}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleHidden(stop, false)}
                    className="inline-flex items-center gap-1 rounded-full border border-maroon/25 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-maroon transition hover:border-gold hover:text-gold"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Restore
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {editing && form && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#04180F]/60 p-4 backdrop-blur-sm">
          <div className="max-h-[90svh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[#FBF8F1] p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <h3 className="font-display text-2xl font-semibold text-[#33251B]">
                Edit product
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm(null);
                }}
                aria-label="Close"
                className="rounded-full p-1.5 text-charcoal/60 hover:bg-black/5"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="lbl">নাম</span>
                <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              </label>
              <label className="block">
                <span className="lbl">বাংলা নাম</span>
                <input className={inputCls} value={form.nameBn} onChange={(e) => setForm({ ...form, nameBn: e.target.value })} />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="block">
                  <span className="lbl">Giant word</span>
                  <input className={inputCls} value={form.word} onChange={(e) => setForm({ ...form, word: e.target.value })} />
                </label>
                <label className="block">
                  <span className="lbl">দাম (৳)</span>
                  <input type="number" min={0} step={50} className={inputCls} value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
                </label>
              </div>
              <label className="block">
                <span className="lbl">বিবরণ</span>
                <textarea rows={2} className={inputCls} value={form.descriptor} onChange={(e) => setForm({ ...form, descriptor: e.target.value })} />
              </label>
              <label className="block">
                <span className="lbl">Sizes (কমা দিয়ে)</span>
                <input className={inputCls} value={form.sizes} onChange={(e) => setForm({ ...form, sizes: e.target.value })} />
              </label>
              <label className="flex items-center gap-2 text-sm font-semibold text-charcoal/75">
                <input
                  type="checkbox"
                  checked={form.hidden}
                  onChange={(e) => setForm({ ...form, hidden: e.target.checked })}
                  className="h-4 w-4 accent-[#7A1E2B]"
                />
                Homepage থেকে লুকান
              </label>
            </div>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={saveEdit}
                className="flex-1 rounded-full bg-maroon py-3 text-xs font-bold uppercase tracking-[0.16em] text-ivory transition hover:bg-gold hover:text-maroon"
              >
                Save
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setForm(null);
                }}
                className="rounded-full border border-maroon/25 px-5 py-3 text-xs font-bold uppercase tracking-[0.16em] text-maroon transition hover:border-gold hover:text-gold"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      <style>{`.lbl{display:block;margin-bottom:4px;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgba(37,35,33,.55)}`}</style>
    </div>
  );
}

function AddProductForm({ onDone }: { onDone: () => void }) {
  const { collections, update } = useCatalog();
  const garmentOptions = useMemo(
    () =>
      BASE_COLLECTIONS.flatMap((c) =>
        c.stops.map((s) => ({
          garment: s.garment,
          label: s.word + " — " + s.product.name,
          colors: s.product.colors,
          audience: s.product.audience,
          sizes: s.product.sizes,
        })),
      ),
    [],
  );
  const [collectionId, setCollectionId] = useState("women");
  const [garment, setGarment] = useState(garmentOptions[0]?.garment ?? "dress");
  const [name, setName] = useState("");
  const [nameBn, setNameBn] = useState("");
  const [price, setPrice] = useState("2950");
  const [descriptor, setDescriptor] = useState("");

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const src = garmentOptions.find((g) => g.garment === garment);
    const ts = Date.now().toString(36);
    const id = "custom-" + ts;
    const col = collections.find((c) => c.id === collectionId);
    const stop: RailStop = {
      id,
      word: (name.trim().split(/\s+/)[0] || "NEW").toUpperCase(),
      garment,
      descriptor: descriptor.trim() || "New RUPVELLE piece",
      product: {
        id: "rail-" + id,
        name: name.trim(),
        nameBn: nameBn.trim() || name.trim(),
        audience: collectionId === "men" ? "men" : (src?.audience ?? "women"),
        category: col?.label ?? "Collection",
        priceBdt: Math.max(0, Math.round(Number(price) || 0)),
        image: railGarmentSrc(garment, 0),
        imageAlt: name.trim() + " hanging on a wooden hanger",
        sizes: src?.sizes ?? ["S", "M", "L", "XL"],
        colors: src?.colors ?? [{ name: "Maroon", hex: "#7A1E2B" }],
        description: (descriptor.trim() || "New RUPVELLE piece") + " (Demo পণ্য)",
      },
    };
    update((d) => ({
      ...d,
      added: [...d.added, { collectionId, stop }],
    }));
    onDone();
  };

  return (
    <form
      onSubmit={submit}
      className="mt-5 rounded-2xl border border-gold/50 bg-white p-5 shadow-sm"
    >
      <h3 className="font-display text-xl font-semibold text-[#33251B]">
        নতুন product যোগ করুন
      </h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="block">
          <span className="lbl">Collection</span>
          <select className={inputCls} value={collectionId} onChange={(e) => setCollectionId(e.target.value)}>
            {collections.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="lbl">কাপড়ের ছবি (garment)</span>
          <select className={inputCls} value={garment} onChange={(e) => setGarment(e.target.value)}>
            {garmentOptions.map((g) => (
              <option key={g.garment} value={g.garment}>{g.label}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="lbl">নাম</span>
          <input required className={inputCls} value={name} onChange={(e) => setName(e.target.value)} placeholder="যেমন: Festive Kurti" />
        </label>
        <label className="block">
          <span className="lbl">বাংলা নাম (optional)</span>
          <input className={inputCls} value={nameBn} onChange={(e) => setNameBn(e.target.value)} />
        </label>
        <label className="block">
          <span className="lbl">দাম (৳)</span>
          <input type="number" min={0} step={50} required className={inputCls} value={price} onChange={(e) => setPrice(e.target.value)} />
        </label>
        <label className="block">
          <span className="lbl">বিবরণ</span>
          <input className={inputCls} value={descriptor} onChange={(e) => setDescriptor(e.target.value)} placeholder="ছোট এক লাইন" />
        </label>
      </div>
      <div className="mt-4 flex gap-2">
        <button type="submit" className="rounded-full bg-maroon px-6 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-ivory transition hover:bg-gold hover:text-maroon">
          যোগ করুন
        </button>
        <button type="button" onClick={onDone} className="rounded-full border border-maroon/25 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-maroon transition hover:border-gold hover:text-gold">
          বাতিল
        </button>
      </div>
      <style>{`.lbl{display:block;margin-bottom:4px;font-size:11px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:rgba(37,35,33,.55)}`}</style>
    </form>
  );
}

/* ------------------------------------------------------------------ */

function CollectionsTab() {
  const { catalog, collections, update } = useCatalog();
  const [draftLabels, setDraftLabels] = useState<Record<string, string>>({});

  const move = (collectionId: string, ids: string[], from: number, dir: 1 | -1) => {
    const to = from + dir;
    if (to < 0 || to >= ids.length) return;
    const next = [...ids];
    const tmp = next[from]!;
    next[from] = next[to]!;
    next[to] = tmp;
    update((d) => ({ ...d, order: { ...d.order, [collectionId]: next } }));
  };

  return (
    <div>
      <h2 className="font-display text-3xl font-semibold text-[#33251B]">
        Collections
      </h2>
      <p className="mt-1 text-sm text-charcoal/60">
        Collection-এর নাম বদলান আর rail-এ কোনটা আগে ঝুলবে সাজান।
      </p>
      <div className="mt-6 space-y-5">
        {collections.map((col) => {
          const ids = col.stops.map((s) => s.id);
          const draft = draftLabels[col.id] ?? catalog.labels[col.id] ?? col.label;
          return (
            <section
              key={col.id}
              className="rounded-2xl border border-[#E7DECD] bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center gap-2">
                <input
                  value={draft}
                  onChange={(e) =>
                    setDraftLabels({ ...draftLabels, [col.id]: e.target.value })
                  }
                  aria-label={col.label + " label"}
                  className="font-display w-52 rounded-lg border border-[#E7DECD] bg-[#FBF8F1] px-3 py-1.5 text-xl font-semibold text-[#33251B] outline-none focus:border-gold"
                />
                <button
                  type="button"
                  onClick={() =>
                    update((d) => ({
                      ...d,
                      labels: { ...d.labels, [col.id]: draft.trim() || col.label },
                    }))
                  }
                  className="rounded-full bg-maroon px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-ivory transition hover:bg-gold hover:text-maroon"
                >
                  নাম save করুন
                </button>
                <span className="text-xs font-bold uppercase tracking-[0.14em] text-charcoal/45">
                  {col.stops.length} pieces
                </span>
              </div>
              <ol className="mt-4 divide-y divide-[#E7DECD]">
                {col.stops.map((stop, i) => (
                  <li key={stop.id} className="flex items-center gap-3 py-2.5">
                    <span className="w-6 text-center text-xs font-bold text-charcoal/40">
                      {i + 1}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-[#33251B]">
                      {stop.product.name}
                      <span className="ml-2 text-xs font-bold uppercase tracking-[0.14em] text-gold">
                        {stop.word}
                      </span>
                    </span>
                    <button
                      type="button"
                      disabled={i === 0}
                      onClick={() => move(col.id, ids, i, -1)}
                      aria-label={"Move " + stop.product.name + " up"}
                      className="rounded-full border border-maroon/25 p-1.5 text-maroon transition hover:border-gold hover:text-gold disabled:opacity-30"
                    >
                      <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={i === col.stops.length - 1}
                      onClick={() => move(col.id, ids, i, 1)}
                      aria-label={"Move " + stop.product.name + " down"}
                      className="rounded-full border border-maroon/25 p-1.5 text-maroon transition hover:border-gold hover:text-gold disabled:opacity-30"
                    >
                      <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function OrdersTab() {
  const [orders, setOrders] = useState<DemoOrder[]>([]);
  useEffect(() => {
    const reload = () => setOrders(loadOrders());
    reload();
    window.addEventListener(ORDERS_EVENT, reload);
    return () => window.removeEventListener(ORDERS_EVENT, reload);
  }, []);

  const setStatus = (id: string, status: OrderStatus) => {
    updateOrderStatus(id, status);
    setOrders(loadOrders());
  };

  return (
    <div>
      <h2 className="font-display text-3xl font-semibold text-[#33251B]">
        Orders
      </h2>
      <p className="mt-1 text-sm text-charcoal/60">
        Bag থেকে checkout করা demo Cash-on-Delivery orders। Status বদলে
        order এগিয়ে নিন।
      </p>
      {orders.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-dashed border-[#E7DECD] bg-white/60 px-5 py-10 text-center text-sm text-charcoal/55">
          এখনো কোনো order নেই। Homepage থেকে bag-এ কিছু যোগ করে
          Checkout করলেই এখানে দেখা যাবে।
        </p>
      ) : (
        <div className="mt-5 space-y-4">
          {orders.map((o) => (
            <article
              key={o.id}
              className="rounded-2xl border border-[#E7DECD] bg-white p-5 shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm">
                  <b className="text-[#33251B]">{o.id}</b>
                  <span className="ml-2 text-charcoal/55">
                    {new Date(o.createdAt).toLocaleString("en-GB")}
                  </span>
                </p>
                <select
                  value={o.status}
                  onChange={(e) => setStatus(o.id, e.target.value as OrderStatus)}
                  aria-label={"Status for order " + o.id}
                  className="rounded-full border border-maroon/25 bg-[#FBF8F1] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.1em] text-maroon outline-none focus:border-gold"
                >
                  <option>Pending</option>
                  <option>Confirmed</option>
                  <option>Delivered</option>
                  <option>Cancelled</option>
                </select>
              </div>
              <p className="mt-2 text-sm text-charcoal/75">
                <b>{o.customer.name}</b> · {o.customer.phone} · {o.customer.address}
              </p>
              <ul className="mt-2 space-y-1 text-sm text-charcoal/65">
                {o.items.map((it, i) => (
                  <li key={i}>
                    {it.name} — {it.size} · {it.color} · Qty {it.qty} ·{" "}
                    {formatBdt(it.priceBdt * it.qty)}
                  </li>
                ))}
              </ul>
              <p className="mt-3 border-t border-[#E7DECD] pt-3 text-sm">
                Total{" "}
                <b className="float-right text-maroon">{formatBdt(o.total)}</b>
              </p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function SettingsTab() {
  const { catalog, update, reset } = useCatalog();
  const [confirmReset, setConfirmReset] = useState(false);
  const s = catalog.settings;

  const toggle = (key: keyof typeof s) => {
    update((d) => ({
      ...d,
      settings: { ...d.settings, [key]: !d.settings[key] },
    }));
  };

  const rows: { key: keyof typeof s; label: string; desc: string }[] = [
    { key: "showEditorial", label: "Editorial banner", desc: "বড় ছবির promotional banner section" },
    { key: "showPromo", label: "Promo countdown", desc: "অফারের countdown timer section" },
    { key: "showStory", label: "Brand story", desc: "Cash on Delivery / Exchange / Fabrics card" },
    { key: "showNewsletter", label: "Newsletter", desc: "Email subscribe section footer-এর উপরে" },
  ];

  return (
    <div>
      <h2 className="font-display text-3xl font-semibold text-[#33251B]">
        Settings
      </h2>
      <p className="mt-1 text-sm text-charcoal/60">
        Homepage-এর কোন section দেখা যাবে নিয়ন্ত্রণ করুন।
      </p>
      <section className="mt-6 rounded-2xl border border-[#E7DECD] bg-white p-5 shadow-sm">
        <ul className="divide-y divide-[#E7DECD]">
          {rows.map((r) => (
            <li key={r.key} className="flex items-center justify-between gap-4 py-4">
              <div>
                <p className="text-sm font-bold text-[#33251B]">{r.label}</p>
                <p className="text-xs text-charcoal/55">{r.desc}</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={s[r.key]}
                aria-label={r.label}
                onClick={() => toggle(r.key)}
                className={
                  "relative h-7 w-12 shrink-0 rounded-full transition " +
                  (s[r.key] ? "bg-maroon" : "bg-charcoal/25")
                }
              >
                <span
                  className={
                    "absolute top-1 h-5 w-5 rounded-full bg-ivory shadow transition-all " +
                    (s[r.key] ? "left-6" : "left-1")
                  }
                />
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-5 rounded-2xl border border-[#A31621]/30 bg-white p-5 shadow-sm">
        <h3 className="font-display text-xl font-semibold text-[#A31621]">
          Demo data reset
        </h3>
        <p className="mt-1 text-sm text-charcoal/60">
          সব product edit, order আর setting মুছে আসল demo catalog-এ
          ফিরিয়ে নেবে।
        </p>
        <button
          type="button"
          onClick={() => {
            if (!confirmReset) {
              setConfirmReset(true);
              return;
            }
            reset();
            clearOrders();
            setConfirmReset(false);
          }}
          className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#A31621] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.14em] text-white transition hover:opacity-85"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          {confirmReset ? "আবার click করে confirm করুন" : "Reset সব demo data"}
        </button>
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */

export default function AdminApp() {
  const [authed, setAuthed] = useState(false);
  const [tab, setTab] = useState<TabId>("dashboard");

  useEffect(() => {
    setAuthed(window.sessionStorage.getItem(SESSION_KEY) === "1");
  }, []);

  if (!authed) {
    return (
      <Login
        onLogin={() => {
          window.sessionStorage.setItem(SESSION_KEY, "1");
          setAuthed(true);
        }}
      />
    );
  }

  const logout = () => {
    window.sessionStorage.removeItem(SESSION_KEY);
    setAuthed(false);
  };

  return (
    <div className="flex min-h-screen bg-[#F8F5EF] text-charcoal">
      {/* sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-[#4A1428] p-5 text-[#F7F3EA] lg:flex">
        <Image
          src="/images/logo-lockup.png"
          alt="RUPVELLE"
          width={1100}
          height={924}
          className="h-16 w-auto"
        />
        <nav aria-label="Admin" className="mt-8 space-y-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              aria-current={tab === t.id ? "page" : undefined}
              className={
                "flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition " +
                (tab === t.id
                  ? "bg-gold text-maroon"
                  : "text-[#F7F3EA]/75 hover:bg-white/10 hover:text-white")
              }
            >
              <t.icon className="h-4.5 w-4.5" aria-hidden="true" />
              {t.label}
            </button>
          ))}
        </nav>
        <div className="mt-auto space-y-2">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#F7F3EA]/75 transition hover:bg-white/10 hover:text-white"
          >
            <Store className="h-4.5 w-4.5" aria-hidden="true" /> View site
          </Link>
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#F7F3EA]/75 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4.5 w-4.5" aria-hidden="true" /> Logout
          </button>
        </div>
      </aside>

      {/* main column */}
      <div className="min-w-0 flex-1">
        {/* mobile top bar */}
        <header className="sticky top-0 z-40 bg-[#4A1428] px-4 pb-3 pt-3 text-[#F7F3EA] lg:hidden">
          <div className="flex items-center justify-between">
            <Image
              src="/images/logo-lockup.png"
              alt="RUPVELLE"
              width={1100}
              height={924}
              className="h-10 w-auto"
            />
            <button
              type="button"
              onClick={logout}
              aria-label="Logout"
              className="rounded-full p-2 text-[#F7F3EA]/80 hover:bg-white/10"
            >
              <LogOut className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Admin" className="mt-3 flex gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                aria-current={tab === t.id ? "page" : undefined}
                className={
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-[0.1em] transition " +
                  (tab === t.id
                    ? "bg-gold text-maroon"
                    : "bg-white/10 text-[#F7F3EA]/80 hover:text-white")
                }
              >
                <t.icon className="h-3.5 w-3.5" aria-hidden="true" />
                {t.label}
              </button>
            ))}
          </nav>
        </header>

        <main className="mx-auto w-full max-w-6xl p-5 lg:p-8">
          {tab === "dashboard" && <DashboardTab goTab={setTab} />}
          {tab === "products" && <ProductsTab />}
          {tab === "collections" && <CollectionsTab />}
          {tab === "orders" && <OrdersTab />}
          {tab === "settings" && <SettingsTab />}
        </main>
      </div>
    </div>
  );
}
