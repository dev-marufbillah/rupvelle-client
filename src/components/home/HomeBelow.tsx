import RailCollection from "./RailCollection";
import CategorySection from "./CategorySection";
import ShopSection from "./ShopSection";
import {
  BrandStory,
  EditorialBanner,
  Newsletter,
  PromoBanner,
} from "./BelowSections";
import SiteFooter from "@/components/layout/SiteFooter";

/**
 * Everything below the rail hero: the closing wide Collection
 * shot, shop-by-category cards (each opens its category in the
 * hero), the full shop grid, editorial/promo/brand/newsletter
 * sections and the footer.
 */
export default function HomeBelow() {
  return (
    <>
      <main>
        <RailCollection />
        <CategorySection />
        <ShopSection />
        <EditorialBanner />
        <PromoBanner />
        <BrandStory />
        <Newsletter />
      </main>
      <SiteFooter />
    </>
  );
}
