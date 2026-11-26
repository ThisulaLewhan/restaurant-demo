"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { restaurantConfig } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ActionPill } from "@/components/ui/ActionPill";

gsap.registerPlugin(ScrollTrigger);

/**
 * Celebrations & Group Dining section spotlighting shared tables and toasts.
 */
export function CelebrationsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap.from(
        section.querySelectorAll(
          "[data-reveal='eyebrow'], [data-reveal='heading'], [data-reveal='copy'], [data-celebration-cta]"
        ),
        {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.07,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            once: true,
          },
        }
      );

      gsap.from("[data-celebration-photo]", {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.12,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-celebration-grid]",
          start: "top 86%",
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  const { celebrations } = restaurantConfig;

  return (
    <section
      id="celebrations"
      ref={sectionRef}
      className="relative bg-[#101010] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Photography Duo */}
          <div
            data-celebration-grid
            className="grid grid-cols-12 items-end gap-4 sm:gap-6 lg:col-span-7"
          >
            <div
              data-celebration-photo
              className="col-span-7 overflow-hidden rounded-2xl border border-white/10 bg-[#191717]"
            >
              <div className="relative aspect-[4/5] w-full">
                <Image
                  src={celebrations.primaryImage}
                  alt={celebrations.primaryImageAlt}
                  fill
                  sizes="(max-width: 1024px) 58vw, 35vw"
                  className="object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>
            </div>

            <div
              data-celebration-photo
              className="col-span-5 mb-4 overflow-hidden rounded-2xl border border-white/10 bg-[#191717] sm:mb-8"
            >
              <div className="relative aspect-[3/4] w-full">
                <Image
                  src={celebrations.secondaryImage}
                  alt={celebrations.secondaryImageAlt}
                  fill
                  sizes="(max-width: 1024px) 42vw, 24vw"
                  className="object-cover object-center transition-transform duration-700 hover:scale-[1.03]"
                />
              </div>
            </div>
          </div>

          {/* Editorial Copy */}
          <div className="lg:col-span-5">
            <SectionHeading
              eyebrow={celebrations.eyebrow}
              title={celebrations.headline}
              subtitle={celebrations.description}
            />

            <div data-celebration-cta className="mt-8 flex flex-wrap items-center gap-5">
              <ActionPill href={celebrations.ctaHref}>
                {celebrations.ctaLabel}
              </ActionPill>
              <a
                href="#gallery"
                className="text-xs font-medium uppercase tracking-[0.2em] text-[#A9A19C] transition-colors hover:text-[#F5F0EC]"
              >
                View Gallery →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
