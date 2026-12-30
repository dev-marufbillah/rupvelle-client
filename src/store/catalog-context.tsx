"use client";

/**
 * Catalog context — loads the admin overlay once, keeps it in sync
 * across tabs/components via the `rupvelle-catalog` event, and
 * exposes the effective collections/products the site renders.
 * First paint uses base defaults (SSR-safe), then overlays sync in.
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { DemoProduct } from "@/data/demo-products";
import type { RailCollectionDef } from "@/data/rail-stops";
import {
  CATALOG_EVENT,
  defaultCatalog,
  effectiveCollections,
  effectiveProducts,
  loadCatalog,
  resetCatalog,
  saveCatalog,
  type CatalogState,
} from "@/lib/catalog";

interface CatalogContextValue {
  catalog: CatalogState;
  collections: RailCollectionDef[];
  products: DemoProduct[];
  update: (mutator: (draft: CatalogState) => CatalogState) => void;
  reset: () => void;
}

const CatalogContext = createContext<CatalogContextValue | null>(null);

export function CatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<CatalogState>(defaultCatalog);
  const catalogRef = useRef<CatalogState>(catalog);
  catalogRef.current = catalog;

  useEffect(() => {
    const reload = () => {
      const next = loadCatalog();
      catalogRef.current = next;
      setCatalog(next);
    };
    reload();
    window.addEventListener(CATALOG_EVENT, reload);
    window.addEventListener("storage", reload);
    return () => {
      window.removeEventListener(CATALOG_EVENT, reload);
      window.removeEventListener("storage", reload);
    };
  }, []);

  const update = useCallback(
    (mutator: (draft: CatalogState) => CatalogState) => {
      const draft = structuredClone(catalogRef.current) as CatalogState;
      const next = mutator(draft);
      catalogRef.current = next;
      setCatalog(next);
      saveCatalog(next);
    },
    [],
  );

  const reset = useCallback(() => {
    const fresh = resetCatalog();
    catalogRef.current = fresh;
    setCatalog(fresh);
  }, []);

  const collections = useMemo(
    () => effectiveCollections(catalog),
    [catalog],
  );
  const products = useMemo(() => effectiveProducts(catalog), [catalog]);

  const value = useMemo(
    () => ({ catalog, collections, products, update, reset }),
    [catalog, collections, products, update, reset],
  );

  return (
    <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>
  );
}

export function useCatalog(): CatalogContextValue {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error("useCatalog must be used within <CatalogProvider>");
  }
  return ctx;
}
