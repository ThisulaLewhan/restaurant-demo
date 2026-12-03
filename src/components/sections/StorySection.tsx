"use client";

import Image from "next/image";
import { useRef } from "react";
import { restaurantConfig } from "@/data/restaurant";
import { useScrollReveal } from "@/components/animations/useScrollReveal";

/**
 * Our Story: a scroll-read manifesto followed by a layered venue composition
 * whose frames drift at different speeds.
 */
export function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);
  useScrollReveal(sectionRef);

  const { story } = restaurantConfig;

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#101010] pt-24 pb-28 sm:pt-32 sm:pb-36 lg:pt-40 lg:pb-44"
    >
      <div className="container-x relative">
        {/* Manifesto */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-10">
            <p
              data-anim="words"
              className="font-serif text-[clamp(1.9rem,4.1vw,3.9rem)] font-medium leading-[1.12] tracking-[-0.015em] text-[#F5F0EC]"
            >
              {story.headline}{" "}
              <span className="text-[#A9A19C]">
                A terrace of warm light, a calm stone-lit dining room, and plates made
                for evenings that run a little longer than planned.
              </span>
            </p>
          </div>
        </div>

        {/* Venue composition */}
        <div className="mt-20 grid grid-cols-12 gap-4 sm:mt-28 sm:gap-6 lg:mt-36">
          <figure className="col-span-12 lg:col-span-7">
            <div
              data-anim="clip"
              className="relative aspect-[4/3] overflow-hidden rounded-[1.75rem] bg-[#191717] sm:aspect-[16/11] lg:aspect-auto lg:h-full lg:min-h-[560px]"
            >
              <div data-anim-inner className="absolute inset-0">
                <div data-parallax="6" className="absolute -inset-y-[8%] inset-x-0">
                  <Image
                    src={story.primaryImage}
                    alt={story.primaryImageAlt}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                </div>
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
              />
              <figcaption className="absolute bottom-5 left-6 right-6 flex items-end justify-between gap-4 sm:bottom-7 sm:left-8 sm:right-8">
                <span className="font-serif text-2xl text-[#F5F0EC] sm:text-3xl">
                  The Open-Air Terrace
                </span>
              </figcaption>
            </div>
          </figure>

          <div className="col-span-12 flex flex-col justify-between gap-10 lg:col-span-5 lg:pl-8">
            <div className="space-y-5 text-base leading-relaxed text-[#A9A19C] sm:text-lg lg:pt-6">
              {story.paragraphs.map((paragraph) => (
                <p key={paragraph} data-anim="fade">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 sm:gap-6">
              <figure data-parallax="-8" className="relative">
                <div
                  data-anim="clip"
                  className="relative aspect-[3/4] overflow-hidden rounded-[1.25rem] bg-[#191717]"
                >
                  <div data-anim-inner className="absolute inset-0">
                    <Image
                      src={story.secondaryImage}
                      alt={story.secondaryImageAlt}
                      fill
                      sizes="(max-width: 1024px) 50vw, 20vw"
                      className="object-cover"
                    />
                  </div>
                </div>
                <figcaption className="mt-3 text-[0.65rem] uppercase tracking-[0.26em] text-[#A9A19C]">
                  The Stone Counter
                </figcaption>
              </figure>
              <figure data-parallax="4" className="relative mt-12 sm:mt-20">
                <div
                  data-anim="clip"
                  className="relative aspect-[3/4] overflow-hidden rounded-[1.25rem] bg-[#191717]"
                >
                  <div data-anim-inner className="absolute inset-0">
                    <Image
                      src={story.tertiaryImage}
                      alt={story.tertiaryImageAlt}
                      fill
                      sizes="(max-width: 1024px) 50vw, 20vw"
                      className="object-cover"
                    />
                  </div>
                </div>
                <figcaption className="mt-3 text-[0.65rem] uppercase tracking-[0.26em] text-[#A9A19C]">
                  Candlelit Service
                </figcaption>
              </figure>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
