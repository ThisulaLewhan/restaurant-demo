"use client";

import Image from "next/image";
import { useRef } from "react";
import { restaurantConfig } from "@/data/restaurant";
import { ActionPill } from "@/components/ui/ActionPill";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useScrollReveal } from "@/components/animations/useScrollReveal";

/**
 * Celebrations: the shared section heading (unmasks line by line), then
 * an offset pair of candid frames beside the invitation copy.
 */
export function CelebrationsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { celebrations } = restaurantConfig;

  useScrollReveal(sectionRef, undefined, { replay: true });

  return (
    <section
      id="celebrations"
      ref={sectionRef}
      className="relative bg-[#101010] pt-24 pb-28 sm:pt-32 sm:pb-36 lg:pb-44"
    >
      {/* Section title; the rolling wine bottle starts from here (data-celeb-frame). */}
      <div data-celeb-frame className="container-x">
        <SectionHeading
          title={
            <>
              Celebrate at The <em className="text-[#E04448]">Terrace</em>
            </>
          }
        />
      </div>

      {/* Invitation */}
      <div className="container-x mt-12 sm:mt-16 lg:mt-20">
        <div className="grid grid-cols-12 items-center gap-y-14 lg:gap-x-12">
          <div className="col-span-12 grid grid-cols-12 gap-4 sm:gap-6 lg:col-span-7">
            <figure className="col-span-7">
              <div
                data-anim="fade"
                className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-[#191717]"
              >
                <div className="absolute inset-0">
                  <Image
                    src={celebrations.secondaryImage}
                    alt={celebrations.secondaryImageAlt}
                    fill
                    sizes="(max-width: 1023px) 58vw, 34vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </figure>
            <figure className="col-span-5 mt-24 sm:mt-36">
              <div
                data-anim="fade"
                className="relative aspect-[2/3] overflow-hidden rounded-[1.5rem] bg-[#191717]"
              >
                <div className="absolute inset-0">
                  <Image
                    src="/images/group-dining.jpg"
                    alt="Long celebration table set with candles, calla lilies, and glassware"
                    fill
                    sizes="(max-width: 1023px) 42vw, 24vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </figure>
          </div>

          <div className="col-span-12 lg:col-span-5">
            <h3
              data-anim="lines"
              className="font-serif text-[clamp(2rem,3.6vw,3.25rem)] font-medium leading-[1.04] tracking-[-0.02em] text-[#F5F0EC]"
            >
              Birthdays, reunions, and the long table in between.
            </h3>
            <p data-anim="fade" className="mt-6 max-w-md text-base leading-relaxed text-[#A9A19C] sm:text-lg">
              {celebrations.description}
            </p>
            <div data-anim="fade" className="mt-9 flex flex-wrap items-center gap-6">
              <ActionPill href={celebrations.ctaHref}>{celebrations.ctaLabel}</ActionPill>
              <a
                href="#gallery"
                className="text-xs font-medium uppercase tracking-[0.22em] text-[#A9A19C] transition-colors hover:text-[#F5F0EC]"
              >
                View Gallery
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
