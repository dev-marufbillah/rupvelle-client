"use client";

/**
 * RUPVELLE 3D Hero canvas — "One Grace. Five Moods."
 *
 * Five CC0 mint.gg fashion models (see docs/ASSETS.md), all
 * Draco-compressed. Switching sets cross-swaps the GLB with a gentle
 * scale/turn-in entrance; the backdrop colour change is handled in
 * HeroSection (CSS layer cross-fade), orbiting set cards + Now Wearing card in HTML.
 *
 * Motion honesty: the skirt sway is a procedural vertex-shader wave
 * weighted toward the lower body. It is NOT cloth simulation.
 *
 * Performance:
 *  - Only the active GLB renders; the rest preload on idle.
 *  - DPR capped at 1.8, rendering paused off-screen (frameloop).
 *  - Reduced-motion: demand-rendered frames, no sway/turntable.
 *  - Any WebGL/GLB failure falls back to the static editorial poster.
 */

import { Component, Suspense, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useGLTF, ContactShadows, Environment } from "@react-three/drei";
import * as THREE from "three";
import { HeroFallbackImage } from "./HeroFallbackImage";
import { HERO_SETS } from "./hero-sets";
import type { HeroSet } from "./hero-sets";

const DRACO_DECODER_URL = "https://www.gstatic.com/draco/versioned/decoders/1.5.7/";

export interface ScrollProgress {
  current: number;
}

/* ------------------------------------------------------------------ */
/* Error boundary → static poster fallback                            */
/* ------------------------------------------------------------------ */
class HeroErrorBoundary extends Component<
  { children: ReactNode; fallback: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(): void {
    // Silent in production UI; the poster fallback is shown instead.
  }

  render(): ReactNode {
    if (this.state.failed) return this.props.fallback;
    return this.props.children;
  }
}

/* ------------------------------------------------------------------ */
/* One set's model with entrance transition + procedural sway         */
/* ------------------------------------------------------------------ */
function FashionModel({
  set,
  scrollProgress,
  reducedMotion,
  onReady,
}: {
  set: HeroSet;
  scrollProgress: ScrollProgress;
  reducedMotion: boolean;
  onReady: (url: string) => void;
}) {
  const { scene } = useGLTF(set.modelUrl, DRACO_DECODER_URL);
  const inner = useRef<THREE.Group>(null);
  const outer = useRef<THREE.Group>(null);
  const uTime = useRef({ value: 0 });
  // Per-model fit: normalized so every set stands ~2.8 units tall with
  // feet at the ground plane, regardless of raw GLB bounds.
  const fit = useRef({ s: 1.5, yOff: 0.95 });
  const startAt = useRef<number | null>(null);
  const readyFired = useRef(false);

  // Reset the entrance animation whenever the set changes.
  useEffect(() => {
    startAt.current = null;
  }, [set.modelUrl]);

  useEffect(() => {
    const box = new THREE.Box3().setFromObject(scene);
    const h = Math.max(0.001, box.max.y - box.min.y);
    fit.current = { s: 2.8 / h, yOff: -box.min.y };
  }, [scene]);

  useEffect(() => {
    scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.castShadow = true;
        const mat = obj.material as THREE.MeshStandardMaterial;
        if (mat && "roughness" in mat) {
          mat.roughness = 0.82;
          mat.metalness = 0;
          const timeUniform = uTime.current;
          mat.onBeforeCompile = (shader) => {
            shader.uniforms.uTime = timeUniform;
            shader.vertexShader =
              "uniform float uTime;\n" +
              shader.vertexShader.replace(
                "#include <begin_vertex>",
                [
                  "#include <begin_vertex>",
                  "float swayW = 1.0 - smoothstep(-0.95, 0.05, transformed.y);",
                  "float swayPh = uTime * 1.6 + transformed.y * 2.2;",
                  "transformed.x += sin(swayPh) * swayW * 0.018;",
                  "transformed.z += cos(swayPh * 0.83) * swayW * 0.012;",
                ].join("\n"),
              );
          };
          mat.needsUpdate = true;
        }
      }
    });
  }, [scene]);

  useFrame((state) => {
    // First rendered frame for this model → fade the poster out.
    if (!readyFired.current) {
      readyFired.current = true;
      onReady(set.modelUrl);
    }
    const t = state.clock.getElapsedTime();
    if (startAt.current === null) startAt.current = t;
    const elapsed = t - startAt.current;
    const p = reducedMotion ? 1 : Math.min(1, elapsed / 0.9);
    const ease = 1 - Math.pow(1 - p, 3);

    if (outer.current) {
      const s = fit.current.s * (0.92 + 0.08 * ease);
      outer.current.scale.set(s, s, s);
    }
    const g = inner.current;
    if (!g) return;
    if (reducedMotion) {
      g.rotation.y = -0.3;
      g.position.y = fit.current.yOff;
      return;
    }
    uTime.current.value = t;
    // Gentle front-biased oscillation (never turns fully away) +
    // entrance turn-in + scroll-linked turn.
    g.rotation.y =
      -0.3 +
      Math.sin(t * 0.11) * 0.5 +
      Math.sin(t * 0.4) * 0.04 +
      (1 - ease) * -0.6 +
      scrollProgress.current * 0.35;
    g.position.y = fit.current.yOff + Math.sin(t * 0.85) * 0.008;
  });

  // All set models share bounds: minY ≈ -0.95, height ≈ 1.90.
  return (
    <group ref={outer} position={[0, 0.02, 0]} scale={1.5}>
      <group ref={inner}>
        <primitive object={scene} />
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Camera rig: pointer parallax + GSAP scroll dolly                   */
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
    const tz = 5.7 - p * 1.9;
    target.current.set(tx, ty, tz);
    camera.position.lerp(target.current, 0.05);
    camera.lookAt(lookAt.current);
  });

  return null;
}

