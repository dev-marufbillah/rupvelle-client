"use client";

/**
 * Opening curtain — recreated from the reference video's entrance:
 * a deep-maroon satin screen (soft vertical fabric folds, the
 * RUPVELLE logo woven at its centre) holds for a beat, then the
 * camera dives through it (fabric rushes past with a blur) into the
 * boutique, landing on a close-up that zooms out to the wide rail
 * scene — exactly like the video's first transition.
 *
 * Shown once per browser session; tap/click skips the hold.
 */

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";

const SEEN_KEY = "rupvelle-curtain-seen";

const SATIN_BG =
  "radial-gradient(120% 90% at 50% 0%, rgba(255,214,190,0.16) 0%, transparent 55%), " +
  "repeating-linear-gradient(90deg, rgba(255,235,220,0.10) 0px, rgba(255,235,220,0.10) 34px, rgba(20,2,8,0.22) 78px, rgba(20,2,8,0.22) 118px, transparent 168px), " +
  "repeating-linear-gradient(90deg, rgba(255,255,255,0.05) 0px, transparent 22px, rgba(0,0,0,0.10) 47px, transparent 83px), " +
  "linear-gradient(178deg, #73263c 0%, #55142A 38%, #460f22 72%, #380b1c 100%)";

export default function CurtainIntro({
  onRevealStart,
}: {
  onRevealStart: () => void;
}) {
  const prefersReduced = useReducedMotion();
  const [phase, setPhase] = useState<"hold" | "reveal" | "gone">("hold");
  const [decided, setDecided] = useState(false);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;

  /* Decide before first paint: returning visitors skip the curtain. */
  useLayoutEffect(() => {
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      seen = false;
    }
    if (seen) {
      onRevealStart();
      setPhase("gone");
    }
    setDecided(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const startReveal = useCallback(() => {
    if (phaseRef.current !== "hold") return;
    setPhase("reveal");
    onRevealStart();
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* private mode — curtain simply shows again next load */
    }
    window.setTimeout(() => setPhase("gone"), prefersReduced ? 350 : 950);
  }, [onRevealStart, prefersReduced]);

  /* Hold, then reveal. Scroll is locked while the curtain is up. */
  useEffect(() => {
    if (!decided || phase === "gone") return undefined;
    if (phase !== "hold") return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
    const t = window.setTimeout(startReveal, prefersReduced ? 450 : 2000);
    return () => {
      window.clearTimeout(t);
      document.body.style.overflow = prevOverflow;
    };
  }, [decided, phase, prefersReduced, startReveal]);

  if (!decided || phase === "gone") return null;

  return (
    <motion.div
      role="button"
      tabIndex={0}
      aria-label="RUPVELLE — tap to enter"
      onClick={startReveal}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") startReveal();
      }}
      className="fixed inset-0 z-[90] cursor-pointer overflow-hidden"
      initial={false}
      animate={
        phase === "reveal"
          ? { scale: prefersReduced ? 1 : 2.7, opacity: 0, filter: "blur(16px)" }
          : { scale: 1, opacity: 1, filter: "blur(0px)" }
      }
      transition={
        phase === "reveal"
          ? { duration: prefersReduced ? 0.3 : 0.7, ease: "easeIn" }
          : { duration: 2.1, ease: "linear" }
      }
    >
      <div className="absolute inset-0" style={{ background: SATIN_BG }} aria-hidden="true" />
      <div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_46%,rgba(10,1,5,0.55)_100%)]"
        aria-hidden="true"
      />
      <div className="relative flex h-full flex-col items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.05 }}
        >
          <Image
            src="/images/logo-lockup.png"
            alt="RUPVELLE — Wear Your Grace"
            width={1100}
            height={924}
            priority
            className="h-auto w-[min(440px,74vw)] drop-shadow-[0_2px_18px_rgba(0,0,0,0.35)]"
          />
        </motion.div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: phase === "hold" ? [0, 0.55, 0.3, 0.55] : 0 }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
          className="mt-8 text-[10px] font-bold uppercase tracking-[0.34em] text-[#E8C9C9]/80"
        >
          Tap to enter
        </motion.p>
      </div>
    </motion.div>
  );
}
