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

interface RevealOptions {
  /** Replay reveals on every pass instead of playing them once. */
  replay?: boolean;
}

type SectionSetup = (section: HTMLElement) => void | (() => void);

/**
 * Declarative scroll animations driven by data attributes inside `scope`:
 *
 * - data-anim="lines"   masked line-by-line headline reveal (SplitText)
 * - data-anim="words"   words brighten one by one while scrolling (scrubbed)
 * - data-anim="fade"    fade + rise, batched so siblings stagger together
 * - data-anim="clip"    image wipe reveal; child [data-anim-inner] settles from a zoom
 * - data-anim="rule"    hairline that draws from left to right
 * - data-parallax="n"   scrubbed vertical drift of n yPercent across the viewport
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

        q("[data-anim='lines']").forEach((el) => {
          // autoSplit re-runs onSplit after font loads / resizes. Once a line
          // reveal has played, later re-splits leave the text static.
          let revealed = false;
          SplitText.create(el, {
            type: "lines",
            mask: "lines",
            linesClass: "split-line",
            autoSplit: true,
            onSplit: (self) => {
              // Replaying reveals rebuild with each re-split; play-once ones stay put.
              if (revealed && !replay) return;
              return gsap.from(self.lines, {
                yPercent: 110,
                duration: 1.2,
                stagger: 0.1,
                ease: EASE_OUT,
                scrollTrigger: {
                  trigger: el,
                  start: "top 88%",
                  toggleActions,
                  onEnter: () => {
                    revealed = true;
                  },
                },
              });
            },
          });
        });

        q("[data-anim='words']").forEach((el) => {
          SplitText.create(el, {
            type: "words",
            autoSplit: true,
            onSplit: (self) =>
              gsap.fromTo(
                self.words,
                { opacity: 0.14 },
                {
                  opacity: 1,
                  stagger: 0.08,
                  ease: "none",
                  scrollTrigger: {
                    trigger: el,
                    start: "top 82%",
                    end: "bottom 48%",
                    scrub: 0.6,
                  },
                }
              ),
          });
        });

        q("[data-anim='fade']").forEach((el) => {
          // Siblings that enter together cascade by their position in the parent.
          const siblings = el.parentElement
            ? Array.from(el.parentElement.children).filter((c) => c.matches("[data-anim='fade']"))
            : [el];
          gsap.from(el, {
            autoAlpha: 0,
            y: 36,
            duration: 1.1,
            delay: Math.min(siblings.indexOf(el), 6) * 0.08,
            ease: EASE_OUT,
            scrollTrigger: { trigger: el, start: "top 90%", toggleActions },
          });
        });

        q("[data-anim='clip']").forEach((el) => {
          const from = el.dataset.clipFrom ?? "bottom";
          const start =
            from === "left"
              ? "inset(0% 100% 0% 0%)"
              : from === "right"
                ? "inset(0% 0% 0% 100%)"
                : "inset(100% 0% 0% 0%)";
          const inner = el.querySelector<HTMLElement>("[data-anim-inner]");
          const tl = gsap.timeline({
            scrollTrigger: { trigger: el, start: "top 86%", toggleActions },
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

        return setup?.(section);
      });

      return () => mm.revert();
    },
    { scope }
  );
}
