"use client";

import Image, { getImageProps } from "next/image";
import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { restaurantConfig } from "@/data/restaurant";
import { ActionPill } from "@/components/ui/ActionPill";

gsap.registerPlugin(ScrollTrigger);

const HERO_PLATES = [
  {
    id: "kottu",
    label: "Kottu",
    src: "/images/kottu.png",
    alt: "Spiced Sri Lankan kottu roti on a matte black ceramic plate",
  },
  {
    id: "noodles",
    label: "Noodles",
    src: "/images/noodles.png",
    alt: "Wok-tossed noodles with crisp vegetables on a matte black ceramic plate",
  },
  {
    id: "rice",
    label: "Fried Rice",
    src: "/images/rice.png",
    alt: "Signature wok-seared fried rice on a matte black ceramic plate",
  },
] as const;

/**
 * One `sizes` for both plate stages, so the desktop and mobile copies of a plate
 * resolve to the same file and it is downloaded once whichever stage is shown.
 * Signatures reuses it for the hand-off plate, so that plate is the same file too.
 */
export const PLATE_SIZES = "(min-width: 1280px) 920px, (min-width: 1024px) 820px, (min-width: 640px) 590px, 490px";

/** Art-directed background: the browser downloads only the file for its viewport. */
function HeroBackground() {
  // Eager: this is the page's largest paint, and getImageProps defaults to lazy.
  const common = { alt: "", sizes: "100vw", fetchPriority: "high" as const, loading: "eager" as const };
  const {
    props: { srcSet: desktop },
  } = getImageProps({ ...common, src: "/images/desktop-bg.png", width: 1828, height: 860 });
  const {
    props: { srcSet: mobile, ...rest },
  } = getImageProps({ ...common, src: "/images/mobile-bg.png", width: 1086, height: 1448 });
  return (
    <picture>
      <source media="(min-width: 1024px)" srcSet={desktop} />
      <source srcSet={mobile} />
      <img {...rest} alt="" className="absolute inset-0 h-full w-full object-cover object-center" />
    </picture>
  );
}

/**
 * Hero section featuring oversized right-bleeding transparent dish plates
 * in a pinned GSAP ScrollTrigger circular rotation (entering from the top,
 * settling into focus, and rotating out toward the bottom-right).
 */
