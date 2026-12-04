"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { BottleLabel } from "./bottleModel";
import type { ScrollMark } from "./WineBottleJourney";

// Three.js and the bottle are one lazy chunk, browser only.
const WineBottleJourney = dynamic(() => import("./WineBottleJourney"), { ssr: false });

/** Label copy: the restaurant's own name and tagline only, no origin, vintage or awards. */
const LABEL: BottleLabel = { brand: "The Terrace", title: "Red Wine", detail: "Open-Air & Evening Dining" };

/** Rolling begins as the "Celebrate at The Terrace" title scrolls up the screen. */
const START: ScrollMark = { selector: "[data-celeb-frame]", elementAt: 0, viewportAt: 0.35 };

/** Mounts the rolling bottle once the reader nears Celebrations. */
export function WineBottleLoader() {
  const [load, setLoad] = useState(false);

  useEffect(() => {
    const start = document.getElementById("celebrations");
    if (!start) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setLoad(true);
          io.disconnect();
        }
      },
      { rootMargin: "1500px 0px" }
    );
    io.observe(start);
    return () => io.disconnect();
  }, []);

  return load ? (
    <WineBottleJourney start={START} restSlot="[data-wine-bottle-stand]" label={LABEL} />
  ) : null;
}
