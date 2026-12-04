"use client";

import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export const EASE_OUT = "expo.out";
export const EASE_IN_OUT = "expo.inOut";

const MOTION_OK = "(prefers-reduced-motion: no-preference)";
const FINE_POINTER = "(hover: hover) and (pointer: fine)";

/**
 * Plays forward on first entry and never reverses. Used instead of `once: true`
 * because self-killing triggers can corrupt ScrollTrigger's refresh pass when
 * the page loads already scrolled (restored scroll position).
 */
export const PLAY_ONCE = "play none none none";

/**
 * Plays each time an element enters, scrolling down or back up, and rewinds once
 * it has left, ready to play again.
 */
export const REPLAY = "play reverse play reverse";

/** Text reveal attributes; all of them now share one plain fade-in. */
const TEXT_ANIMS = "[data-anim='lines'], [data-anim='chars'], [data-anim='words'], [data-anim='fade']";

/**
 * Fades text in once, the first time it reaches the lower part of the window
 * (straight away for text on screen at load). Siblings that enter together
 * cascade slightly by their position in the parent.
 */
export function fadeInOnce(el: HTMLElement) {
  const siblings = el.parentElement
    ? Array.from(el.parentElement.children).filter((c) => c.matches(TEXT_ANIMS))
    : [el];
  gsap.from(el, {
    autoAlpha: 0,
    duration: 1,
    delay: Math.min(Math.max(0, siblings.indexOf(el)), 6) * 0.08,
    ease: "power1.out",
    scrollTrigger: { trigger: el, start: "top 92%", toggleActions: PLAY_ONCE },
  });
}

interface RevealOptions {
  /** Replay reveals on every pass instead of playing them once. */
  replay?: boolean;
}

type SectionSetup = (section: HTMLElement) => void | (() => void);

/**
 * Declarative scroll animations driven by data attributes inside `scope`:
 *
 * - data-anim="lines" | "chars" | "words" | "fade"
 *                       text: one plain fade-in, played once (see fadeInOnce)
 * - data-anim="clip"    image wipe reveal; child [data-anim-inner] settles from a zoom
 * - data-anim="rule"    hairline that draws from left to right
 * - data-parallax="n"   scrubbed vertical drift of n yPercent across the viewport
 * - data-tilt="n"       3D tilt of up to n degrees toward the pointer (fine pointers only);
 *                       sets --tilt-x / --tilt-y (0-100%) for glare layers
 * - data-magnetic       element leans toward the pointer while hovered (fine pointers only)
 *
 * `setup` runs inside the same reduced-motion guard for section-specific timelines.
 */
export function useScrollReveal(
  scope: RefObject<HTMLElement | null>,
  setup?: SectionSetup,
  { replay = false }: RevealOptions = {}
) {
  const toggleActions = replay ? REPLAY : PLAY_ONCE;
  useGSAP(
    () => {
      const section = scope.current;
      if (!section) return;

      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const q = <T extends Element = HTMLElement>(selector: string) =>
          gsap.utils.toArray<T>(selector, section);

        // Text: one plain fade-in the first time it comes into view (at load for
        // text already on screen). It never moves, replays or reverses on scroll back.
        q(TEXT_ANIMS).forEach((el) => fadeInOnce(el));

        q("[data-anim='clip']").forEach((el) => {
          const from = el.dataset.clipFrom ?? "bottom";
          const start =
            from === "left"
              ? "inset(0% 100% 0% 0%)"
              : from === "right"
                ? "inset(0% 0% 0% 100%)"
                : "inset(100% 0% 0% 0%)";
          const inner = el.querySelector<HTMLElement>("[data-anim-inner]");
          // Clipped frames can sit inside sticky columns, which "leave" in layout terms while
          // still on screen, so they rewind only when scrolled back above their start.
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: el,
              start: "top 86%",
              toggleActions: replay ? "play none none reverse" : PLAY_ONCE,
            },
          });
          tl.fromTo(
            el,
            { clipPath: start },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: EASE_IN_OUT }
          );
          if (inner) {
            tl.from(inner, { scale: 1.3, duration: 1.9, ease: EASE_OUT }, 0.1);
          }
        });

        q("[data-anim='rule']").forEach((el) => {
          gsap.from(el, {
            scaleX: 0,
            transformOrigin: "left center",
            duration: 1.4,
            ease: EASE_IN_OUT,
            scrollTrigger: { trigger: el, start: "top 92%", toggleActions },
          });
        });

        q("[data-parallax]").forEach((el) => {
          const amount = Number(el.dataset.parallax) || 10;
          gsap.fromTo(
            el,
            { yPercent: -amount },
            {
              yPercent: amount,
              ease: "none",
              scrollTrigger: {
                trigger: el.parentElement ?? el,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        });

        const cleanups: (() => void)[] = [];
        const listen = (el: HTMLElement, type: string, fn: (e: PointerEvent) => void) => {
          el.addEventListener(type, fn as EventListener);
          cleanups.push(() => el.removeEventListener(type, fn as EventListener));
        };

        if (window.matchMedia(FINE_POINTER).matches) {
          q("[data-tilt]").forEach((el) => {
            const max = Number(el.dataset.tilt) || 8;
            gsap.set(el, { transformPerspective: 900 });
            const rx = gsap.quickTo(el, "rotationX", { duration: 0.7, ease: "power3.out" });
            const ry = gsap.quickTo(el, "rotationY", { duration: 0.7, ease: "power3.out" });
            listen(el, "pointermove", (e) => {
              const r = el.getBoundingClientRect();
              const px = (e.clientX - r.left) / r.width;
              const py = (e.clientY - r.top) / r.height;
              ry((px - 0.5) * 2 * max);
              rx((0.5 - py) * 2 * max);
              el.style.setProperty("--tilt-x", `${px * 100}%`);
              el.style.setProperty("--tilt-y", `${py * 100}%`);
            });
            listen(el, "pointerleave", () => {
              rx(0);
              ry(0);
            });
          });

          q("[data-magnetic]").forEach((el) => {
            const mx = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
            const my = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
            listen(el, "pointermove", (e) => {
              const r = el.getBoundingClientRect();
              mx((e.clientX - (r.left + r.width / 2)) * 0.3);
              my((e.clientY - (r.top + r.height / 2)) * 0.4);
            });
            listen(el, "pointerleave", () => {
              mx(0);
              my(0);
            });
          });
        }

        const teardown = setup?.(section);
        return () => {
          cleanups.forEach((fn) => fn());
          teardown?.();
        };
      });

      return () => mm.revert();
    },
    { scope }
  );
}
