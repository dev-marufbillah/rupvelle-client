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
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const timersRef = useRef<number[]>([]);

  /*
   * The curtain is rendered on the server too, so the very first
   * paint is fully covered — no product can flash through before
   * hydration. Returning visitors (seen this session) skip it in a
   * layout effect, i.e. before paint.
   */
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, []);

  const startReveal = useCallback(() => {
    if (phaseRef.current !== "hold") return;
    window.scrollTo(0, 0);
    setPhase("reveal");
    try {
      window.sessionStorage.setItem(SEEN_KEY, "1");
    } catch {
      /* private mode — curtain simply shows again next load */
    }
    // Sequence is strict: the curtain finishes moving away first;
    // in the same beat it leaves the screen, the homepage appears.
    const revealDelay = prefersReduced ? 410 : 820;
    timersRef.current.push(
      window.setTimeout(() => {
        onRevealStart();
        setPhase("gone");
      }, revealDelay),
    );
  }, [onRevealStart, prefersReduced]);

  /* Hold, then reveal. Scroll stays locked until the curtain is gone. */
  useEffect(() => {
    if (phase === "gone") return undefined;
    const root = document.documentElement;
    const prevRootOverflow = root.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    root.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    window.scrollTo(0, 0);
    const t =
      phase === "hold"
        ? window.setTimeout(startReveal, prefersReduced ? 450 : 2000)
        : undefined;
    return () => {
      if (t) window.clearTimeout(t);
      root.style.overflow = prevRootOverflow;
      document.body.style.overflow = prevBodyOverflow;
    };
  }, [phase, prefersReduced, startReveal]);

  if (phase === "gone") return null;

  return (
    <>
      <noscript>
        <style>{`[data-rupvelle-curtain]{display:none!important}`}</style>
      </noscript>
    <motion.div
      data-rupvelle-curtain="true"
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
          ? prefersReduced
            ? { scale: 1, opacity: 0, filter: "blur(0px)" }
            : { scale: 2.7, opacity: 1, filter: "blur(16px)" }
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
    </>
  );
}
