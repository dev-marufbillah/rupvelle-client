# RUPVELLE Client — Asset Registry & Licenses

Every binary/media asset in `public/` MUST be listed here with its source
and license before it ships. No asset without a verified license.

## 3D Models

### woman-evening-gown.glb (HERO — current)
- **Location:** `public/models/woman-evening-gown.glb`
- **Source:** https://mint.gg/free-3d-models/woman-in-evening-gown
- **License:** CC0 1.0 Universal — commercial use, modification and
  redistribution allowed, attribution not required.
- **Specs (verified from file):** 19,030 triangles · 1 mesh · 1 material ·
  3 textures · no animations · no skin/rig · height 1.908 units.
- **Optimization applied:** Draco mesh compression via
  `@gltf-transform/cli draco` — 1,348 KB → 773 KB (−43%),
  `KHR_draco_mesh_compression` verified in output.
  KTX2 NOT applied (basis transcoder unavailable in build sandbox;
  embedded textures are small).
- **Downloaded:** 2026-12-29 · **Role:** Homepage 3D hero model since
  Phase B. Fabric motion is a procedural vertex sway shader — NOT
  cloth simulation (stated in UI and code).

### clothed-female-base-mesh.glb (Phase 2 prototype — REMOVED)
- CC0 mint.gg base mesh used for the first hero prototype; replaced by
  the Evening Gown model in Phase B and deleted from `public/`.

## Environment / HDRI

### studio.exr
- **Location:** `public/hdri/studio.exr`
- **Source:** PolyHaven — "Studio Small 09", 1k EXR
  https://dl.polyhaven.org/file/ph-assets/HDRIs/exr/1k/studio_small_09_1k.exr
- **License:** CC0 1.0 (PolyHaven assets are public domain).
- **Verified:** 1,319,434 bytes · MD5 `d85346bc4f0d041d27393d5f9aee211c`
  matches PolyHaven API metadata exactly.
- **Role:** PBR environment lighting for the hero scene (no background
  visible — reflections only).

## Images (all AI-generated editorial visuals produced for this project, 2026-12-29)
Project-owned generated images used as demo catalog/product imagery and
the static hero poster/fallback. They are labelled DEMO in the shop UI.

| File | Role |
|---|---|
| `public/images/hero-fallback.jpg` (153 KB) | Hero poster/fallback + Women's collection + demo three-piece |
| `public/images/women-gown-product.jpg` | Demo evening gown product |
| `public/images/women-saree.jpg` | Demo saree product + editorial campaign banner |
| `public/images/women-kurti.jpg` | Demo kurti product + brand story |
| `public/images/men-panjabi.jpg` | Men's collection + demo panjabi product |
| `public/images/men-shirt.jpg` | Demo shirt product |
| `public/images/men-polo.jpg` | Demo polo product |
