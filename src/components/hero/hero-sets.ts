/**
 * RUPVELLE "One Grace. Five Moods." hero sets.
 *
 * Inspired by the reference the project owner provided (outfit sets
 * that switch the whole look + backdrop colour in one tap, selected
 * from small cards orbiting the model). Each set is a separate CC0
 * mint.gg model (see docs/ASSETS.md) — different garments, same model
 * family. All GLBs are Draco-compressed. All copy/prices here are
 * Rupvelle's own Demo data.
 */

import type { DemoProduct } from "@/data/demo-products";

export interface HeroPiece {
  label: string;
  priceBdt: number;
}

export interface HeroSet {
  id: string;
  name: string;
  modelUrl: string;
  posterSrc: string;
  posterAlt: string;
  /** Owner-supplied transparent model photo (falls back to posterSrc). */
  photoSrc: string;
  photoAlt: string;
  /** CSS gradient stops for the stage backdrop (light pastels). */
  bgFrom: string;
  bgTo: string;
  /** Selector dot / accent colour. */
  dot: string;
  /** Colour name used as the default cart variant. */
  colorName: string;
  /** Total set price in BDT (matches the sum of pieces). Demo data. */
  price: number;
  /** One-line Rupvelle-written description shown under the set name. */
  description: string;
  /** Individual pieces shown in the "Now Wearing" card. */
  pieces: HeroPiece[];
}

export const HERO_SETS: HeroSet[] = [
  {
    id: "sky",
    name: "The Sky Set",
    modelUrl: "/models/set-sky.glb",
    posterSrc: "/images/sky-poster.jpg",
    posterAlt: "Model wearing a sky-blue embroidered long kurta with ivory trousers against a pale blue backdrop",
    photoSrc: "/images/models/model-1.png",
    photoAlt: "Model wearing the Sky set — tailored black blazer, sky-wash denim jeans and a crisp white tee",
    bgFrom: "#D7E3EA",
    bgTo: "#B9CBD6",
    dot: "#7FA3B8",
    colorName: "Sky Blue",
    price: 4850,
    description: "A tailored black blazer, sky-wash denim and a crisp white tee — city polish, Rupvelle style.",
    pieces: [
      { label: "Tailored black blazer", priceBdt: 2450 },
      { label: "Sky-wash denim jeans", priceBdt: 1850 },
      { label: "Crisp white tee", priceBdt: 550 },
    ],
  },
  {
    id: "terracotta",
    name: "The Terracotta Set",
    modelUrl: "/models/set-terracotta.glb",
    posterSrc: "/images/women-saree.jpg",
    posterAlt: "Model wearing a deep maroon silk saree with gold border in warm studio light",
    photoSrc: "/images/models/model-2.png",
    photoAlt: "Model wearing the Terracotta set — flowing terracotta maxi dress, handwoven sash and leather sandals",
    bgFrom: "#F5E3CE",
    bgTo: "#EBCDB0",
    dot: "#C47B4A",
    colorName: "Terracotta",
    price: 3250,
    description: "A flowing terracotta maxi with a handwoven sash and leather sandals, made for golden hour.",
    pieces: [
      { label: "Terracotta maxi dress", priceBdt: 2450 },
      { label: "Handwoven waist sash", priceBdt: 450 },
      { label: "Leather sandals", priceBdt: 350 },
    ],
  },
  {
    id: "crimson",
    name: "The Crimson Set",
    modelUrl: "/models/set-crimson.glb",
    posterSrc: "/images/women-gown-product.jpg",
    posterAlt: "Model wearing a crimson floor-length evening gown in a warm studio",
    photoSrc: "/images/models/model-3.png",
    photoAlt: "Model wearing the Crimson set — crimson satin gown with gold-frame clutch and heels",
    bgFrom: "#F7ECD9",
    bgTo: "#EAD9BE",
    dot: "#A31621",
    colorName: "Crimson",
    price: 12500,
    description: "A floor-length crimson satin gown with a gold-frame clutch and heels for evening occasions.",
    pieces: [
      { label: "Crimson satin gown", priceBdt: 10900 },
      { label: "Gold-frame clutch", priceBdt: 950 },
      { label: "Satin heels", priceBdt: 650 },
    ],
  },
  {
    id: "cocktail",
    name: "The Cocktail Set",
    modelUrl: "/models/set-cocktail.glb",
    posterSrc: "/images/cocktail-poster.jpg",
    posterAlt: "Model wearing a deep-red cocktail midi dress holding a clutch against a blush studio backdrop",
    photoSrc: "/images/models/model-4.png",
    photoAlt: "Model wearing the Cocktail set — cocktail midi dress with evening clutch",
    bgFrom: "#F6DFDA",
    bgTo: "#EBC6C0",
    dot: "#8E2A3C",
    colorName: "Blush Red",
    price: 5450,
    description: "An A-line cocktail midi with a classic clutch — polished for dinner and celebrations.",
    pieces: [
      { label: "Cocktail midi dress", priceBdt: 4200 },
      { label: "Evening clutch", priceBdt: 800 },
      { label: "Classic heels", priceBdt: 450 },
    ],
  },
  {
    id: "summer",
    name: "The Summer Set",
    modelUrl: "/models/set-summer.glb",
    posterSrc: "/images/summer-poster.jpg",
    posterAlt: "Model wearing a floral summer dress and straw hat against a sage green backdrop",
    photoSrc: "/images/models/model-5.png",
    photoAlt: "Model wearing the Summer set — floral summer dress, straw sun hat and crossbody bag",
    bgFrom: "#E3EDDA",
    bgTo: "#CBDFC0",
    dot: "#7BA05B",
    colorName: "Sage Floral",
    price: 2850,
    description: "A breezy floral sundress with a straw hat and crossbody bag for slow, sunny days.",
    pieces: [
      { label: "Floral summer dress", priceBdt: 1950 },
      { label: "Straw sun hat", priceBdt: 450 },
      { label: "Crossbody bag", priceBdt: 450 },
    ],
  },
];

/** Short uppercase label for the orbiting selector cards, e.g. "SKY". */
export function heroSetShortLabel(set: HeroSet): string {
  return set.name.replace(/^The /, "").replace(/ Set$/, "").toUpperCase();
}

/** A hero set as a (Demo) cart product, so "Add to Bag" is real. */
export function heroSetDemoProduct(set: HeroSet): DemoProduct {
  return {
    id: "hero-set-" + set.id,
    name: set.name,
    nameBn: set.name,
    audience: "women",
    category: "Hero Set",
    priceBdt: set.price,
    image: set.posterSrc,
    imageAlt: set.posterAlt,
    sizes: ["S", "M", "L", "XL"],
    colors: [{ name: set.colorName, hex: set.dot }],
    description: set.description + " (Demo পণ্য)",
  };
}

export const HERO_SET_PRODUCTS: DemoProduct[] = HERO_SETS.map(heroSetDemoProduct);
