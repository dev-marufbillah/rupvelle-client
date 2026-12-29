import type { Metadata } from "next";
import OrbitHero from "@/components/hero/OrbitHero";
import CartDrawer from "@/components/shop/CartDrawer";
import { ShopProvider } from "@/store/shop-context";

export const metadata: Metadata = {
  title: "One Grace. Five Moods.",
  description:
    "RUPVELLE interactive outfit switcher — one tap changes the whole look. Demo preview.",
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
      <CartDrawer />
    </ShopProvider>
  );
}
