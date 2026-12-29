import Image from "next/image";
import HomeExperience from "@/components/home/HomeExperience";
import RailCollection from "@/components/home/RailCollection";
import BagPopup from "@/components/hero/BagPopup";
import { ShopProvider } from "@/store/shop-context";

/**
 * RUPVELLE homepage — rebuilt exactly from the owner's reference
 * video: maroon satin curtain entrance → hanging-rail journey
 * (scroll-driven camera along the rail, colourway swatches,
 * Add-to-bag with the maroon Rupvelle bag pop) → closing wide
 * Collection shot. The previous layout/sections are gone; cart,
 * wishlist state and demo checkout plumbing are unchanged.
 */
export default function HomePage() {
  return (
    <ShopProvider>
      <div className="min-h-screen bg-[#0B2E21] text-[#F7F3EA]">
        <HomeExperience>
          <main>
            <RailCollection />
          </main>
          <footer className="border-t border-white/10 bg-[#04180F]">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-7 lg:px-12">
              <Image
                src="/images/logo-lockup.png"
                alt="RUPVELLE — Wear Your Grace"
                width={1100}
                height={924}
                className="h-11 w-auto"
              />
              <p className="text-[11px] font-semibold tracking-[0.14em] text-[#F7F3EA]/50">
                © 2026 RUPVELLE · RUPVELLE.COM · DEMO PREVIEW
              </p>
            </div>
          </footer>
        </HomeExperience>
        <BagPopup />
      </div>
    </ShopProvider>
  );
}
