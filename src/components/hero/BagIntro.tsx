"use client";

/**
 * Full-screen "bag moment" for the orbit hero (/hero).
 *
 * Clicking Add to Bag covers the whole screen (blurred hero behind):
 * a large, realistic Rupvelle paper bag springs into the centre, the
 * added item's thumbnail flies in a curved arc from the button it
 * came from straight into the bag's mouth, the bag bounces — then
 * onDone() opens the reference-style "Your bag" card (BagPopup).
 * The shop name RUPVELLE is printed on the bag itself.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

interface BagIntroProps {
  imageSrc: string;
  itemName: string;
  /** Viewport point (centre of the clicked button) the item flies from. */
  from: { x: number; y: number };
  onDone: () => void;
}

/** The Rupvelle boutique bag, redrawn from the owner's own bag
 * design: deep-maroon wide paper bag, darker maroon side gusset,
 * white rope handles with dark eyelets, gold diamond "R" emblem,
 * RUPVELLE / WEAR YOUR GRACE / rupvelle.com in gold, and the subtle
 * gold chevron at the right edge. */
export function RupvelleBag() {
  return (
    <svg viewBox="0 0 520 470" className="w-full drop-shadow-2xl" aria-hidden="true">
      <defs>
        <linearGradient id="bag-front" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#481326" />
          <stop offset="45%" stopColor="#5E1C38" />
          <stop offset="100%" stopColor="#3E1024" />
        </linearGradient>
        <linearGradient id="bag-side" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#551A33" />
          <stop offset="100%" stopColor="#2A0A18" />
        </linearGradient>
        <radialGradient id="bag-mouth" cx="0.5" cy="0.5" r="0.6">
          <stop offset="0%" stopColor="#0D0207" />
          <stop offset="75%" stopColor="#1E060F" />
          <stop offset="100%" stopColor="#2E0B1A" />
        </radialGradient>
        <filter id="bag-blur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      {/* soft floor shadow */}
      <ellipse cx="245" cy="452" rx="180" ry="15" fill="#000000" opacity="0.30" filter="url(#bag-blur)" />

      {/* back rope handle — two humps peeking above the opening */}
      <path d="M240 142 C255 92, 285 92, 298 142" fill="none" stroke="#F3ECDC" strokeWidth="10" strokeLinecap="round" />
      <path d="M340 142 C355 96, 385 96, 398 142" fill="none" stroke="#F3ECDC" strokeWidth="10" strokeLinecap="round" />

      {/* dark side gusset */}
      <polygon
        points="150,160 92,128 92,408 150,440"
        fill="url(#bag-side)"
        stroke="rgba(0,0,0,0.35)"
        strokeWidth="1.2"
      />
      <path d="M112 146 L112 424" stroke="rgba(255,255,255,0.07)" strokeWidth="2" />

      {/* dark opening (top face) */}
      <polygon points="150,160 470,160 412,128 92,128" fill="url(#bag-mouth)" />

      {/* front face */}
      <path
        d="M150 160 L470 160 L470 420 Q470 440 450 440 L170 440 Q150 440 150 420 Z"
        fill="url(#bag-front)"
        stroke="rgba(0,0,0,0.30)"
        strokeWidth="1.5"
      />
      <path d="M150 160 L150 440" stroke="rgba(255,255,255,0.10)" strokeWidth="2" />

      {/* subtle gold chevrons at the right edge */}
      <path d="M468 305 L428 348 L468 391" fill="none" stroke="#C6A15B" strokeWidth="4" opacity="0.30" />
      <path d="M468 322 L442 348 L468 374" fill="none" stroke="#C6A15B" strokeWidth="3" opacity="0.20" />

      {/* front rope handle hanging in a U + dark eyelets */}
      <path
        d="M215 196 C215 288, 405 288, 405 196"
        fill="none"
        stroke="#F3ECDC"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="215" cy="194" r="7" fill="#140A0E" stroke="rgba(255,255,255,0.30)" strokeWidth="1" />
      <circle cx="215" cy="194" r="2.6" fill="#F3ECDC" />
      <circle cx="405" cy="194" r="7" fill="#140A0E" stroke="rgba(255,255,255,0.30)" strokeWidth="1" />
      <circle cx="405" cy="194" r="2.6" fill="#F3ECDC" />

      {/* gold diamond emblem with R */}
      <polygon
        points="310,262 356,305 310,348 264,305"
        fill="none"
        stroke="#C6A15B"
        strokeWidth="2.5"
      />
      <polygon
        points="310,276 342,305 310,334 278,305"
        fill="none"
        stroke="#C6A15B"
        strokeWidth="1.2"
      />
      <text
        x="310"
        y="319"
        textAnchor="middle"
        fill="#C6A15B"
        fontSize="36"
        fontWeight="600"
        style={{ fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif" }}
      >
        R
      </text>

      {/* printed shop name + tagline + web address */}
      <text
        x="314"
        y="392"
        textAnchor="middle"
        fill="#C6A15B"
        fontSize="34"
        fontWeight="600"
        letterSpacing="7"
        style={{ fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif" }}
      >
        RUPVELLE
      </text>
      <text
        x="312"
        y="415"
        textAnchor="middle"
        fill="#C6A15B"
        fontSize="11.5"
        fontWeight="600"
        letterSpacing="5"
        style={{ fontFamily: "var(--font-manrope), sans-serif" }}
      >
        WEAR YOUR GRACE
      </text>
      <text
        x="164"
        y="431"
        fill="#C6A15B"
        fontSize="10.5"
        fontWeight="600"
        letterSpacing="1"
        opacity="0.85"
        style={{ fontFamily: "var(--font-manrope), sans-serif" }}
      >
        rupvelle.com
      </text>
    </svg>
  );
}

export default function BagIntro({ imageSrc, itemName, from, onDone }: BagIntroProps) {
  const prefersReduced = useReducedMotion();
  const mouthRef = useRef<HTMLDivElement>(null);
  const [mouth, setMouth] = useState<{ x: number; y: number } | null>(null);
  const [landed, setLanded] = useState(false);
  const doneRef = useRef(false);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    onDone();
  }, [onDone]);

  /* Measure the bag mouth ONCE (viewport coords) after the bag's
     entrance spring settles, so the item lands inside it without
     the flight restarting mid-air. */
  useEffect(() => {
    const t = window.setTimeout(() => {
      const r = mouthRef.current?.getBoundingClientRect();
      if (r) setMouth({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    }, 450);
    return () => window.clearTimeout(t);
  }, []);

  /* After the item lands, hold a beat (bag bounce + caption), then continue. */
  useEffect(() => {
    if (!landed) return;
    const t = window.setTimeout(finish, 850);
    return () => window.clearTimeout(t);
  }, [landed, finish]);

  /* Reduced motion: just show the bag briefly. */
  useEffect(() => {
    if (!prefersReduced) return;
    const t = window.setTimeout(finish, 900);
    return () => window.clearTimeout(t);
  }, [prefersReduced, finish]);

  /* Safety net: never trap the user on this screen. */
  useEffect(() => {
    const t = window.setTimeout(finish, 3000);
    return () => window.clearTimeout(t);
  }, [finish]);

  const peak = mouth
    ? {
        x: (from.x + mouth.x) / 2,
        y: Math.min(from.y, mouth.y) - Math.max(90, Math.abs(from.x - mouth.x) * 0.22),
      }
    : from;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="fixed inset-0 z-[97] flex items-center justify-center bg-[#241A12]/45 backdrop-blur-xl"
      role="status"
      aria-label={itemName + " added to your bag"}
    >
      <div className="flex flex-col items-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 36, scale: 0.82 }}
          animate={
            landed
              ? { opacity: 1, y: [0, -12, 2, -3, 0], scale: [1, 1.05, 0.97, 1.02, 1] }
              : { opacity: 1, y: 0, scale: 1 }
          }
          transition={
            landed
              ? { duration: 0.55, ease: "easeOut" }
              : { type: "spring", stiffness: 240, damping: 19 }
          }
          className="relative w-[min(74vw,360px)] sm:w-[440px]"
        >
          <RupvelleBag />
          {/* invisible marker at the centre of the bag opening */}
          <div
            ref={mouthRef}
            aria-hidden="true"
            className="absolute left-[54%] top-[31%] h-2 w-2 -translate-x-1/2"
          />
        </motion.div>

        <AnimatePresence>
          {landed && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-5 text-center"
            >
              <p className="font-display text-2xl italic text-ivory">{itemName}</p>
              <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.28em] text-gold">
                Added to your bag
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* the item thumbnail flying into the bag mouth */}
      {!prefersReduced && mouth && !landed && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none fixed left-0 top-0 z-[98] h-[84px] w-[84px] overflow-hidden rounded-2xl shadow-2xl ring-1 ring-white/50"
          initial={{ x: from.x - 42, y: from.y - 42, scale: 0.9, opacity: 0 }}
          animate={{
            x: [from.x - 42, peak.x - 42, mouth.x - 48, mouth.x - 42],
            y: [from.y - 42, peak.y - 42, mouth.y - 48, mouth.y - 30],
            scale: [0.9, 1, 0.4, 0.12],
            opacity: [0, 1, 1, 0],
          }}
          transition={{ duration: 1.15, delay: 0.15, ease: "easeInOut", times: [0, 0.45, 0.82, 1] }}
          onAnimationComplete={() => setLanded(true)}
        >
          <Image src={imageSrc} alt="" fill sizes="96px" className="object-cover" />
        </motion.div>
      )}
    </motion.div>
  );
}
