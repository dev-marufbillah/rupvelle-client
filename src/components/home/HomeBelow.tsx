import RailCollection from "./RailCollection";
import CategorySection from "./CategorySection";
import {
  BrandStory,
  EditorialBanner,
  Newsletter,
  PromoBanner,
} from "./BelowSections";
import SiteFooter from "@/components/layout/SiteFooter";

/**
 * Everything below the rail hero: the closing wide Collection
 * shot, collection cards (each opens its garments on the hero
 * rail — clothes only, no separate product grid), editorial/
 * promo/brand/newsletter sections and the footer.
 */
export default function HomeBelow() {
  return (
    <>
      <main>
        <RailCollection />
        <CategorySection />
        <EditorialBanner />
        <PromoBanner />
        <BrandStory />
        <Newsletter />
      </main>
      <SiteFooter />
    </>
  );
}
