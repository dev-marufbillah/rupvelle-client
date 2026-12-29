import type { Metadata } from "next";
import RailShowcase from "@/components/hero/RailShowcase";
import BagPopup from "@/components/hero/BagPopup";
import { ShopProvider } from "@/store/shop-context";

export const metadata: Metadata = {
  title: "RUPVELLE — The Rail",
  description:
    "RUPVELLE hanging-rail showcase: garments on hangers against a deep-green botanical wall — pick a colour, a size, and add it to your bag.",
};

/**
 * Standalone showcase page (/hero) — the reference-video experience
 * full-screen: brass rail, swaying garment on a hanger, giant
 * category word, colour swatches, size pills, and the maroon
 * Rupvelle bag rising from the bottom on Add to bag.
 */
export default function HeroPage() {
  return (
    <ShopProvider>
      <main className="bg-[#0B2E21]">
        <RailShowcase />
      </main>
      <BagPopup />
    </ShopProvider>
  );
}
