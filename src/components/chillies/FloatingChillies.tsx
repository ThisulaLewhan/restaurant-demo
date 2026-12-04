"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * The two dried chillies cut from the original object sheet (transparent PNGs,
 * aspect kept exactly). 1: straight pod, stem top-left. 2: curved pod, stem top-right.
 */
const CHILLI_IMAGES = {
  1: { src: "/images/chilli-dried-01.png", width: 560, height: 482 },
  2: { src: "/images/chilli-dried-02.png", width: 560, height: 469 },
} as const;

export interface ChilliPlacement {
  /** Position of the chilli's centre inside the container, in %. */
  x: number;
  y: number;
  /** Width as a CSS length, e.g. "clamp(70px,9vw,130px)". */
  size: string;
  rotate: number;
  /** Which original chilli image: 1 (straight) or 2 (curved). */
  asset?: 1 | 2;
  /** Mirror horizontally. */
  flip?: boolean;
  /** Scroll parallax strength; also sets how blurred and dim a far chilli looks. */
  depth?: number;
  /** Draw above (true) or below the content that follows in the DOM. */
  front?: boolean;
}

/**
 * Decorative dried chillies (the original photographed assets) scattered over a positioned parent. Each one bobs
 * and sways slowly at its own pace, drifts with scroll by its depth, and eases
 * in as the group scrolls into view. Static with reduced motion.
 */
export function FloatingChillies({
  items,
  className = "",
}: {
  items: ChilliPlacement[];
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root) return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const chillies = gsap.utils.toArray<HTMLElement>("[data-chilli]", root);
        chillies.forEach((el, i) => {
          const depth = Number(el.dataset.depth) || 1;
          const float = el.querySelector<HTMLElement>("[data-chilli-float]");

          // Entry: fades and settles in; rewinds once scrolled back above.
          gsap.from(el, {
            autoAlpha: 0,
            scale: 0.85,
            duration: 1.4,
            delay: i * 0.12,
            ease: "expo.out",
            scrollTrigger: { trigger: root, start: "top 85%", toggleActions: "play none none reverse" },
          });

          // Parallax: nearer chillies travel further.
          gsap.fromTo(
            el,
            { y: 50 * depth },
            {
              y: -50 * depth,
              ease: "none",
              scrollTrigger: { trigger: root, start: "top bottom", end: "bottom top", scrub: true },
            }
          );

          // Idle float, each at its own speed.
          if (float) {
            gsap.to(float, {
              y: gsap.utils.random(-14, -8),
              rotation: gsap.utils.random(-7, 7),
              duration: gsap.utils.random(3.2, 5.2),
              delay: gsap.utils.random(0, 1.5),
              repeat: -1,
              yoyo: true,
              ease: "sine.inOut",
            });
          }
        });
      });
      return () => mm.revert();
    },
    { scope: rootRef }
  );

  return (
    <div ref={rootRef} aria-hidden="true" className={`pointer-events-none absolute inset-0 ${className}`}>
      {items.map((item, i) => {
        const depth = item.depth ?? 1;
        return (
          <div
            key={i}
            data-chilli
            data-depth={depth}
            className={`absolute -translate-x-1/2 -translate-y-1/2 ${item.front ? "z-10" : ""}`}
            style={{
              left: `${item.x}%`,
              top: `${item.y}%`,
              width: item.size,
              filter: depth < 0.8 ? "blur(1.5px) brightness(0.75)" : "drop-shadow(0 14px 18px rgba(0,0,0,0.6))",
            }}
          >
            <div data-chilli-float>
              <div style={{ transform: `rotate(${item.rotate}deg) scaleX(${item.flip ? -1 : 1})` }}>
                <Image
                  src={CHILLI_IMAGES[item.asset ?? 1].src}
                  width={CHILLI_IMAGES[item.asset ?? 1].width}
                  height={CHILLI_IMAGES[item.asset ?? 1].height}
                  alt=""
                  sizes="220px"
                  draggable={false}
                  className="block h-auto w-full select-none"
                />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
