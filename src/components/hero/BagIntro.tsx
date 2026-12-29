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

/** Big realistic paper shopping bag with the RUPVELLE logo printed on it. */
function RupvelleBag() {
  return (
    <svg viewBox="0 0 460 540" className="w-full drop-shadow-2xl" aria-hidden="true">
      <defs>
        <linearGradient id="bag-paper" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFEF8" />
          <stop offset="55%" stopColor="#F6EEDC" />
          <stop offset="100%" stopColor="#EBDFC6" />
        </linearGradient>
        <linearGradient id="bag-side" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#EFE3CB" />
          <stop offset="100%" stopColor="#DCC9A4" />
        </linearGradient>
        <linearGradient id="bag-rim" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFDF6" />
          <stop offset="100%" stopColor="#F1E6CF" />
        </linearGradient>
        <radialGradient id="bag-mouth" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#17100B" />
          <stop offset="70%" stopColor="#2B2016" />
          <stop offset="100%" stopColor="#4A3826" />
        </radialGradient>
        <filter id="bag-blur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>

      {/* soft floor shadow */}
      <ellipse cx="230" cy="508" rx="155" ry="17" fill="#000000" opacity="0.28" filter="url(#bag-blur)" />

      {/* back handle */}
      <path
        d="M158 152 C158 58, 302 58, 302 152"
        fill="none"
        stroke="#3A1220"
        strokeWidth="11"
        strokeLinecap="round"
      />

      {/* tissue paper peeking from the back rim */}
      <path
        d="M150 162 L198 132 L228 154 L256 128 L290 160 L298 170 L162 170 Z"
        fill="#F7EFDD"
        opacity="0.95"
      />

      {/* body */}
      <path
        d="M72 168 L388 168 L374 488 Q372 508 352 508 L108 508 Q88 508 86 488 Z"
        fill="url(#bag-paper)"
        stroke="rgba(74,20,40,0.10)"
        strokeWidth="1.5"
      />

      {/* side gusset shading + left highlight */}
      <path d="M388 168 L352 168 L362 508 L374 488 Z" fill="url(#bag-side)" opacity="0.85" />
      <path d="M72 168 L104 168 L112 508 L86 488 Z" fill="#FFFFFF" opacity="0.35" />

      {/* dark opening */}
      <ellipse cx="230" cy="168" rx="158" ry="25" fill="url(#bag-mouth)" />

      {/* front handle */}
      <path
        d="M172 178 C172 96, 288 96, 288 178"
        fill="none"
        stroke="#4A1428"
        strokeWidth="10"
        strokeLinecap="round"
      />

      {/* folded front rim */}
      <path
        d="M72 168 Q230 196 388 168 L384 208 Q230 236 76 208 Z"
        fill="url(#bag-rim)"
        stroke="rgba(74,20,40,0.10)"
        strokeWidth="1.2"
      />

      {/* bottom fold line */}
      <path d="M88 482 L372 482" stroke="rgba(74,20,40,0.10)" strokeWidth="2" />

      {/* printed shop logo */}
      <text
        x="235"
        y="332"
        textAnchor="middle"
        fill="#4A1428"
        fontSize="40"
        fontWeight="600"
        letterSpacing="10"
        style={{ fontFamily: "var(--font-cormorant), 'Cormorant Garamond', serif" }}
      >
        RUPVELLE
      </text>
      <line x1="178" y1="352" x2="282" y2="352" stroke="#C6A15B" strokeWidth="2" />
      <text
        x="233"
        y="378"
        textAnchor="middle"
        fill="#9A7B3F"
        fontSize="13"
        fontWeight="700"
        letterSpacing="6"
        style={{ fontFamily: "var(--font-manrope), sans-serif" }}
      >
        WEAR YOUR GRACE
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
          className="relative w-[min(66vw,320px)] sm:w-[360px]"
        >
          <RupvelleBag />
          {/* invisible marker at the centre of the bag opening */}
          <div
            ref={mouthRef}
            aria-hidden="true"
            className="absolute left-1/2 top-[31%] h-2 w-2 -translate-x-1/2"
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
