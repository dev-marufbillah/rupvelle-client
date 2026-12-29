# RUPVELLE Phase 2 — Design Research (সত্যতা-ভিত্তিক)

> কোনো Reference না দেখে তার সম্পর্কে দাবি করা হয়নি। প্রতিটি উৎসের
> আজকের প্রকৃত অবস্থা নিচে উল্লেখ করা হয়েছে।

## Facebook Reel (Primary Reference)
- লিংক: https://www.facebook.com/reel/1146594378267556
- অবস্থা: ❌ **দেখা যায়নি** — Facebook 403 (Bot Block)। Reel থেকে কোনো
  বিশ্লেষণ দাবি করা হচ্ছে না। ভিডিও Upload পেলে তখনই Camera Movement,
  Lighting ও Transition বিশ্লেষণ করে এই Direction আপডেট করা হবে।

## Live যাচাইকৃত References (আজ)
| Reference | অবস্থা | যা শেখা / কীভাবে ব্যবহার |
|---|---|---|
| awwwards.com/websites/3d | ✅ পেজ Fetch করা হয়েছে (তালিকা: musign, MODE., STELA, Junê ইত্যাদি) | Immersive Narrative Scene + বড় Typography-র ইন্টারপ্লে → RUPVELLE-তে Ghost Editorial Type + Arch Composition-এ প্রয়োগ |
| awwwards.com/websites/e-commerce | ✅ Reachable (HTTP 200) — গভীর বিশ্লেষণ Phase 3-এ | Phase 3 Product Grid/Discovery-এর ভিত্তি হবে |
| threejs.org/examples | ✅ Reachable (HTTP 200) | Lighting/Material/Environment কৌশল → Key Light + Gold Rim + Maroon Fill সেটআপ |
| balenciaga.com / dior.com / gucci.com | 🚫 HTTP 403 (Bot Protection) — আজ Live Fetch হয়নি | এদের সম্পর্কে "আজ দেখেছি" দাবি করছি না; Brief-ভিত্তিক Luxury Editorial নীতি (Campaign Layout, সংযত Typography, Minimal Grid) প্রয়োগ করা হয়েছে |

## 3D Asset সিদ্ধান্ত (Prototype)
- Source: mint.gg — Clothed Female Base Mesh, **CC0 1.0** (বাণিজ্যিক ব্যবহার
  বৈধ, Attribution প্রয়োজন নেই) — বিস্তারিত: `docs/ASSETS.md`
- যাচাইকৃত Specs: 19,096 triangles · 1.29 MB GLB · 1 mesh · 3 textures ·
  কোনো Animation/Rig নেই · Draco/KTX2 নয়
- **সীমাবদ্ধতা (সত্যি):** পোশাকটি Plain Base-Mesh (Top + Leggings) —
  চূড়ান্ত Editorial Garment নয়। চূড়ান্ত Asset-এর পথ: (ক) Licensed Premium
  Model, (খ) Blender Custom, (গ) বর্তমান Model উন্নত করা — সিদ্ধান্ত
  Project Owner-এর Feedback ও অনুমতি সাপেক্ষে। কোনো Paid Asset কেনা হয়নি।

## Prototype-এ যা বাস্তবে কাজ করে
Slow Turntable Rotation (পূর্ণ ঘূর্ণন ≈52s) · Mouse/Touch Camera Parallax ·
GSAP ScrollTrigger Cinematic Dolly (Desktop Pin) · Framer Motion Reveal ·
Lazy 3D Chunk · Off-screen Rendering Pause · Reduced-Motion Static Fallback ·
Weak-device/WebGL-failure-এ Editorial Static Image

## এখনো যা হয়নি (দাবি করা হচ্ছে না)
True Cloth Simulation (Rigged Garment প্রয়োজন) · Draco/KTX2 Re-export ·
HDRI Environment (বর্তমানে Lights-only) · সম্পূর্ণ Homepage (Phase 3) ·
Reel-ভিত্তিক Direction মিল (Upload বাকি)
