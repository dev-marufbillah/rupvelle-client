# RUPVELLE Client — Asset Registry & Licenses

Every binary/media asset in `public/` MUST be listed here with its source
and license before it ships. No asset without a verified license.

## 3D Models — "One Grace. Five Moods." hero sets

All five hero models are from mint.gg (CC0 1.0 Universal — commercial
use/modification/redistribution allowed, attribution not required),
downloaded 2026-12-29. Each is a single mesh / single material /
3 textures / ~19k triangles / no rig or baked animations, heights
~1.90 units. All were Draco-compressed with `@gltf-transform/cli draco`
(`KHR_draco_mesh_compression` verified in every output). KTX2 was NOT
applied (basis transcoder unavailable in the build sandbox).

| File | Source model | Raw → Draco size |
|---|---|---|
| `public/models/set-sky.glb` | Woman in Blazer and Jeans | 1,421 KB → 848 KB |
| `public/models/set-terracotta.glb` | Woman in Maxi Dress | 1,404 KB → 838 KB |
| `public/models/set-crimson.glb` | Woman in Evening Gown | 1,348 KB → 773 KB |
| `public/models/set-cocktail.glb` | Woman in Cocktail Dress | 1,273 KB → 726 KB |
| `public/models/set-summer.glb` | Woman in Summer Dress | 2,717 KB → 2,160 KB |

Source pages:
- https://mint.gg/free-3d-models/woman-in-blazer-and-jeans
- https://mint.gg/free-3d-models/woman-in-maxi-dress
- https://mint.gg/free-3d-models/woman-in-evening-gown
- https://mint.gg/free-3d-models/woman-in-cocktail-dress
- https://mint.gg/free-3d-models/woman-in-summer-dress

Fabric motion in the hero is a procedural vertex-shader sway —
NOT cloth simulation (stated in UI and code).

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

Hero poster fallbacks `sky-poster.jpg`, `summer-poster.jpg`, `cocktail-poster.jpg` in `public/images/` are AI-generated editorial images created for this project (used when WebGL is unavailable, e.g. most mobile visits).
