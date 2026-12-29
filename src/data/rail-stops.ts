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
  sizes: string[] = SIZES,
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
      sizes,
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

/**
 * Clothing collections that open on the hanging rail. Every stop is
 * a real empty garment on a hanger (public/images/garments/) — the
 * hero shows clothes only. Women/Men garments are clothing-only
 * product photos cut out the same way as the signature six.
 */
const MEN_SIZES = ["M", "L", "XL", "XXL"];

export const WOMEN_STOPS: RailStop[] = [
  stop(
    "w-kurti",
    "KURTI",
    "w-kurti",
    "women",
    "Kurtis",
    "Block-Print Kurti",
    "ব্লক-প্রিন্ট কুর্তি",
    2850,
    "Terracotta block print with a hand-stitched neckline",
    [
      { name: "Terracotta", hex: "#C0664A" },
      { name: "Marigold", hex: "#C99A45" },
      { name: "Rosewood", hex: "#A85D68" },
    ],
    "Terracotta block-print cotton kurti with cream embroidery hanging on a wooden hanger",
  ),
  stop(
    "w-gown",
    "GOWN",
    "w-gown",
    "women",
    "Dresses",
    "Sage Pleated Gown",
    "সেজ প্লিটেড গাউন",
    5450,
    "Sage pleats that fall in one long line",
    [
      { name: "Sage", hex: "#9CAF88" },
      { name: "Dusty Rose", hex: "#C99A9C" },
      { name: "Slate", hex: "#7C8DA6" },
    ],
    "Sage green pleated cowl-neck evening gown hanging on a wooden hanger",
  ),
  stop(
    "w-blouse",
    "BLOUSE",
    "w-blouse",
    "women",
    "Tops",
    "Sequin Evening Blouse",
    "সিকুইন ইভনিং ব্লাউজ",
    2450,
    "Hand-set sequins over deep maroon silk",
    [
      { name: "Maroon", hex: "#6E1423" },
      { name: "Rust", hex: "#B0623F" },
      { name: "Plum", hex: "#74304E" },
    ],
    "Deep maroon sequin-embellished evening blouse hanging on a wooden hanger",
  ),
  stop(
    "w-blazer",
    "BLAZER",
    "w-blazer",
    "women",
    "Blazers",
    "Sand Linen Blazer",
    "স্যান্ড লিনেন ব্লেজার",
    4850,
    "Softly tailored sand linen with clean lapels",
    [
      { name: "Sand", hex: "#D8C3A5" },
      { name: "Taupe", hex: "#8A7663" },
      { name: "Stone", hex: "#A8A29E" },
    ],
    "Sand-beige tailored women's linen blazer hanging on a wooden hanger",
  ),
  stop(
    "w-skirt",
    "SKIRT",
    "w-skirt",
    "women",
    "Skirts",
    "Indigo Block-Print Skirt",
    "ইন্ডিগো ব্লক-প্রিন্ট স্কার্ট",
    2950,
    "Indigo block print on flowing pleated cotton",
    [
      { name: "Indigo", hex: "#2E4057" },
      { name: "Violet", hex: "#5B4A8A" },
      { name: "Teal", hex: "#177E7E" },
    ],
    "Indigo blue block-print flared cotton skirt hanging by its waistband on a hanger",
  ),
];

export const MEN_STOPS: RailStop[] = [
  stop(
    "m-panjabi",
    "PANJABI",
    "m-panjabi",
    "men",
    "Panjabi",
    "Ivory Embroidered Panjabi",
    "আইভরি এমব্রয়ডার্ড পাঞ্জাবি",
    3850,
    "Ivory cotton with delicate gold embroidery",
    [
      { name: "Ivory", hex: "#F3EDE2" },
      { name: "Sand", hex: "#D8C3A5" },
      { name: "Blush", hex: "#E3B7B4" },
    ],
    "Ivory men's panjabi with gold embroidery at the neckline hanging on a wooden hanger",
    MEN_SIZES,
  ),
  stop(
    "m-kurta",
    "KURTA",
    "m-kurta",
    "men",
    "Kurtas",
    "Olive Cotton Kurta",
    "অলিভ কটন কুর্তা",
    2950,
    "Olive cotton with wooden buttons",
    [
      { name: "Olive", hex: "#7A7A52" },
      { name: "Rust", hex: "#B0623F" },
      { name: "Slate", hex: "#64748B" },
    ],
    "Olive green men's cotton kurta with wooden buttons hanging on a wooden hanger",
    MEN_SIZES,
  ),
  stop(
    "m-shirt",
    "SHIRT",
    "m-shirt",
    "men",
    "Shirts",
    "Oxford Button-Down Shirt",
    "অক্সফোর্ড বাটন-ডাউন শার্ট",
    1950,
    "Crisp sky-blue oxford with a button-down collar",
    [
      { name: "Sky Blue", hex: "#A8C3E0" },
      { name: "Periwinkle", hex: "#8A7FC7" },
      { name: "Mint", hex: "#7FC7B8" },
    ],
    "Sky-blue men's oxford button-down shirt hanging on a wooden hanger",
    MEN_SIZES,
  ),
  stop(
    "m-blazer",
    "BLAZER",
    "m-blazer",
    "men",
    "Blazers",
    "Charcoal Slim Blazer",
    "চারকোল স্লিম ব্লেজার",
    6450,
    "Charcoal slim tailoring with a matte finish",
    [
      { name: "Charcoal", hex: "#3A3A3C" },
      { name: "Navy", hex: "#232B3D" },
      { name: "Espresso", hex: "#4A3428" },
    ],
    "Charcoal grey men's slim-fit blazer hanging on a wooden hanger",
    MEN_SIZES,
  ),
  stop(
    "m-polo",
    "POLO",
    "m-polo",
    "men",
    "Polos",
    "Stone Linen Polo",
    "স্টোন লিনেন পোলো",
    1650,
    "Breezy stone linen with a relaxed collar",
    [
      { name: "Stone", hex: "#CBBFA5" },
      { name: "Sand", hex: "#D8C3A5" },
      { name: "Olive", hex: "#A3A380" },
    ],
    "Stone-beige men's linen polo shirt hanging on a wooden hanger",
    MEN_SIZES,
  ),
];

export interface RailCollectionDef {
  id: string;
  label: string;
  stops: RailStop[];
}

export const COLLECTIONS: RailCollectionDef[] = [
  { id: "signature", label: "Signature Rail", stops: RAIL_STOPS },
  { id: "women", label: "Women", stops: WOMEN_STOPS },
  { id: "men", label: "Men", stops: MEN_STOPS },
];

export function collectionById(id: string): RailCollectionDef {
  const found = COLLECTIONS.find((c) => c.id === id);
  if (found) return found;
  return COLLECTIONS[0] as RailCollectionDef;
}

export const RAIL_PRODUCTS: DemoProduct[] = [
  ...RAIL_STOPS,
  ...WOMEN_STOPS,
  ...MEN_STOPS,
].map((s) => s.product);

export function railGarmentSrc(garment: string, colorIndex: number): string {
  return "/images/garments/" + garment + "-" + colorIndex + ".webp";
}
