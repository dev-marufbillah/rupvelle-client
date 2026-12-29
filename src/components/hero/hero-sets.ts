/**
 * RUPVELLE "One Grace. Five Moods." hero sets.
 *
 * Inspired by the reference the project owner provided (outfit sets
 * that switch the whole look + backdrop colour in one tap). Each set
 * is a separate CC0 mint.gg model (see docs/ASSETS.md) — different
 * garments, same model family. All GLBs are Draco-compressed.
 */

export interface HeroSet {
  id: string;
  name: string;
  modelUrl: string;
  posterSrc: string;
  posterAlt: string;
  /** CSS gradient stops for the stage backdrop (light pastels). */
  bgFrom: string;
  bgTo: string;
  /** Selector dot colour. */
  dot: string;
  priceLabel: string;
  includes: string[];
  polaroids: { src: string; alt: string; caption: string }[];
}

export const HERO_SETS: HeroSet[] = [
  {
    id: "sky",
    name: "The Sky Set",
    modelUrl: "/models/set-sky.glb",
    posterSrc: "/images/sky-poster.jpg",
    posterAlt: "Model wearing a sage embroidered kurti against a pale sky-blue studio backdrop",
    bgFrom: "#D7E3EA",
    bgTo: "#B9CBD6",
    dot: "#7FA3B8",
    priceLabel: "from ৳4,850",
    includes: ["Tailored black blazer", "Sky-wash denim jeans", "Crisp white tee"],
    polaroids: [
      { src: "/images/women-kurti.jpg", alt: "Sage kurti piece", caption: "Sage Kurti" },
      { src: "/images/hero-fallback.jpg", alt: "Maroon three-piece piece", caption: "Three-Piece" },
      { src: "/images/women-saree.jpg", alt: "Maroon silk saree piece", caption: "Silk Saree" },
    ],
  },
  {
    id: "terracotta",
    name: "The Terracotta Set",
    modelUrl: "/models/set-terracotta.glb",
    posterSrc: "/images/women-saree.jpg",
    posterAlt: "Model in warm terracotta tones against a peach studio backdrop",
    bgFrom: "#F5E3CE",
    bgTo: "#EBCDB0",
    dot: "#C47B4A",
    priceLabel: "from ৳3,250",
    includes: ["Flowing maxi silhouette", "Earthy woven texture", "Relaxed drape"],
    polaroids: [
      { src: "/images/women-gown-product.jpg", alt: "Crimson gown piece", caption: "Evening Gown" },
      { src: "/images/men-polo.jpg", alt: "Maroon polo piece", caption: "Knit Polo" },
      { src: "/images/hero-fallback.jpg", alt: "Embroidered three-piece piece", caption: "Embroidered Set" },
    ],
  },
  {
    id: "crimson",
    name: "The Crimson Set",
    modelUrl: "/models/set-crimson.glb",
    posterSrc: "/images/women-gown-product.jpg",
    posterAlt: "Model wearing a crimson floor-length evening gown in a warm studio",
    bgFrom: "#F7ECD9",
    bgTo: "#EAD9BE",
    dot: "#A31621",
    priceLabel: "from ৳12,500",
    includes: ["Floor-length gown", "Liquid-satin sheen", "Editorial drape"],
    polaroids: [
      { src: "/images/hero-fallback.jpg", alt: "Maroon three-piece piece", caption: "Three-Piece" },
      { src: "/images/men-panjabi.jpg", alt: "Ivory panjabi piece", caption: "Panjabi" },
      { src: "/images/women-saree.jpg", alt: "Silk saree piece", caption: "Silk Saree" },
    ],
  },
  {
    id: "cocktail",
    name: "The Cocktail Set",
    modelUrl: "/models/set-cocktail.glb",
    posterSrc: "/images/cocktail-poster.jpg",
    posterAlt: "Model wearing a maroon cocktail dress against a blush studio backdrop",
    bgFrom: "#F6DFDA",
    bgTo: "#EBC6C0",
    dot: "#8E2A3C",
    priceLabel: "from ৳5,450",
    includes: ["Midi A-line cut", "Polished evening finish", "Classic clutch pairing"],
    polaroids: [
      { src: "/images/women-kurti.jpg", alt: "Kurti piece", caption: "Kurti" },
      { src: "/images/hero-fallback.jpg", alt: "Three-piece piece", caption: "Three-Piece" },
      { src: "/images/men-shirt.jpg", alt: "Charcoal shirt piece", caption: "Shirt" },
    ],
  },
  {
    id: "summer",
    name: "The Summer Set",
    modelUrl: "/models/set-summer.glb",
    posterSrc: "/images/summer-poster.jpg",
    posterAlt: "Model wearing a floral summer dress and straw hat against a sage backdrop",
    bgFrom: "#E3EDDA",
    bgTo: "#CBDFC0",
    dot: "#7BA05B",
    priceLabel: "from ৳2,850",
    includes: ["Breezy floral print", "Playful puff sleeve", "Sun-ready palette"],
    polaroids: [
      { src: "/images/women-saree.jpg", alt: "Saree piece", caption: "Silk Saree" },
      { src: "/images/women-kurti.jpg", alt: "Kurti piece", caption: "Kurti" },
      { src: "/images/hero-fallback.jpg", alt: "Three-piece piece", caption: "Three-Piece" },
    ],
  },
];
