"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { restaurantConfig } from "@/data/restaurant";
import { ActionPill } from "@/components/ui/ActionPill";

gsap.registerPlugin(ScrollTrigger);

/**
 * Art-directed editorial hero where studio food photography bleeds seamlessly
 * from the right edge into the dark #101010 canvas without cards or borders.
 */
export function HeroSection() {
  const containerRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const container = containerRef.current;
      if (!container) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

      tl.from("[data-hero-label]", {
        y: 14,
        opacity: 0,
        duration: 0.55,
        clearProps: "transform,opacity",
      })
        .from(
          "[data-hero-line]",
          {
            y: 26,
            opacity: 0,
            duration: 0.7,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          "-=0.35"
        )
        .from(
          "[data-hero-desc]",
          {
            y: 16,
            opacity: 0,
            duration: 0.6,
            clearProps: "transform,opacity",
          },
          "-=0.4"
        )
        .from(
          "[data-hero-cta]",
          {
            y: 14,
            opacity: 0,
            duration: 0.55,
            stagger: 0.08,
            clearProps: "transform,opacity",
          },
          "-=0.4"
        )
        .from(
          "[data-hero-image-reveal]",
          {
            scale: 1.06,
            opacity: 0,
            duration: 1.1,
            ease: "power2.out",
            clearProps: "transform,opacity",
          },
          0.1
        )
        .from(
          "[data-hero-stats]",
          {
            y: 14,
            opacity: 0,
            duration: 0.5,
            stagger: 0.07,
            clearProps: "transform,opacity",
          },
          "-=0.5"
        );

      // Restrained scroll parallax on outer wrapper (desktop only, no tween conflict)
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        gsap.to("[data-hero-parallax]", {
          yPercent: 9,
          ease: "none",
          scrollTrigger: {
            trigger: container,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      });
    },
    { scope: containerRef }
  );

  const { hero, brand } = restaurantConfig;

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative overflow-hidden bg-[#101010] pt-20 pb-16 sm:pt-24 sm:pb-20 lg:flex lg:min-h-[84vh] lg:max-h-[900px] lg:items-center lg:pt-28 lg:pb-20"
    >
      {/* Desktop Seamless Right-Bleeding Food Photography */}
      <div
        data-hero-parallax
        className="pointer-events-none hidden lg:block lg:absolute lg:inset-y-0 lg:right-0 lg:w-[58%] xl:w-[56%]"
      >
        <div
          data-hero-image-reveal
          className="relative h-full w-full"
        >
          <Image
            src={hero.heroImage}
            alt={hero.heroImageAlt}
            fill
            priority
            sizes="(min-width: 1024px) 58vw, 100vw"
            className="object-cover object-[58%_50%]"
          />

          {/* Edge-only gradient feathering into #101010 so the food itself stays crisp and un-tinted */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 left-0 w-2/5 bg-gradient-to-r from-[#101010] via-[#101010]/70 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#101010] via-[#101010]/50 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#101010] via-[#101010]/60 to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-20 bg-gradient-to-l from-[#101010]/70 to-transparent"
          />
        </div>
      </div>

      {/* Mobile / Tablet Seamless Edge-to-Edge Food Visual */}
      <div className="relative mb-4 h-[340px] w-full sm:h-[420px] lg:hidden">
        <div data-hero-image-reveal className="relative h-full w-full">
          <Image
            src={hero.heroImage}
            alt={hero.heroImageAlt}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#101010] to-transparent"
          />
          <div
            aria-hidden="true"
            className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#101010] via-[#101010]/75 to-transparent"
          />
        </div>
      </div>

      {/* Editorial Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="max-w-xl lg:max-w-[540px] xl:max-w-[580px]">
          <p
            data-hero-label
            className="mb-4 text-xs font-medium uppercase tracking-[0.26em] text-[#E04448]"
          >
            {brand.locationLabel}
          </p>

          <h1 className="font-serif text-[clamp(2.75rem,5.4vw,4.75rem)] font-medium leading-[1.01] tracking-[-0.02em] text-[#F5F0EC]">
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
            className="mt-5 max-w-md text-base leading-relaxed text-[#A9A19C] sm:text-lg"
          >
            {hero.description}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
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

          <div className="mt-10 grid w-full grid-cols-1 gap-4 border-t border-white/10 pt-6 sm:grid-cols-3">
            {hero.highlights.map((item) => (
              <div key={item.title} data-hero-stats>
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F0EC]">
                  {item.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#A9A19C]">
                  {item.subtitle}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
