"use client";

/**
 * Static editorial fallback for the 3D hero (per-set poster).
 * Used on: weak devices, WebGL failure, reduced-motion preference,
 * and as the instant poster while a set's GLB streams in.
 * Images: project-owned generated editorial visuals.
 */

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";

export function HeroFallbackImage({
  priority = false,
  src = "/images/hero-fallback.jpg",
  alt = "RUPVELLE editorial — model wearing a deep maroon embroidered three-piece outfit",
}: {
  priority?: boolean;
  src?: string;
  alt?: string;
}) {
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
          src={src}
          alt={alt}
          fill
          priority={priority}
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover object-[center_15%]"
        />
      </motion.div>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-white/20 via-transparent to-transparent"
      />
    </div>
  );
}
