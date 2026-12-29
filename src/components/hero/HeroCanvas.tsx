"use client";

/**
 * RUPVELLE 3D Hero — real-time GLB fashion model (Phase 2 prototype).
 *
 * Asset: clothed-female-base-mesh.glb — CC0 1.0 (mint.gg / see docs/ASSETS.md).
 * 19,096 triangles, ~1.3 MB. NOT Draco/KTX2 compressed yet — that optimisation
 * step happens once the final garment asset is approved (see Phase 2 report).
 *
 * Interactions:
 *  - Slow turntable rotation + subtle sway ("breathing") when motion is allowed
 *  - Pointer parallax camera (mouse move / touch drag via R3F pointer)
 *  - Scroll-driven cinematic dolly-in via scrollProgress ref (GSAP ScrollTrigger)
 *  - Reduced-motion: static model, demand-rendered frames only
 *  - Off-screen: frameloop paused via IntersectionObserver in HeroSection
 */

import { Component, Suspense, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, ContactShadows } from "@react-three/drei";
import * as THREE from "three";
import { HeroFallbackImage } from "./HeroFallbackImage";

export const HERO_MODEL_URL = "/models/woman-evening-gown.glb";
const DRACO_DECODER_URL = "https://www.gstatic.com/draco/versioned/decoders/1.5.7/";

export interface ScrollProgress {
  current: number;
}

/* ------------------------------------------------------------------ */
/* Error boundary: any WebGL/GLB failure falls back to the static     */
/* editorial image instead of breaking the page.                      */
/* ------------------------------------------------------------------ */
class HeroErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(): void {
    // Intentionally silent in production UI; fallback image is shown.
  }

  render(): ReactNode {
    if (this.state.failed) return <HeroFallbackImage />;
    return this.props.children;
  }
}

/* ------------------------------------------------------------------ */
/* The model: gentle turntable + sway (skinned cloth sim needs a      */
/* rigged garment asset — documented limitation, not faked here).     */
/* ------------------------------------------------------------------ */
function FashionModel({
  scrollProgress,
  reducedMotion,
}: {
  scrollProgress: ScrollProgress;
  reducedMotion: boolean;
}) {
  const { scene } = useGLTF(HERO_MODEL_URL);
  const group = useRef<THREE.Group>(null);

  useEffect(() => {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        const mat = obj.material as THREE.MeshStandardMaterial;
        if (mat && "roughness" in mat) {
          mat.roughness = 0.82;
          mat.metalness = 0;
        }
      }
    });
  }, [scene]);

  useFrame((state) => {
    const g = group.current;
    if (!g || reducedMotion) return;
    const t = state.clock.getElapsedTime();
    // Slow turntable: one full revolution ≈ 52s, plus a soft sway.
    g.rotation.y = -0.35 + t * 0.12 + Math.sin(t * 0.4) * 0.05;
    // Subtle "breathing" life — deliberately small so it never looks haunted.
    g.position.y = Math.sin(t * 0.85) * 0.008;
    // Scroll progress adds a slight extra turn as the camera dollies in.
    g.rotation.y += scrollProgress.current * 0.35;
  });

  // Model local bounds: minY ≈ -0.947, height ≈ 1.903 → outer offset puts
  // feet at y=0, scale 1.5 gives a ~2.85 unit tall figure.
  return (
    <group position={[0, 1.42, 0]} scale={1.5}>
      <group ref={group}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Camera rig: pointer parallax + GSAP scroll dolly.                  */
/* ------------------------------------------------------------------ */
function CameraRig({
  scrollProgress,
  reducedMotion,
}: {
  scrollProgress: ScrollProgress;
  reducedMotion: boolean;
}) {
  const camera = useThree((s) => s.camera);
  const pointer = useThree((s) => s.pointer);
  const invalidate = useThree((s) => s.invalidate);
  const target = useRef(new THREE.Vector3());
  const lookAt = useRef(new THREE.Vector3(0, 1.42, 0));

  // In reduced-motion (demand) mode, re-render on user interaction only.
  useEffect(() => {
    if (!reducedMotion) return undefined;
    const redraw = () => invalidate();
    window.addEventListener("pointermove", redraw, { passive: true });
    window.addEventListener("scroll", redraw, { passive: true });
    redraw();
    return () => {
      window.removeEventListener("pointermove", redraw);
      window.removeEventListener("scroll", redraw);
    };
  }, [reducedMotion, invalidate]);

  useFrame(() => {
    const p = scrollProgress.current;
    const tx = reducedMotion ? 0 : pointer.x * 0.7;
    const ty = 1.58 + (reducedMotion ? 0 : pointer.y * 0.32);
    const tz = 5.4 - p * 1.7; // cinematic dolly-in on scroll
    target.current.set(tx, ty, tz);
    camera.position.lerp(target.current, 0.05);
    camera.lookAt(lookAt.current);
  });

  return null;
}

/* ------------------------------------------------------------------ */
/* Canvas wrapper with poster cross-fade + error fallback.            */
/* ------------------------------------------------------------------ */
export default function HeroCanvas({
  scrollProgress,
  reducedMotion,
  active,
}: {
  scrollProgress: ScrollProgress;
  reducedMotion: boolean;
  active: boolean;
}) {
  const [ready, setReady] = useState(false);

  return (
    <HeroErrorBoundary>
      <div className="relative h-full w-full">
        {/* Poster (same arch composition) — visible until first 3D frame */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-700 ${
            ready ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <HeroFallbackImage />
        </div>

        <Canvas
          shadows
          dpr={[1, 1.8]}
          camera={{ position: [0, 1.58, 5.4], fov: 36, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          frameloop={reducedMotion ? "demand" : active ? "always" : "never"}
          onCreated={() => setReady(true)}
          className={
            ready ? "opacity-100 transition-opacity duration-700" : "opacity-0"
          }
          aria-label="Interactive 3D fashion model — move your pointer or drag to explore"
          role="img"
        >
          {/* Premium lighting: soft ivory key, deep-maroon fill, gold rim */}
          <ambientLight intensity={0.55} color="#F8F5EF" />
          <directionalLight
            position={[3.5, 5, 4]}
            intensity={2.1}
            color="#FFF6E8"
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          <spotLight
            position={[-4, 3.2, -3.5]}
            angle={0.55}
            penumbra={1}
            intensity={55}
            color="#C6A15B"
          />
          <pointLight position={[-2.5, 1.6, 2.5]} intensity={6} color="#E8DED0" />

          <Suspense fallback={null}>
            <FashionModel
              scrollProgress={scrollProgress}
              reducedMotion={reducedMotion}
            />
          </Suspense>

          <ContactShadows
            position={[0, 0.02, 0]}
            scale={11}
            blur={2.6}
            opacity={0.38}
            far={3.2}
            resolution={512}
            color="#4A1428"
          />

          <CameraRig
            scrollProgress={scrollProgress}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    </HeroErrorBoundary>
  );
}

// Warm the GLB cache once this module is loaded on the client.
useGLTF.preload(HERO_MODEL_URL, DRACO_DECODER_URL);
