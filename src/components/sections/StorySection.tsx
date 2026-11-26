"use client";

import Image from "next/image";
import { useRef } from "react";
import { Check } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { restaurantConfig } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";

gsap.registerPlugin(ScrollTrigger);

/**
 * Our Story — clean editorial split with grounded three-photo venue mosaic
 * and coordinated ScrollTrigger reveal.
 */
export function StorySection() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap.from(
        section.querySelectorAll(
          "[data-reveal='eyebrow'], [data-reveal='heading'], [data-reveal='copy'], [data-story-pillar]"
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

      gsap.from("[data-story-photo]", {
        y: 24,
        opacity: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-story-mosaic]",
          start: "top 86%",
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  const { story } = restaurantConfig;

  return (
    <section
      id="story"
      ref={sectionRef}
      className="relative bg-[#191717] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left — narrative text */}
          <div className="lg:col-span-5">
            <SectionHeading eyebrow={story.eyebrow} title={story.headline} />

            <div className="mt-7 space-y-4 text-base leading-relaxed text-[#A9A19C]">
              {story.paragraphs.map((paragraph) => (
                <p key={paragraph} data-reveal="copy">
                  {paragraph}
                </p>
              ))}
            </div>

            <ul className="mt-8 grid grid-cols-1 gap-3 border-t border-white/10 pt-7 sm:grid-cols-2">
              {story.pillars.map((pillar) => (
                <li
                  key={pillar}
                  data-story-pillar
                  className="flex items-center gap-3 text-sm text-[#F5F0EC]"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#B32632]/50 bg-[#B32632]/15 text-[#E04448]">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{pillar}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right — clean grounded venue mosaic */}
          <div
            data-story-mosaic
            className="grid grid-cols-2 gap-4 sm:gap-5 lg:col-span-7"
          >
            <div
              data-story-photo
              className="col-span-2 relative aspect-[16/10] overflow-hidden rounded-2xl border border-white/10 bg-[#202020]"
            >
              <Image
                src={story.primaryImage}
                alt={story.primaryImageAlt}
                fill
                sizes="(max-width: 1024px) 100vw, 55vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101010]/70 via-transparent to-transparent"
              />
              <div className="absolute bottom-4 left-5">
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#E04448]">
                  Evening Seating
                </p>
                <p className="font-serif text-lg text-[#F5F0EC]">
                  The Open-Air Terrace
                </p>
              </div>
            </div>

            <div
              data-story-photo
              className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-[#202020]"
            >
              <Image
                src={story.secondaryImage}
                alt={story.secondaryImageAlt}
                fill
                sizes="(max-width: 1024px) 50vw, 28vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101010]/70 via-transparent to-transparent"
              />
              <p className="absolute bottom-3 left-4 font-serif text-base text-[#F5F0EC]">
                The Stone Counter
              </p>
            </div>

            <div
              data-story-photo
              className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-white/10 bg-[#202020]"
            >
              <Image
                src={story.tertiaryImage}
                alt={story.tertiaryImageAlt}
                fill
                sizes="(max-width: 1024px) 50vw, 28vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101010]/70 via-transparent to-transparent"
              />
              <p className="absolute bottom-3 left-4 font-serif text-base text-[#F5F0EC]">
                Candlelit Service
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
