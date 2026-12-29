/**
 * RUPVELLE hanging-rail stops — the six garments from the owner's
 * reference video, in the video's rail order (DRESS → SKIRT → SHIRT →
 * JACKET → SLIP → TOP). Each stop carries its own demo product so
 * Add-to-bag / Your Bag stay real (Demo catalog until Phase E).
 *
 * Garment imagery: photographic empty garments on hangers
 * (public/images/garments/), each with three colourways matching the
 * swatches shown in the video. Prices are Rupvelle's own Demo BDT.
 */

import type { DemoProduct } from "./demo-products";

export interface RailStop {
  id: string;
  /** Giant word shown behind the garment (video behaviour). */
  word: string;
  garment: string;
  product: DemoProduct;
  descriptor: string;
}

const SIZES = ["S", "M", "L", "XL"];

function stop(
  id: string,
  word: string,
  garment: string,
  audience: "women" | "men",
  category: string,
  name: string,
  nameBn: string,
  priceBdt: number,
  descriptor: string,
  colors: { name: string; hex: string }[],
  imageAlt: string,
): RailStop {
  return {
    id,
    word,
    garment,
    descriptor,
    product: {
      id: "rail-" + id,
      name,
      nameBn,
      audience,
      category,
      priceBdt,
      image: "/images/garments/" + garment + "-0.webp",
      imageAlt,
      sizes: SIZES,
      colors,
      description: descriptor + " (Demo পণ্য)",
    },
  };
}

export const RAIL_STOPS: RailStop[] = [
  stop(
    "dress",
    "DRESS",
    "dress",
    "women",
    "Dresses",
    "Flared Satin Midi Dress",
    "ফ্লেয়ার্ড স্যাটিন মিডি ড্রেস",
    4850,
    "Flowing satin with a softly fitted waist",
    [
      { name: "Dusty Mauve", hex: "#A9717F" },
      { name: "Magenta", hex: "#C2185B" },
      { name: "Plum", hex: "#7B2D52" },
    ],
    "Sleeveless dusty mauve satin midi dress with a flared skirt hanging on a wooden hanger",
  ),
  stop(
    "skirt",
    "SKIRT",
    "skirt",
    "women",
    "Skirts",
    "Satin Flared Skirt",
    "স্যাটিন ফ্লেয়ার্ড স্কার্ট",
    2950,
    "Liquid-sheen pleats that sway as you move",
    [
      { name: "Antique Gold", hex: "#C9A15B" },
      { name: "Magenta", hex: "#B3125F" },
      { name: "Terracotta", hex: "#C0664A" },
    ],
    "Gold-tan satin pleated flared midi skirt hanging on a wooden hanger",
  ),
  stop(
    "shirt",
    "SHIRT",
    "shirt",
    "men",
    "Shirts",
    "Relaxed Button Shirt",
    "রিল্যাক্সড বাটন শার্ট",
    2450,
    "Easy drape in breathable polished cotton",
    [
      { name: "Ivory", hex: "#F3EDE2" },
      { name: "Sand", hex: "#D8C3A5" },
      { name: "Blush", hex: "#E3B7B4" },
    ],
    "Cream ivory relaxed long-sleeve button shirt hanging on a wooden hanger",
  ),
  stop(
    "jacket",
    "JACKET",
    "jacket",
    "men",
    "Jackets",
    "Zip-Front Jacket",
    "জিপ-ফ্রন্ট জ্যাকেট",
    4850,
    "Clean zip front with a smooth matte finish",
    [
      { name: "Taupe", hex: "#8A7663" },
      { name: "Plum", hex: "#74304E" },
      { name: "Rust", hex: "#B0623F" },
    ],
    "Taupe-brown zip-front jacket with long sleeves hanging on a wooden hanger",
  ),
  stop(
    "slip",
    "SLIP",
    "slip",
    "women",
    "Dresses",
    "Satin Slip Dress",
    "স্যাটিন স্লিপ ড্রেস",
    3850,
    "Bias-cut satin that skims the body",
    [
      { name: "Blush", hex: "#E8BFC0" },
      { name: "Champagne", hex: "#E5CE8F" },
      { name: "Rosewood", hex: "#B76E79" },
    ],
    "Blush pink satin slip dress with thin straps hanging on a wooden hanger",
  ),
  stop(
    "top",
    "TOP",
    "top",
    "women",
    "Tops",
    "Satin V-Neck Top",
    "স্যাটিন ভি-নেক টপ",
    1950,
    "Fluid V-neck with a soft satin sheen",
    [
      { name: "Terracotta", hex: "#C0664A" },
      { name: "Magenta", hex: "#B3125F" },
      { name: "Antique Gold", hex: "#C9A15B" },
    ],
    "Rust terracotta satin sleeveless V-neck top hanging on a wooden hanger",
  ),
];

export const RAIL_PRODUCTS: DemoProduct[] = RAIL_STOPS.map((s) => s.product);

export function railGarmentSrc(garment: string, colorIndex: number): string {
  return "/images/garments/" + garment + "-" + colorIndex + ".webp";
}
