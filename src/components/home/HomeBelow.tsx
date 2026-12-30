"use client";

/**
 * Everything below the rail hero, in shopping-story order:
 *  1. RailCollection — every collection on brass rails (the shop
 *     moment; tap a garment to see it on the hero rail, + to bag it)
 *  2. EditorialBanner — campaign visual break
 *  3. PromoBanner — offer countdown urgency
 *  4. BrandStory — trust cards (Cash on Delivery, delivery,
 *     exchange, fabrics)
 *  5. Newsletter — email capture before the footer
 * Sections 2–5 can be toggled from /admin (Settings). The old
 * Collections cards were removed: the Collection finale already
 * shows every collection with its garments.
 */

import RailCollection from "./RailCollection";
import {
  BrandStory,
  EditorialBanner,
  Newsletter,
  PromoBanner,
} from "./BelowSections";
import SiteFooter from "@/components/layout/SiteFooter";
import { useCatalog } from "@/store/catalog-context";

export default function HomeBelow() {
  const { catalog } = useCatalog();
  const s = catalog.settings;

  return (
    <>
      <main>
        <RailCollection />
        {s.showEditorial && <EditorialBanner />}
        {s.showPromo && <PromoBanner />}
        {s.showStory && <BrandStory />}
        {s.showNewsletter && <Newsletter />}
      </main>
      <SiteFooter />
    </>
  );
}
