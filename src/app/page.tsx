import SiteHeader from "@/components/layout/SiteHeader";
import HeroSection from "@/components/hero/HeroSection";
import HomeSections, { ShopToast } from "@/components/home/HomeSections";
import CartDrawer from "@/components/shop/CartDrawer";
import { ShopProvider } from "@/store/shop-context";

/**
 * RUPVELLE homepage (Phase B): 3D hero + collections + demo shop +
 * editorial campaign + promo + brand story + newsletter + footer.
 *
 * Shop products are DEMO samples (badged on every card). Real catalog,
 * checkout and orders activate when the server API + MongoDB (Phase E)
 * is connected.
 */
export default function HomePage() {
  return (
    <ShopProvider>
      <div id="top" className="min-h-screen bg-ivory">
        <SiteHeader />
        <main>
          <HeroSection />
          <HomeSections />
        </main>
        <CartDrawer />
        <ShopToast />
      </div>
    </ShopProvider>
  );
}
