/**
 * RUPVELLE catalog data layer — the single source the homepage and
 * the admin panel both read.
 *
 * Base catalog lives in `src/data/rail-stops.ts` (the 16 garments).
 * Admin edits are stored as an overlay in localStorage
 * (`rupvelle-catalog-v1`): per-stop overrides (name/price/word/
 * sizes/description/hidden), admin-added stops, collection order
 * and labels, and homepage section settings. `effectiveCollections`
 * merges base + overlay into the collections the site renders.
 *
 * This is the demo persistence layer until the Phase 4 server API
 * (MongoDB) is live — the merge/read API stays the same when the
 * storage backend swaps to fetch().
 */

import {
  COLLECTIONS as BASE_COLLECTIONS,
  type RailCollectionDef,
  type RailStop,
} from "@/data/rail-stops";
import type { DemoProduct } from "@/data/demo-products";

export interface StopOverride {
  name?: string;
  nameBn?: string;
  priceBdt?: number;
  descriptor?: string;
  word?: string;
  sizes?: string[];
  hidden?: boolean;
}

export interface AddedStop {
  collectionId: string;
  stop: RailStop;
}

export interface CatalogSettings {
  showEditorial: boolean;
  showPromo: boolean;
  showStory: boolean;
  showNewsletter: boolean;
}

export interface CatalogState {
  overrides: Record<string, StopOverride>;
  added: AddedStop[];
  order: Record<string, string[]>;
  labels: Record<string, string>;
  settings: CatalogSettings;
}

const CATALOG_KEY = "rupvelle-catalog-v1";
export const CATALOG_EVENT = "rupvelle-catalog";

export function defaultCatalog(): CatalogState {
  return {
    overrides: {},
    added: [],
    order: {},
    labels: {},
    settings: {
      showEditorial: true,
      showPromo: true,
      showStory: true,
      showNewsletter: true,
    },
  };
}

export function loadCatalog(): CatalogState {
  const base = defaultCatalog();
  if (typeof window === "undefined") return base;
  try {
    const raw = window.localStorage.getItem(CATALOG_KEY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<CatalogState>;
    return {
      overrides: parsed.overrides ?? {},
      added: Array.isArray(parsed.added) ? parsed.added : [],
      order: parsed.order ?? {},
      labels: parsed.labels ?? {},
      settings: { ...base.settings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return base;
  }
}

export function saveCatalog(state: CatalogState): void {
  try {
    window.localStorage.setItem(CATALOG_KEY, JSON.stringify(state));
  } catch {
    /* storage unavailable (private mode) — edits stay in-memory */
  }
  window.dispatchEvent(new Event(CATALOG_EVENT));
}

export function resetCatalog(): CatalogState {
  const fresh = defaultCatalog();
  saveCatalog(fresh);
  return fresh;
}

function applyOverride(stop: RailStop, o?: StopOverride): RailStop {
  if (!o) return stop;
  const product: DemoProduct = { ...stop.product };
  if (o.name !== undefined) product.name = o.name;
  if (o.nameBn !== undefined) product.nameBn = o.nameBn;
  if (o.priceBdt !== undefined) product.priceBdt = o.priceBdt;
  if (o.sizes !== undefined) product.sizes = o.sizes;
  const descriptor = o.descriptor ?? stop.descriptor;
  product.description = descriptor + " (Demo পণ্য)";
  return {
    ...stop,
    word: o.word ?? stop.word,
    descriptor,
    product,
  };
}

/**
 * Base collections merged with the admin overlay: overrides applied,
 * hidden stops removed, admin-added stops appended, admin order
 * respected. A collection never renders empty (falls back to base).
 */
export function effectiveCollections(
  state: CatalogState = loadCatalog(),
): RailCollectionDef[] {
  return BASE_COLLECTIONS.map((base) => {
    const stops: RailStop[] = [];
    for (const s of base.stops) {
      const o = state.overrides[s.id];
      if (o?.hidden) continue;
      stops.push(applyOverride(s, o));
    }
    for (const a of state.added) {
      if (a.collectionId !== base.id) continue;
      const o = state.overrides[a.stop.id];
      if (o?.hidden) continue;
      stops.push(applyOverride(a.stop, o));
    }
    let ordered = stops;
    const ord = state.order[base.id];
    if (ord && ord.length > 0) {
      const byId = new Map(stops.map((s) => [s.id, s]));
      const seen = new Set<string>();
      ordered = [];
      for (const id of ord) {
        const s = byId.get(id);
        if (s && !seen.has(id)) {
          ordered.push(s);
          seen.add(id);
        }
      }
      for (const s of stops) {
        if (!seen.has(s.id)) ordered.push(s);
      }
    }
    return {
      id: base.id,
      label: state.labels[base.id] ?? base.label,
      stops: ordered.length > 0 ? ordered : base.stops,
    };
  });
}

export function effectiveProducts(
  state: CatalogState = loadCatalog(),
): DemoProduct[] {
  return effectiveCollections(state).flatMap((c) =>
    c.stops.map((s) => s.product),
  );
}

/* ------------------------------------------------------------------ */
/* Demo orders (created by the bag checkout; managed in /admin)       */
/* ------------------------------------------------------------------ */

export type OrderStatus = "Pending" | "Confirmed" | "Delivered" | "Cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  size: string;
  color: string;
  qty: number;
  priceBdt: number;
}

export interface DemoOrder {
  id: string;
  createdAt: string;
  customer: { name: string; phone: string; address: string };
  items: OrderItem[];
  total: number;
  status: OrderStatus;
}

const ORDERS_KEY = "rupvelle-orders-v1";
export const ORDERS_EVENT = "rupvelle-orders";

export function loadOrders(): DemoOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ORDERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as DemoOrder[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveOrders(orders: DemoOrder[]): void {
  try {
    window.localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(ORDERS_EVENT));
}

export function createOrder(input: {
  customer: DemoOrder["customer"];
  items: OrderItem[];
  total: number;
}): DemoOrder {
  const order: DemoOrder = {
    id: "RV-" + Date.now().toString(36).toUpperCase(),
    createdAt: new Date().toISOString(),
    customer: input.customer,
    items: input.items,
    total: input.total,
    status: "Pending",
  };
  saveOrders([order, ...loadOrders()]);
  return order;
}

export function updateOrderStatus(id: string, status: OrderStatus): void {
  const orders = loadOrders().map((o) =>
    o.id === id ? { ...o, status } : o,
  );
  saveOrders(orders);
}

export function clearOrders(): void {
  saveOrders([]);
}
