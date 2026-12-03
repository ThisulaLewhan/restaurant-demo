"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { restaurantConfig } from "@/data/restaurant";
import { ActionPill } from "@/components/ui/ActionPill";
import { useScrollReveal } from "@/components/animations/useScrollReveal";

/**
 * Celebrations: a framed photograph that opens out to full bleed on scroll,
 * then an offset pair of candid frames beside the invitation copy.
 */
export function CelebrationsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { celebrations } = restaurantConfig;

  useScrollReveal(sectionRef, (section) => {
    const frame = section.querySelector<HTMLElement>("[data-celeb-frame]");
    const img = section.querySelector<HTMLElement>("[data-celeb-img]");
    if (!frame || !img) return;

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: frame,
        start: "top 90%",
        end: "top 5%",
        scrub: true,
      },
    });
    tl.fromTo(
      frame,
      { clipPath: "inset(10% 12% 10% 12% round 2rem)" },
      { clipPath: "inset(0% 0% 0% 0% round 0rem)", ease: "none" }
    ).fromTo(img, { scale: 1.25 }, { scale: 1, ease: "none" }, 0);
  });

  return (
    <section
      id="celebrations"
      ref={sectionRef}
      className="relative bg-[#101010] pt-24 pb-28 sm:pt-32 sm:pb-36 lg:pb-44"
    >
      {/* Full-bleed opening frame */}
      <div
        data-celeb-frame
        className="relative h-[78vh] min-h-[520px] w-full overflow-hidden sm:h-[92vh]"
      >
        <div data-celeb-img className="absolute inset-0 will-change-transform">
          <Image
            src={celebrations.primaryImage}
            alt={celebrations.primaryImageAlt}
            fill
            sizes="100vw"
            className="object-cover"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-black/55"
        />
        <div className="container-x absolute inset-0 flex flex-col items-center justify-center text-center">
          <h2
            data-anim="lines"
            className="max-w-5xl font-serif text-[clamp(2.6rem,7vw,6.5rem)] font-medium leading-[0.98] tracking-[-0.03em] text-[#F5F0EC] text-balance"
          >
            Celebrate at <em className="text-[#E04448]">The Terrace.</em>
          </h2>
        </div>
      </div>

      {/* Invitation */}
      <div className="container-x mt-20 sm:mt-28 lg:mt-36">
        <div className="grid grid-cols-12 items-center gap-y-14 lg:gap-x-12">
          <div className="col-span-12 grid grid-cols-12 gap-4 sm:gap-6 lg:col-span-7">
            <figure data-parallax="-6" className="col-span-7">
              <div
                data-anim="clip"
                className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-[#191717]"
              >
                <div data-anim-inner className="absolute inset-0">
                  <Image
                    src={celebrations.secondaryImage}
                    alt={celebrations.secondaryImageAlt}
                    fill
                    sizes="(max-width: 1024px) 58vw, 34vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </figure>
            <figure data-parallax="10" className="col-span-5 mt-24 sm:mt-36">
              <div
                data-anim="clip"
                className="relative aspect-[2/3] overflow-hidden rounded-[1.5rem] bg-[#191717]"
              >
                <div data-anim-inner className="absolute inset-0">
                  <Image
                    src="/images/group-dining.jpg"
                    alt="Long celebration table set with candles, calla lilies, and glassware"
                    fill
                    sizes="(max-width: 1024px) 42vw, 24vw"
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