export function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const isReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (isReduced) {
        setReducedMotion(true);
        return;
      }

      // 1. Initial load entrance (Kottu enters smoothly from upper-right arc)
      const introTl = gsap.timeline({ defaults: { ease: "power3.out" } });

      introTl
        .from("[data-hero-stage-enter]", {
          x: 60,
          y: -32,
          scale: 0.9,
          rotation: 10,
          opacity: 0,
          duration: 1.05,
          clearProps: "transform,opacity",
        })
        .from(
          "[data-hero-line]",
          {
            y: 24,
            opacity: 0,
            duration: 0.65,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          0.14
        )
        .from(
          "[data-hero-desc]",
          {
            y: 14,
            opacity: 0,
            duration: 0.55,
            clearProps: "transform,opacity",
          },
          0.3
        )
        .from(
          "[data-hero-cta]",
          {
            y: 12,
            opacity: 0,
            duration: 0.5,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          0.4
        );

      // 2. Scroll-controlled circular plate rotation (pinned hero)
      const mm = gsap.matchMedia();

      const setupStageAnimation = (stageSelector: string, scrollDistance: string) => {
        const stage = section.querySelector<HTMLElement>(stageSelector);
        if (!stage) return;

        const kottuEl = stage.querySelector<HTMLElement>('[data-plate="kottu"]');
        const noodlesEl = stage.querySelector<HTMLElement>('[data-plate="noodles"]');
        const riceEl = stage.querySelector<HTMLElement>('[data-plate="rice"]');
        if (!kottuEl || !noodlesEl || !riceEl) return;

        // Initial positions: Kottu centered, Noodles & Fried Rice waiting off-screen on the upper circular arc (100% opaque)
        gsap.set(kottuEl, {
          xPercent: 0,
          yPercent: 0,
          scale: 1,
          rotation: 0,
          opacity: 1,
          zIndex: 30,
        });
        gsap.set(noodlesEl, {
          xPercent: 145,
          yPercent: -165,
          scale: 0.55,
          rotation: 34,
          opacity: 1,
          zIndex: 20,
        });
        gsap.set(riceEl, {
          xPercent: 145,
          yPercent: -165,
          scale: 0.55,
          rotation: 34,
          opacity: 1,
          zIndex: 10,
        });

        const scrollTl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: "top top",
            end: scrollDistance,
            pin: true,
            pinSpacing: true,
            anticipatePin: 1,
            scrub: 0.9,
            invalidateOnRefresh: true,
            // Refreshed before every other trigger: the Signatures hand-off starts
            // where this pin ends, so it must read the up-to-date end (also after
            // a resize swaps the desktop and mobile sequences).
            refreshPriority: 1,
          },
        });

        // Hold Stage 01 (Kottu)
        scrollTl.to({}, { duration: 0.12 });

        // Stage 01 → Stage 02: Kottu rotates down-right out, Noodles enters from TOP along circular arc
        scrollTl
          .to(
            kottuEl,
            {
              xPercent: 52,
              yPercent: 58,
              scale: 0.76,
              rotation: -17,
              duration: 0.2,
              ease: "power1.in",
            },
            "t1"
          )
          .to(
            kottuEl,
            {
              xPercent: 145,
              yPercent: 165,
              scale: 0.55,
              rotation: -34,
              zIndex: 10,
              duration: 0.2,
              ease: "power1.out",
            },
            "t1+=0.2"
          )
          .to(
            noodlesEl,
            {
              xPercent: 52,
              yPercent: -58,
              scale: 0.76,
              rotation: 17,
              zIndex: 25,
              duration: 0.2,
              ease: "power1.in",
            },
            "t1"
          )
          .to(
            noodlesEl,
            {
              xPercent: 0,
              yPercent: 0,
              scale: 1,
              rotation: 0,
              zIndex: 30,
              duration: 0.2,
              ease: "power2.out",
            },
            "t1+=0.2"
          );

        // Hold Stage 02 (Noodles)
        scrollTl.to({}, { duration: 0.12 });

        // Stage 02 → Stage 03: Noodles rotates down-right out, Fried Rice enters from TOP along circular arc
        scrollTl
          .to(
            noodlesEl,
            {
              xPercent: 52,
              yPercent: 58,
              scale: 0.76,
              rotation: -17,
              duration: 0.2,
              ease: "power1.in",
            },
            "t2"
          )
          .to(
            noodlesEl,
            {
              xPercent: 145,
              yPercent: 165,
              scale: 0.55,
              rotation: -34,
              zIndex: 10,
              duration: 0.2,
              ease: "power1.out",
            },
            "t2+=0.2"
          )
          .to(
            riceEl,
            {
              xPercent: 52,
              yPercent: -58,
              scale: 0.76,
              rotation: 17,
              zIndex: 25,
              duration: 0.2,
              ease: "power1.in",
            },
            "t2"
          )
          .to(
            riceEl,
            {
              xPercent: 0,
              yPercent: 0,
              scale: 1,
              rotation: 0,
              zIndex: 30,
              duration: 0.2,
              ease: "power2.out",
            },
            "t2+=0.2"
          );

        // Hold Stage 03 (Fried Rice) before releasing pin
        scrollTl.to({}, { duration: 0.12 });
      };

      mm.add("(min-width: 1024px)", () => {
        setupStageAnimation('[data-stage="desktop"]', "+=2100");
      });
      mm.add("(max-width: 1023px)", () => {
        setupStageAnimation('[data-stage="mobile"]', "+=1400");
      });

      return () => {
        mm.revert();
      };
    },
    { scope: sectionRef }
  );

  const { hero } = restaurantConfig;

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative flex min-h-dvh items-end overflow-hidden bg-[#101010] pt-24 pb-4 sm:pt-28 sm:pb-8 lg:items-center lg:pt-14 lg:pb-16"
    >
      {/* Hero Background Images (Stationary During Scroll) */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0">
        <HeroBackground />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#101010] to-transparent" />
      </div>

      {/* Desktop Oversized Right-Dominant Plate Stage (breaks out past right edge, seated on table & napkin) */}
      <div
        data-stage="desktop"
        className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:right-[-8vw] lg:z-10 lg:w-[60vw] xl:right-[-6vw] xl:w-[58vw]"
      >
        <div className="relative flex h-full w-full items-end justify-center lg:pb-14 xl:pb-16">
          <div
            data-hero-stage-enter
            className="relative aspect-video w-full max-w-[820px] xl:max-w-[920px]"
          >
            {/* Stationary Ambient Table Cast Shadow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[12%] right-[12%] bottom-[1%] h-14 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.9)_0%,rgba(0,0,0,0.55)_52%,transparent_78%)] blur-xl"
            />

            {HERO_PLATES.map((plate, index) => {
              // With reduced motion there is no sequence: only the first plate shows.
              const isReducedVisible = reducedMotion && index === 0;
              return (
                <div
                  key={plate.id}
                  data-plate={plate.id}
                  className={`pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform ${
                    reducedMotion
                      ? isReducedVisible
                        ? "opacity-100 transition-opacity duration-300"
                        : "opacity-0 transition-opacity duration-300"
                      : ""
                  }`}
                >
                  <div className="relative aspect-video w-full">
                    {/* Tight Plate-to-Table Contact Occlusion Shadow Hugging Plate Bottom */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-[18%] right-[18%] bottom-[4%] h-7 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,1)_0%,rgba(0,0,0,0.88)_50%,transparent_76%)] blur-[6px]"
                    />
                    <Image
                      src={plate.src}
                      alt={plate.alt}
                      fill
                      loading="eager"
                      fetchPriority={index === 0 ? "high" : "auto"}
                      sizes={PLATE_SIZES}
                      className="object-contain object-center drop-shadow-[0_14px_14px_rgba(0,0,0,0.95)]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Mobile / Tablet Large Plate Stage (Seated on Table Surface After Text & Buttons) */}
          <div data-stage="mobile" className="order-2 mt-2 flex flex-col items-center lg:hidden">
            <div
              data-hero-stage-enter
              className="relative flex h-[250px] w-[114%] max-w-[490px] translate-y-2 items-center justify-center sm:h-[330px] sm:max-w-[590px] sm:translate-y-4"
            >
              {/* Stationary Ambient Table Cast Shadow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-[12%] right-[12%] bottom-[2%] h-14 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.92)_0%,rgba(0,0,0,0.55)_52%,transparent_78%)] blur-xl"
              />

              {HERO_PLATES.map((plate, index) => {
                // With reduced motion there is no sequence: only the first plate shows.
                const isReducedVisible = reducedMotion && index === 0;
                return (
                  <div
                    key={plate.id}
                    data-plate={plate.id}
                    className={`pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform ${
                      reducedMotion
                        ? isReducedVisible
                          ? "opacity-100 transition-opacity duration-300"
                          : "opacity-0 transition-opacity duration-300"
                        : ""
                    }`}
                  >
                    <div className="relative h-full w-full">
                      {/* Tight Plate-to-Table Contact Occlusion Shadow */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-[18%] right-[18%] bottom-[4%] h-8 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.98)_0%,rgba(0,0,0,0.8)_48%,transparent_75%)] blur-md"
                      />
                      <Image
                        src={plate.src}
                        alt={plate.alt}
                        fill
                        loading="eager"
                        fetchPriority={index === 0 ? "high" : "auto"}
                        sizes={PLATE_SIZES}
                        className="object-contain object-center drop-shadow-[0_20px_22px_rgba(0,0,0,0.9)]"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Left Editorial Content — Completely Stationary During Scroll */}
          <div className="order-1 flex flex-col items-start lg:-mt-8 lg:col-span-6">
            <h1 className="font-serif text-[clamp(2.4rem,5.2vw,4.65rem)] font-medium leading-[1.04] tracking-[-0.02em] text-[#F5F0EC]">
              {hero.headlineLines.map((line, index) => (
                <span
                  key={line}
                  data-hero-line
                  className={`block ${
                    index === hero.accentWordIndex ? "italic text-[#E04448]" : ""
                  }`}
                >
                  {line}
                </span>
              ))}
            </h1>

            <p
              data-hero-desc
              className="mt-2.5 max-w-lg text-sm leading-relaxed text-[#A9A19C] sm:mt-3 sm:text-base lg:text-lg"
            >
              {hero.description}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-3.5 sm:mt-6 sm:gap-4">
              <div data-hero-cta>
                <ActionPill href={hero.primaryCta.href} size="md">
                  {hero.primaryCta.label}
                </ActionPill>
              </div>
              <div data-hero-cta>
                <ActionPill href={hero.secondaryCta.href} variant="secondary">
                  {hero.secondaryCta.label}
                </ActionPill>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
