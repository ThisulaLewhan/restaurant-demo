"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { restaurantConfig } from "@/data/restaurant";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Slow editorial ticker between sections. Drifts continuously and briefly
 * speeds up (or reverses) with scroll velocity.
 */
export function MarqueeBand() {
  const rootRef = useRef<HTMLDivElement>(null);
  const words = restaurantConfig.marquee;

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const loop = gsap.to("[data-marquee-track]", {
          xPercent: -50,
          duration: 38,
          ease: "none",
          repeat: -1,
        });

        const st = ScrollTrigger.create({
          trigger: rootRef.current,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self) => {
            const boost = gsap.utils.clamp(-5, 5, self.getVelocity() / 260);
            gsap.to(loop, {
              timeScale: boost === 0 ? 1 : boost,
              duration: 0.25,
              overwrite: true,
              onComplete: () => {
                gsap.to(loop, { timeScale: self.direction, duration: 1.2, ease: "power2.out" });
              },
            });
          },
        });

        return () => st.kill();
      });
      return () => mm.revert();
    },
    { scope: rootRef }
  );

  const sequence = [...words, ...words];

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="relative overflow-hidden bg-[#101010] py-6 sm:py-8"
    >
      <div data-marquee-track className="flex w-max items-center will-change-transform">
        {sequence.map((word, i) => (
          <span
            key={`${word}-${i}`}
            className="whitespace-nowrap px-8 font-serif text-[clamp(1.8rem,4vw,3.5rem)] leading-none text-[#F5F0EC]/45 sm:px-14"
          >
            {word}
          </span>
        ))}
      </div>
    </div>
  );
}
