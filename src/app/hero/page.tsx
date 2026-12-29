import type { Metadata } from "next";
import OrbitHero from "@/components/hero/OrbitHero";
import BagPopup from "@/components/hero/BagPopup";
import { ShopProvider } from "@/store/shop-context";

export const metadata: Metadata = {
  title: "One Grace. Five Moods.",
  description:
    "RUPVELLE interactive outfit switcher — categories, orbit try-on flights, zoom details and bag. Demo preview.",
};

/**
 * Standalone hero-only page (no navbar, no other sections) so the
 * orbit-carousel hero can be reviewed on its own. The main homepage
 * at "/" is unchanged.
 */
export default function HeroPage() {
  return (
    <ShopProvider>
      <OrbitHero />
      <BagPopup />
    </ShopProvider>
  );
}
