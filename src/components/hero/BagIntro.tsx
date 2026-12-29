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

/** Big realistic paper bag in the owner's photo style: kraft side
 * gusset, ribbon handles with gold grommets, printed circular
 * emblem and the RUPVELLE name on the front face. */
function RupvelleBag() {
  return (
    <svg viewBox="0 0 480 540" className="w-full drop-shadow-2xl" aria-hidden="true">
      <defs>
        <linearGradient id="bag-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFEF8" />
          <stop offset="55%" stopColor="#F6EEDC" />
          <stop offset="100%" stopColor="#EBDFC6" />
        </linearGradient>
        <linearGradient id="bag-side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#DBB982" />
          <stop offset="100%" stopColor="#B98D55" />
        </linearGradient>
        <linearGradient id="bag-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFDF6" />
          <stop offset="100%" stopColor="#F1E6CF" />
        </linearGradient>
        <radialGradient id="bag-mouth" cx="0.5" cy="0.5" r="0.55">
          <stop offset="0%" stopColor="#17100B" />
          <stop offset="70%" stopColor="#2B2016" />
          <stop offset="100%" stopColor="#4A3826" />
        </radialGradient>
        <filter id="bag-blur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      {/* soft floor shadow */}
      <ellipse cx="240" cy="512" rx="165" ry="16" fill="#000000" opacity="0.28" filter="url(#bag-blur)" />

      {/* back ribbon handle (tucked into the opening) */}
      <path
        d="M178 154 C178 66, 318 66, 318 154"
        fill="none"
        stroke="#3A1220"
        strokeWidth="12"
        strokeLinecap="round"
      />

      {/* tissue paper peeking over the back rim */}
      <path
        d="M168 150 L208 116 L236 142 L264 112 L296 148 L300 154 L172 154 Z"
        fill="#F7EFDD"
        opacity="0.95"
      />

      {/* kraft side gusset */}
      <polygon
        points="150,168 92,134 92,464 150,498"
        fill="url(#bag-side)"
        stroke="rgba(74,20,40,0.12)"
        strokeWidth="1.2"
      />
      <path d="M112 158 L112 478" stroke="rgba(74,20,40,0.10)" strokeWidth="2" />
      <path d="M94 452 L148 482" stroke="rgba(74,20,40,0.12)" strokeWidth="2" />

      {/* dark opening (top face) */}
      <polygon points="150,168 398,168 340,134 92,134" fill="url(#bag-mouth)" />

      {/* front face */}
      <path
        d="M150 168 L398 168 L398 478 Q398 498 378 498 L170 498 Q150 498 150 478 Z"
        fill="url(#bag-paper)"
        stroke="rgba(74,20,40,0.10)"
        strokeWidth="1.5"
      />
      <path d="M150 168 L150 498" stroke="rgba(74,20,40,0.14)" strokeWidth="2" />

      {/* folded front rim */}
      <path d="M150 168 L398 168 L398 202 L150 202 Z" fill="url(#bag-rim)" />
      <path d="M150 202 L398 202" stroke="rgba(74,20,40,0.12)" strokeWidth="1.5" />

      {/* front ribbon handle + gold grommets */}
      <path
        d="M198 214 C198 108, 350 108, 350 214"
        fill="none"
        stroke="#4A1428"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <circle cx="198" cy="216" r="7.5" fill="#C6A15B" stroke="#4A1428" strokeWidth="1.5" />
      <circle cx="350" cy="216" r="7.5" fill="#C6A15B" stroke="#4A1428" strokeWidth="1.5" />

      {/* printed emblem + shop logo */}
      <circle cx="274" cy="302" r="35" fill="none" stroke="#4A1428" strokeWidth="2.2" />
      <circle cx="274" cy="302" r="28" fill="none" stroke="#C6A15B" strokeWidth="1.2" />
      <text
        x="274"
        y="316"
        textAnchor="middle"
        fill="#4A1428"
        fontSize="36"
        fontWeight="600"
        style={{ fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif" }}
      >
        R
      </text>
      <text
        x="278"
        y="382"
        textAnchor="middle"
        fill="#4A1428"
        fontSize="34"
        fontWeight="600"
        letterSpacing="8"
        style={{ fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif" }}
      >
        RUPVELLE
      </text>
      <line x1="226" y1="398" x2="322" y2="398" stroke="#C6A15B" strokeWidth="2" />
      <text
        x="277"
        y="422"
        textAnchor="middle"
        fill="#9A7B3F"
        fontSize="11.5"
        fontWeight="700"
        letterSpacing="5"
        style={{ fontFamily: "var(--font-manrope), sans-serif" }}
      >
        WEAR YOUR GRACE
      </text>

      {/* bottom fold line */}
      <path d="M152 472 L396 472" stroke="rgba(74,20,40,0.10)" strokeWidth="2" />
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
          className="relative w-[min(66vw,320px)] sm:w-[360px]"
        >
          <RupvelleBag />
          {/* invisible marker at the centre of the bag opening */}
          <div
            ref={mouthRef}
            aria-hidden="true"
            className="absolute left-[57%] top-[28%] h-2 w-2 -translate-x-1/2"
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
