"use client";

/**
 * Static editorial fallback for the 3D hero.
 * Used on: weak devices, WebGL failure, reduced-motion preference,
 * and as the instant poster while the GLB streams in.
 * Image: AI-generated editorial visual (public/images/hero-fallback.jpg).
 */

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";

export function HeroFallbackImage({ priority = false }: { priority?: boolean }) {
  const reducedMotion = useReducedMotion();

  return (
    <div className="relative h-full w-full overflow-hidden">
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.02 }}
        animate={reducedMotion ? { scale: 1.02 } : { scale: 1.09 }}
        transition={
          reducedMotion
            ? { duration: 0 }
            : { duration: 14, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" }
        }
      >
        <Image
          src="/images/hero-fallback.jpg"
          alt="RUPVELLE editorial — model wearing a deep maroon embroidered three-piece outfit with gold detailing against an ivory studio background with a maroon arch"
          fill
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 50vw"
          className="object-cover object-center"
        />
      </motion.div>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-ivory/25 via-transparent to-transparent"
      />
    </div>
  );
}
