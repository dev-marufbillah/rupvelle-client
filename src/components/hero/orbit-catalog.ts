/**
 * RUPVELLE orbit-hero catalog (standalone /hero page).
 *
 * Categories switch the whole stage: Women (the five sets from
 * hero-sets.ts), Men, Jewellery, Shoes and Bags. All prices are
 * Demo BDT data written for Rupvelle. Model photography: the owner
 * will add transparent full-body photos under /images/models/
 * (model-1…5.png for Women, model-men-1…5.png for Men); until then
 * each item's editorial poster is the placeholder. Accessory items
 * use close-up worn photography (posterSrc, object-cover).
 */

import type { DemoProduct } from "@/data/demo-products";
import { HERO_SETS } from "./hero-sets";

export type OrbitCategoryId = "women" | "men" | "jewellery" | "shoes" | "bags";

export interface OrbitItem {
  id: string;
  name: string;
  description: string;
  price: number;
  pieces: { label: string; priceBdt: number }[];
  /** Owner-supplied transparent photo; falls back to posterSrc. */
  photoSrc: string;
  photoAlt: string;
  /** Card thumbnail + placeholder main photo. */
  posterSrc: string;
  photoFit: "contain" | "cover";
  backdrop: [string, string];
  dot: string;
  colorName: string;
  audience: "women" | "men";
  sizes: string[];
  colors: { name: string; hex: string }[];
  /** Details-view zoom focal point (% of the model frame) + amount. */
  detailFocus: { x: number; y: number; scale: number };
}

export interface OrbitCategory {
  id: OrbitCategoryId;
  label: string;
  items: OrbitItem[];
}

const WOMEN_SIZES = ["S", "M", "L", "XL"];
const MEN_SIZES = ["M", "L", "XL", "XXL"];
const JEWELLERY_BACKDROP: [string, string] = ["#F1E9DC", "#E2D2B8"];

const womenItems: OrbitItem[] = HERO_SETS.map((s) => ({
  id: s.id,
  name: s.name,
  description: s.description,
  price: s.price,
  pieces: s.pieces,
  photoSrc: s.photoSrc,
  photoAlt: s.photoAlt,
  posterSrc: s.posterSrc,
  photoFit: "contain",
  backdrop: [s.bgFrom, s.bgTo],
  dot: s.dot,
  colorName: s.colorName,
  audience: "women",
  sizes: WOMEN_SIZES,
  colors: [
    { name: s.colorName, hex: s.dot },
    { name: "Ivory", hex: "#F8F5EF" },
    { name: "Charcoal", hex: "#252321" },
  ],
  detailFocus: { x: 50, y: 42, scale: 2.1 },
}));

