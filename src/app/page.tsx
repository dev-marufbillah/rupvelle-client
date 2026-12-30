import HomeExperience from "@/components/home/HomeExperience";
import HomeBelow from "@/components/home/HomeBelow";
import BagPopup from "@/components/hero/BagPopup";
import { ShopProvider } from "@/store/shop-context";
import { CatalogProvider } from "@/store/catalog-context";

/**
 * RUPVELLE homepage — reference-video rail hero (curtain entrance →
 * hanging-rail journey → wide Collection shot), with categories,
 * shop grid and supporting sections below. Clicking any category
 * or product below opens it in the hero rail. Cart/checkout
 * plumbing is unchanged (demo until Phase E).
 */
export default function HomePage() {
  return (
    <CatalogProvider>
    <ShopProvider>
      <div className="min-h-screen bg-[#0B2E21] text-[#F7F3EA]">
        <HomeExperience>
          <HomeBelow />
        </HomeExperience>
        <BagPopup />
      </div>
    </ShopProvider>
    </CatalogProvider>
  );
}
