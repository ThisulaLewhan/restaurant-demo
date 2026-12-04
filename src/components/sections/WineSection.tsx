"use client";

import { useRef } from "react";
import gsap from "gsap";
import { useScrollReveal } from "@/components/animations/useScrollReveal";

const LINES = ["Uncorked at the table.", "Poured slowly.", "Raise a glass."];

/**
 * Wine showcase: a tall section whose inner stage stays on screen (CSS sticky)
 * while the reader scrolls through it, and three short lines hand over from
 * one to the next. The travelling 3D bottle (WineBottleJourney) comes to rest
 * in `[data-wine-slot]` here, stands up beside the wine glass, then moves on.
 */
export function WineSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useScrollReveal(
    sectionRef,
    (section) => {
      const lines = gsap.utils.toArray<HTMLElement>("[data-wine-line]", section);

      // Across the sticky stretch: hand the lines over.
      const tl = gsap.timeline({ paused: true, defaults: { ease: "power2.inOut", duration: 1 } });
      gsap.set(lines.slice(1), { yPercent: 100, autoAlpha: 0 });
      lines.forEach((line, i) => {
        const next = lines[i + 1];
        if (!next) return;
        const at = i * 1.4 + 0.4;
        tl.to(line, { yPercent: -100, autoAlpha: 0 }, at).to(next, { yPercent: 0, autoAlpha: 1 }, at);
      });
      tl.to({}, { duration: 0.4 });

      // Progress is read from the section's live position on every scroll, so it
      // stays right even when content above (lazy media, the menu book) changes height.
      const clamp = gsap.utils.clamp(0, 1);
      const scrubTo = gsap.quickTo(tl, "progress", { duration: 0.6, ease: "power3.out" });
      const update = () => {
        const rect = section.getBoundingClientRect();
        const vh = window.innerHeight;
        scrubTo(clamp(-rect.top / Math.max(1, rect.height - vh)));
      };
      update();
      window.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      return () => {
        window.removeEventListener("scroll", update);
        window.removeEventListener("resize", update);
      };
    },
    { replay: true }
  );

  return (
    <section
      id="wine"
      ref={sectionRef}
      aria-label="Wine"
      className="relative h-[260vh] bg-[#0c0b0b]"
    >
      <div data-wine-stage className="sticky top-0 flex h-dvh items-center overflow-hidden">
        {/* Warm pool of light behind the bottle. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[80vmin] w-[80vmin] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(179,38,50,0.24),rgba(179,38,50,0.06)_45%,transparent_70%)] lg:left-[64%]"
        />

        <div className="container-x relative grid h-full grid-cols-1 grid-rows-[1fr_auto] items-center gap-6 pb-12 pt-24 lg:grid-cols-12 lg:grid-rows-1 lg:gap-12 lg:pb-10 lg:pt-24">
          {/* The travelling 3D bottle rolls in here, stands up and comes to rest beside a 3D wine glass. */}
          <div data-wine-slot className="relative row-start-1 h-full min-h-0 lg:col-span-6 lg:col-start-7">
            <div className="absolute bottom-[8%] left-1/2 aspect-[3/4] h-[min(80%,88vw)] -translate-x-1/2">
              {/* Where the bottle stands: its base is this bottom edge (centred), its height this height. */}
              <div data-wine-bottle-stand className="absolute bottom-0 left-[26%] h-full w-px" />

              {/* Where the 3D wine glass stands (base centre); it slides in as the bottle stands up. */}
              <div data-wine-glass-spot className="absolute bottom-0 left-[76%] h-px w-px" />
            </div>
          </div>

          <div className="relative row-start-2 text-center lg:col-span-6 lg:col-start-1 lg:row-start-1 lg:text-left">
            <h2 className="sr-only">{LINES.join(" ")}</h2>
            <div
              aria-hidden="true"
              className="relative h-[2.2em] overflow-hidden font-serif text-[clamp(2.4rem,6vw,5.5rem)] font-medium leading-[1.05] tracking-[-0.025em] text-[#F5F0EC]"
            >
              {LINES.map((line, i) => (
                <p
                  key={line}
                  data-wine-line
                  // Before scripts run only the first line shows; with reduced motion only the last.
                  className={`absolute inset-0 text-balance ${
                    i === 0
                      ? "motion-reduce:hidden"
                      : i === LINES.length - 1
                        ? "motion-safe:invisible"
                        : "invisible"
                  }`}
                >
                  {i === LINES.length - 1 ? (
                    <>
                      Raise a <em className="text-[#E04448]">glass.</em>
                    </>
                  ) : (
                    line
                  )}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