const menItems: OrbitItem[] = [
  {
    id: "panjabi",
    name: "Ivory Embroidered Panjabi",
    description: "Festive ivory cotton panjabi with delicate gold embroidery — made for Eid evenings.",
    price: 3850,
    pieces: [
      { label: "Ivory embroidered panjabi", priceBdt: 3250 },
      { label: "Cotton pajama", priceBdt: 600 },
    ],
    photoSrc: "/images/models/model-men-1.png",
    photoAlt: "Model wearing the Ivory Embroidered Panjabi set",
    posterSrc: "/images/men-panjabi.jpg",
    photoFit: "contain",
    backdrop: ["#EFE7D8", "#E0D2B8"],
    dot: "#C6A15B",
    colorName: "Ivory",
    audience: "men",
    sizes: MEN_SIZES,
    colors: [
      { name: "Ivory", hex: "#F8F5EF" },
      { name: "Deep Maroon", hex: "#4A1428" },
      { name: "Charcoal", hex: "#252321" },
    ],
    detailFocus: { x: 50, y: 38, scale: 2.2 },
  },
  {
    id: "shirt",
    name: "Charcoal Premium Shirt",
    description: "A breathable premium cotton shirt that moves from office hours to evening plans.",
    price: 1950,
    pieces: [
      { label: "Premium cotton shirt", priceBdt: 1650 },
      { label: "Cufflink set", priceBdt: 300 },
    ],
    photoSrc: "/images/models/model-men-2.png",
    photoAlt: "Model wearing the Charcoal Premium Shirt set",
    posterSrc: "/images/men-shirt.jpg",
    photoFit: "contain",
    backdrop: ["#DCE2EA", "#B7C3D4"],
    dot: "#5B6B82",
    colorName: "Charcoal",
    audience: "men",
    sizes: MEN_SIZES,
    colors: [
      { name: "Charcoal", hex: "#252321" },
      { name: "Navy", hex: "#1F2A44" },
      { name: "White", hex: "#FFFFFF" },
    ],
    detailFocus: { x: 50, y: 42, scale: 2.1 },
  },
  {
    id: "polo",
    name: "Maroon Knit Polo",
    description: "Fine-knit maroon polo with a soft structured collar — relaxed, polished ease.",
    price: 1650,
    pieces: [
      { label: "Maroon knit polo", priceBdt: 1250 },
      { label: "Leather belt", priceBdt: 400 },
    ],
    photoSrc: "/images/models/model-men-3.png",
    photoAlt: "Model wearing the Maroon Knit Polo set",
    posterSrc: "/images/men-polo.jpg",
    photoFit: "contain",
    backdrop: ["#EBDCD4", "#D8BBA9"],
    dot: "#7A2E3F",
    colorName: "Maroon",
    audience: "men",
    sizes: MEN_SIZES,
    colors: [
      { name: "Maroon", hex: "#4A1428" },
      { name: "Olive", hex: "#5B6236" },
      { name: "Beige", hex: "#E8DED0" },
    ],
    detailFocus: { x: 50, y: 40, scale: 2.1 },
  },
  {
    id: "blazer",
    name: "Navy Blazer Set",
    description: "A tailored navy blazer with crisp white shirt and charcoal trousers — boardroom ready.",
    price: 6450,
    pieces: [
      { label: "Tailored navy blazer", priceBdt: 4200 },
      { label: "Crisp white shirt", priceBdt: 1350 },
      { label: "Charcoal trousers", priceBdt: 900 },
    ],
    photoSrc: "/images/models/model-men-4.png",
    photoAlt: "Model wearing the Navy Blazer Set",
    posterSrc: "/images/men-blazer.jpg",
    photoFit: "contain",
    backdrop: ["#DBE2EA", "#B4C4D8"],
    dot: "#33465E",
    colorName: "Navy",
    audience: "men",
    sizes: MEN_SIZES,
    colors: [
      { name: "Navy", hex: "#1F2A44" },
      { name: "Charcoal", hex: "#252321" },
      { name: "Sky Blue", hex: "#A8C3CF" },
    ],
    detailFocus: { x: 50, y: 44, scale: 2.0 },
  },
  {
    id: "kurta",
    name: "Sage Kurta Set",
    description: "A calm sage kurta with fine embroidery, paired with a classic white pajama.",
    price: 2950,
    pieces: [
      { label: "Sage embroidered kurta", priceBdt: 2200 },
      { label: "Cotton pajama", priceBdt: 750 },
    ],
    photoSrc: "/images/models/model-men-5.png",
    photoAlt: "Model wearing the Sage Kurta Set",
    posterSrc: "/images/men-kurta.jpg",
    photoFit: "contain",
    backdrop: ["#E4EBDB", "#C4D6B4"],
    dot: "#7BA05B",
    colorName: "Sage",
    audience: "men",
    sizes: MEN_SIZES,
    colors: [
      { name: "Sage", hex: "#9CAF88" },
      { name: "Ivory", hex: "#F8F5EF" },
      { name: "Powder Blue", hex: "#A8C3CF" },
    ],
    detailFocus: { x: 50, y: 40, scale: 2.1 },
  },
];

