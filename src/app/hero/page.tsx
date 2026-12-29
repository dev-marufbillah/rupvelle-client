import type { Metadata } from "next";
import HomeExperience from "@/components/home/HomeExperience";
import RailCollection from "@/components/home/RailCollection";
import BagPopup from "@/components/hero/BagPopup";
import { ShopProvider } from "@/store/shop-context";

export const metadata: Metadata = {
  title: "RUPVELLE — The Rail",
  description:
    "RUPVELLE hanging-rail boutique: garments on wooden hangers against a deep-green botanical wall — pick a colourway, choose a size, add it to your Rupvelle bag.",
};

/**
 * Standalone rail experience (/hero) — the reference-video
 * entrance and journey, full-screen.
 */
export default function HeroPage() {
  return (
    <ShopProvider>
      <div className="bg-[#0B2E21]">
        <HomeExperience>
          <main>
            <RailCollection />
          </main>
        </HomeExperience>
        <BagPopup />
      </div>
    </ShopProvider>
  );
}