/* ------------------------------------------------------------------ */
/* Canvas wrapper                                                     */
/* ------------------------------------------------------------------ */
export default function HeroCanvas({
  set,
  scrollProgress,
  reducedMotion,
  active,
}: {
  set: HeroSet;
  scrollProgress: ScrollProgress;
  reducedMotion: boolean;
  active: boolean;
}) {
  // Poster stays until the active set's model has rendered its first
  // frame. (Canvas onCreated fires before the GLB resolves and races
  // with the set-change reset, so readiness is signalled per-model.)
  const [readyUrl, setReadyUrl] = useState<string | null>(null);
  const ready = readyUrl === set.modelUrl;

  // Preload the remaining set models on idle so switching is instant.
  useEffect(() => {
    const id = window.setTimeout(() => {
      for (const s of HERO_SETS) useGLTF.preload(s.modelUrl, DRACO_DECODER_URL);
    }, 2500);
    return () => window.clearTimeout(id);
  }, []);

  const fallback = <HeroFallbackImage src={set.posterSrc} alt={set.posterAlt} priority />;

  return (
    <HeroErrorBoundary fallback={fallback}>
      <div className="relative h-full w-full">
        <div
          aria-hidden="true"
          className={`absolute inset-0 transition-opacity duration-700 ${
            ready ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <HeroFallbackImage src={set.posterSrc} alt={set.posterAlt} priority />
        </div>

        <Canvas
          shadows
          dpr={[1, 1.8]}
          camera={{ position: [0, 1.58, 5.7], fov: 36, near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          frameloop={reducedMotion ? "demand" : active ? "always" : "never"}
          className={
            ready ? "opacity-100 transition-opacity duration-700" : "opacity-0"
          }
          aria-label={
            "Interactive 3D fashion model wearing " + set.name + " — move your pointer or drag to explore"
          }
          role="img"
        >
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

          <Environment files="/hdri/studio.exr" environmentIntensity={0.45} />

          <mesh position={[0, 1.85, -1.5]}>
            <torusGeometry args={[1.55, 0.014, 16, 160]} />
            <meshStandardMaterial color="#C6A15B" metalness={0.9} roughness={0.28} />
          </mesh>

          <Suspense fallback={null}>
            <FashionModel
              key={set.modelUrl}
              set={set}
              scrollProgress={scrollProgress}
              reducedMotion={reducedMotion}
              onReady={(url) => setReadyUrl(url)}
            />
          </Suspense>

          <ContactShadows
            position={[0, 0.02, 0]}
            scale={11}
            blur={2.6}
            opacity={0.42}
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