const jewelleryItems: OrbitItem[] = [
  {
    id: "necklace",
    name: "Gold Pendant Necklace",
    description: "A fine gold pendant on a delicate chain — everyday grace, evening ready.",
    price: 4850,
    pieces: [{ label: "Gold pendant necklace", priceBdt: 4850 }],
    photoSrc: "/images/models/model-jewellery-1.png",
    photoAlt: "Gold pendant necklace worn at the neck",
    posterSrc: "/images/jewellery-necklace.jpg",
    photoFit: "cover",
    backdrop: JEWELLERY_BACKDROP,
    dot: "#C6A15B",
    colorName: "Gold",
    audience: "women",
    sizes: ["Free Size"],
    colors: [
      { name: "Gold", hex: "#C6A15B" },
      { name: "Rose Gold", hex: "#B76E79" },
      { name: "Silver", hex: "#C9CDD2" },
    ],
    detailFocus: { x: 50, y: 34, scale: 1.9 },
  },
  {
    id: "earrings",
    name: "Pearl Drop Earrings",
    description: "Soft pearl drops that catch the light with every turn of your head.",
    price: 2450,
    pieces: [{ label: "Pearl drop earrings", priceBdt: 2450 }],
    photoSrc: "/images/models/model-jewellery-2.png",
    photoAlt: "Pearl drop earring worn at the ear",
    posterSrc: "/images/jewellery-earrings.jpg",
    photoFit: "cover",
    backdrop: ["#F3ECE0", "#E6D8C4"],
    dot: "#D8CBB2",
    colorName: "Pearl White",
    audience: "women",
    sizes: ["Free Size"],
    colors: [
      { name: "Pearl White", hex: "#F5F0E4" },
      { name: "Gold", hex: "#C6A15B" },
    ],
    detailFocus: { x: 56, y: 30, scale: 2.0 },
  },
  {
    id: "bangle",
    name: "Gold Bangle Set",
    description: "A stack of polished gold bangles — worn together, made to be noticed.",
    price: 3250,
    pieces: [{ label: "Gold bangle set", priceBdt: 3250 }],
    photoSrc: "/images/models/model-jewellery-3.png",
    photoAlt: "Stacked gold bangles worn at the wrist",
    posterSrc: "/images/jewellery-bangle.jpg",
    photoFit: "cover",
    backdrop: JEWELLERY_BACKDROP,
    dot: "#C6A15B",
    colorName: "Gold",
    audience: "women",
    sizes: ["Free Size"],
    colors: [
      { name: "Gold", hex: "#C6A15B" },
      { name: "Antique Gold", hex: "#8C6A3F" },
    ],
    detailFocus: { x: 48, y: 52, scale: 1.9 },
  },
  {
    id: "ring",
    name: "Solitaire Ring",
    description: "A single brilliant solitaire on a slender band — quiet, unforgettable.",
    price: 5950,
    pieces: [{ label: "Solitaire ring", priceBdt: 5950 }],
    photoSrc: "/images/models/model-jewellery-4.png",
    photoAlt: "Solitaire ring worn on the hand",
    posterSrc: "/images/jewellery-ring.jpg",
    photoFit: "cover",
    backdrop: ["#EFE9E2", "#DCD2C6"],
    dot: "#C9CDD2",
    colorName: "Silver",
    audience: "women",
    sizes: ["Free Size"],
    colors: [
      { name: "Silver", hex: "#C9CDD2" },
      { name: "Gold", hex: "#C6A15B" },
      { name: "Rose Gold", hex: "#B76E79" },
    ],
    detailFocus: { x: 50, y: 48, scale: 2.0 },
  },
];

const SHOE_SIZES = ["36", "37", "38", "39", "40"];
const shoesItems: OrbitItem[] = [
  {
    id: "heels",
    name: "Classic Red Heels",
    description: "Pointed deep-red heels with a cushioned sole — made for long, graceful evenings.",
    price: 3450,
    pieces: [{ label: "Classic red heels", priceBdt: 3450 }],
    photoSrc: "/images/models/model-shoes-1.png",
    photoAlt: "Classic red heels being worn",
    posterSrc: "/images/shoes-heels.jpg",
    photoFit: "cover",
    backdrop: ["#EFE3E0", "#DFC9C4"],
    dot: "#A31621",
    colorName: "Deep Red",
    audience: "women",
    sizes: SHOE_SIZES,
    colors: [
      { name: "Deep Red", hex: "#A31621" },
      { name: "Black", hex: "#252321" },
      { name: "Nude", hex: "#D9BBA3" },
    ],
    detailFocus: { x: 50, y: 72, scale: 1.8 },
  },
  {
    id: "sneakers",
    name: "White Leather Sneakers",
    description: "Minimal white leather sneakers that pair with everything you own.",
    price: 2850,
    pieces: [{ label: "White leather sneakers", priceBdt: 2850 }],
    photoSrc: "/images/models/model-shoes-2.png",
    photoAlt: "White leather sneakers being worn",
    posterSrc: "/images/shoes-sneakers.jpg",
    photoFit: "cover",
    backdrop: ["#E9ECEF", "#D3DAE0"],
    dot: "#8A99A8",
    colorName: "White",
    audience: "women",
    sizes: SHOE_SIZES,
    colors: [
      { name: "White", hex: "#F8F8F6" },
      { name: "Sage", hex: "#9CAF88" },
    ],
    detailFocus: { x: 50, y: 74, scale: 1.8 },
  },
  {
    id: "loafers",
    name: "Tan Leather Loafers",
    description: "Hand-finished tan loafers — boardroom polish, weekend ease.",
    price: 3950,
    pieces: [{ label: "Tan leather loafers", priceBdt: 3950 }],
    photoSrc: "/images/models/model-shoes-3.png",
    photoAlt: "Tan leather loafers being worn",
    posterSrc: "/images/shoes-loafers.jpg",
    photoFit: "cover",
    backdrop: ["#EDE6DA", "#D8CBB2"],
    dot: "#A9805A",
    colorName: "Tan",
    audience: "men",
    sizes: ["40", "41", "42", "43", "44"],
    colors: [
      { name: "Tan", hex: "#B08D5F" },
      { name: "Black", hex: "#252321" },
    ],
    detailFocus: { x: 50, y: 72, scale: 1.8 },
  },
];

