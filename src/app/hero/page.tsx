import type { Metadata } from "next";
import HomeExperience from "@/components/home/HomeExperience";
import HomeBelow from "@/components/home/HomeBelow";
import BagPopup from "@/components/hero/BagPopup";
import { ShopProvider } from "@/store/shop-context";
import { CatalogProvider } from "@/store/catalog-context";

export const metadata: Metadata = {
  title: "RUPVELLE — The Rail",
  description:
    "RUPVELLE hanging-rail boutique: garments on wooden hangers against a deep-green botanical wall — pick a colourway, choose a size, add it to your Rupvelle bag. Categories and the full shop below.",
};

/**
 * Standalone rail experience (/hero) — curtain entrance, rail
 * journey, Collection, categories and shop below.
 */
export default function HeroPage() {
  return (
    <CatalogProvider>
    <ShopProvider>
      <div className="bg-[#0B2E21]">
        <HomeExperience>
          <HomeBelow />
        </HomeExperience>
        <BagPopup />
      </div>
    </ShopProvider>
    </CatalogProvider>
  );
}
