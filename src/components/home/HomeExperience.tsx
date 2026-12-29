"use client";

/**
 * Client shell that sequences the entrance: maroon satin curtain
 * holds, then dives through into the boutique while the rail scene
 * zooms out from close-up to wide (the reference video's opening
 * transition). `children` (collection, footer) render server-side.
 */

import { useState, type ReactNode } from "react";
import CurtainIntro from "./CurtainIntro";
import RailJourney from "./RailJourney";

export default function HomeExperience({ children }: { children: ReactNode }) {
  const [revealed, setRevealed] = useState(false);

  return (
    <>
      <CurtainIntro onRevealStart={() => setRevealed(true)} />
      <div id="top">
        <RailJourney introZoom={!revealed} />
        {children}
      </div>
    </>
  );
}