const bagsItems: OrbitItem[] = [
  {
    id: "tote",
    name: "Structured Leather Tote",
    description: "A structured tan tote that carries the day — laptop, layers and all.",
    price: 4250,
    pieces: [{ label: "Structured leather tote", priceBdt: 4250 }],
    photoSrc: "/images/models/model-bags-1.png",
    photoAlt: "Structured tan leather tote bag being carried",
    posterSrc: "/images/bags-tote.jpg",
    photoFit: "cover",
    backdrop: ["#F0E7D8", "#DFCDB2"],
    dot: "#A9805A",
    colorName: "Tan",
    audience: "women",
    sizes: ["Free Size"],
    colors: [
      { name: "Tan", hex: "#B08D5F" },
      { name: "Black", hex: "#252321" },
      { name: "Cream", hex: "#EFE6D4" },
    ],
    detailFocus: { x: 50, y: 58, scale: 1.7 },
  },
  {
    id: "clutch",
    name: "Gold-Frame Evening Clutch",
    description: "A gold-frame clutch for evenings — compact, polished, unmistakable.",
    price: 2950,
    pieces: [{ label: "Gold-frame evening clutch", priceBdt: 2950 }],
    photoSrc: "/images/models/model-bags-2.png",
    photoAlt: "Gold-frame evening clutch being carried",
    posterSrc: "/images/bags-clutch.jpg",
    photoFit: "cover",
    backdrop: ["#F6DFDA", "#EBC6C0"],
    dot: "#8E2A3C",
    colorName: "Deep Red",
    audience: "women",
    sizes: ["Free Size"],
    colors: [
      { name: "Deep Red", hex: "#8E2A3C" },
      { name: "Gold", hex: "#C6A15B" },
      { name: "Black", hex: "#252321" },
    ],
    detailFocus: { x: 48, y: 55, scale: 1.8 },
  },
  {
    id: "crossbody",
    name: "Everyday Crossbody Bag",
    description: "A hands-free tan crossbody in soft leather — for markets to meetings.",
    price: 3350,
    pieces: [{ label: "Everyday crossbody bag", priceBdt: 3350 }],
    photoSrc: "/images/models/model-bags-3.png",
    photoAlt: "Tan crossbody bag being worn",
    posterSrc: "/images/bags-crossbody.jpg",
    photoFit: "cover",
    backdrop: ["#E3EDDA", "#CBDFC0"],
    dot: "#7BA05B",
    colorName: "Tan",
    audience: "women",
    sizes: ["Free Size"],
    colors: [
      { name: "Tan", hex: "#B08D5F" },
      { name: "Black", hex: "#252321" },
      { name: "Sage", hex: "#9CAF88" },
    ],
    detailFocus: { x: 50, y: 55, scale: 1.7 },
  },
];

export const ORBIT_CATEGORIES: OrbitCategory[] = [
  { id: "women", label: "Women", items: womenItems },
  { id: "men", label: "Men", items: menItems },
  { id: "jewellery", label: "Jewellery", items: jewelleryItems },
  { id: "shoes", label: "Shoes", items: shoesItems },
  { id: "bags", label: "Bags", items: bagsItems },
];

/** An orbit item as a (Demo) cart product, so Add to Bag is real. */
export function orbitItemDemoProduct(
  category: OrbitCategory,
  item: OrbitItem,
): DemoProduct {
  return {
    id: "orbit-" + category.id + "-" + item.id,
    name: item.name,
    nameBn: item.name,
    audience: item.audience,
    category: category.label,
    priceBdt: item.price,
    image: item.posterSrc,
    imageAlt: item.photoAlt,
    sizes: item.sizes,
    colors: item.colors,
    description: item.description + " (Demo পণ্য)",
  };
}

export const ORBIT_PRODUCTS: DemoProduct[] = ORBIT_CATEGORIES.flatMap((c) =>
  c.items.map((item) => orbitItemDemoProduct(c, item)),
);

/** Short uppercase label for orbit cards (last word, e.g. "SKY",
 * "PANJABI", "NECKLACE") — always fits the small card. */
export function orbitItemShortLabel(item: OrbitItem): string {
  const clean = item.name.replace(/^The /, "").replace(/ Set$/, "");
  if (/crossbody/i.test(clean)) return "CROSSBODY";
  const words = clean.split(/\s+/);
  return (words[words.length - 1] ?? clean).toUpperCase();
}
