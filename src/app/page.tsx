import SiteHeader from "@/components/layout/SiteHeader";
import RailShowcase from "@/components/hero/RailShowcase";
import HomeSections from "@/components/home/HomeSections";
import BagPopup from "@/components/hero/BagPopup";
import { ShopProvider } from "@/store/shop-context";

/**
 * RUPVELLE homepage — redesigned from the owner's reference video
 * (deep-green botanical "hanging rail" boutique): hanging-garment
 * showcase hero, camera-pan Collection rail, then the shop sections
 * in the same palette. E-commerce state (products, cart, wishlist)
 * is unchanged — it all lives in the shop context / demo catalog
 * until the server API (Phase E) takes over.
 */
export default function HomePage() {
  return (
    <ShopProvider>
      <div id="top" className="min-h-screen bg-[#0B2E21] text-[#F7F3EA]">
        <SiteHeader />
        <main>
          <RailShowcase embedded />
          <HomeSections />
        </main>
        <BagPopup />
      </div>
    </ShopProvider>
  );
}
