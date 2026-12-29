/**
 * DEMO catalog — Phase 2/3 client preview ONLY.
 *
 * These are sample products with AI-generated editorial imagery so the
 * homepage/shop UI can be reviewed before the real catalog exists.
 * Every card shows a visible "Demo" badge. Real products, prices and
 * stock will come from the server API (Phase E / MongoDB) — nothing
 * here is a real purchasable product yet, and no order is created
 * from this data.
 */

export type Audience = "women" | "men";

export interface DemoProduct {
  id: string;
  name: string;
  nameBn: string;
  audience: Audience;
  category: string;
  priceBdt: number;
  compareAtBdt?: number;
  image: string;
  imageAlt: string;
  tag?: "New Arrivals" | "Best Seller" | "Featured";
  sizes: string[];
  colors: { name: string; hex: string }[];
  description: string;
}

const WOMEN_SIZES = ["S", "M", "L", "XL"];
const MEN_SIZES = ["M", "L", "XL", "XXL"];

export const DEMO_PRODUCTS: DemoProduct[] = [
  {
    id: "demo-maroon-three-piece",
    name: "Maroon Embroidered Three-Piece",
    nameBn: "মারুন এমব্রয়ডার্ড থ্রি-পিস",
    audience: "women",
    category: "Three-Piece",
    priceBdt: 4850,
    compareAtBdt: 6250,
    image: "/images/hero-fallback.jpg",
    imageAlt: "Model wearing a deep maroon embroidered three-piece outfit with gold detailing",
    tag: "Featured",
    sizes: WOMEN_SIZES,
    colors: [
      { name: "Deep Maroon", hex: "#4A1428" },
      { name: "Emerald", hex: "#14532D" },
      { name: "Ivory", hex: "#F8F5EF" },
    ],
    description:
      "নরম প্রিমিয়াম ফ্যাব্রিকে সূক্ষ্ম গোল্ড এমব্রয়ডারি — ঈদ ও অনুষ্ঠানের জন্য সম্পূর্ণ সেট। (Demo পণ্য)",
  },
  {
    id: "demo-crimson-gown",
    name: "Crimson Evening Gown",
    nameBn: "ক্রিমসন ইভনিং গাউন",
    audience: "women",
    category: "Gown",
    priceBdt: 12500,
    compareAtBdt: 15800,
    image: "/images/women-gown-product.jpg",
    imageAlt: "Model wearing a crimson floor-length evening gown in a studio",
    tag: "Featured",
    sizes: WOMEN_SIZES,
    colors: [
      { name: "Crimson", hex: "#A31621" },
      { name: "Deep Maroon", hex: "#4A1428" },
      { name: "Charcoal", hex: "#252321" },
    ],
    description:
      "ফ্লোর-লেংথ ফ্লোয়িং স্কার্টের ইভনিং গাউন — ককটেল ও রিসেপশনের জন্য। (Demo পণ্য)",
  },
  {
    id: "demo-silk-saree",
    name: "Silk Saree with Gold Zari",
    nameBn: "গোল্ড জরি সিল্ক শাড়ি",
    audience: "women",
    category: "Saree",
    priceBdt: 6850,
    image: "/images/women-saree.jpg",
    imageAlt: "Model wearing a deep maroon silk saree with gold zari border",
    tag: "New Arrivals",
    sizes: ["Free Size"],
    colors: [
      { name: "Deep Maroon", hex: "#4A1428" },
      { name: "Royal Blue", hex: "#1E3A8A" },
    ],
    description:
      "খাঁটি সিল্কের নরম দ্যুতি ও হাতে বুনন জরি বর্ডার। (Demo পণ্য)",
  },
  {
    id: "demo-sage-kurti",
    name: "Sage Embroidered Kurti",
    nameBn: "সেজ এমব্রয়ডার্ড কুর্তি",
    audience: "women",
    category: "Kurti",
    priceBdt: 2450,
    compareAtBdt: 3100,
    image: "/images/women-kurti.jpg",
    imageAlt: "Model wearing a sage green embroidered kurti",
    tag: "New Arrivals",
    sizes: WOMEN_SIZES,
    colors: [
      { name: "Sage", hex: "#9CAF88" },
      { name: "Powder Blue", hex: "#A8C3CF" },
      { name: "Blush", hex: "#E8B4B8" },
    ],
    description:
      "প্রতিদিনের এলিগ্যান্সের জন্য হালকা কটন কুর্তিতে সূক্ষ্ম হাতের কাজ। (Demo পণ্য)",
  },
  {
    id: "demo-men-panjabi",
    name: "Ivory Embroidered Panjabi",
    nameBn: "আইভরি এমব্রয়ডার্ড পাঞ্জাবি",
    audience: "men",
    category: "Panjabi",
    priceBdt: 3850,
    compareAtBdt: 4800,
    image: "/images/men-panjabi.jpg",
    imageAlt: "Model wearing an ivory embroidered panjabi with gold detailing",
    tag: "Featured",
    sizes: MEN_SIZES,
    colors: [
      { name: "Ivory", hex: "#F8F5EF" },
      { name: "Deep Maroon", hex: "#4A1428" },
      { name: "Charcoal", hex: "#252321" },
    ],
    description:
      "উৎসবের জন্য প্রিমিয়াম কটনে গোল্ড এমব্রয়ডারি করা পাঞ্জাবি। (Demo পণ্য)",
  },
  {
    id: "demo-men-shirt",
    name: "Charcoal Premium Shirt",
    nameBn: "চারকোল প্রিমিয়াম শার্ট",
    audience: "men",
    category: "Shirt",
    priceBdt: 1950,
    image: "/images/men-shirt.jpg",
    imageAlt: "Model wearing a charcoal premium cotton shirt",
    sizes: MEN_SIZES,
    colors: [
      { name: "Charcoal", hex: "#252321" },
      { name: "Navy", hex: "#1F2A44" },
      { name: "White", hex: "#FFFFFF" },
    ],
    description:
      "অফিস থেকে সন্ধ্যার আউটিং — স্মার্ট ফিটের প্রিমিয়াম কটন শার্ট। (Demo পণ্য)",
  },
  {
    id: "demo-men-polo",
    name: "Maroon Knit Polo",
    nameBn: "মারুন নিট পোলো",
    audience: "men",
    category: "Polo Shirt",
    priceBdt: 1650,
    compareAtBdt: 2100,
    image: "/images/men-polo.jpg",
    imageAlt: "Model wearing a deep maroon premium knit polo shirt",
    tag: "New Arrivals",
    sizes: MEN_SIZES,
    colors: [
      { name: "Deep Maroon", hex: "#4A1428" },
      { name: "Olive", hex: "#5B6236" },
      { name: "Beige", hex: "#E8DED0" },
    ],
    description:
      "ফাইন নিট টেক্সচারের আরামদায়ক পোলো — ক্যাজুয়াল এলিগ্যান্স। (Demo পণ্য)",
  },
];

export function formatBdt(value: number): string {
  return "৳" + value.toLocaleString("en-US");
}
