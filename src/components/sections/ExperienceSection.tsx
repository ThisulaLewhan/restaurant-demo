"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { restaurantConfig } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";

gsap.registerPlugin(ScrollTrigger);

/**
 * Dining Experience — sticky left editorial navigation paired with
 * atmospheric space cards and smooth ScrollTrigger reveals.
 */
export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const { experience } = restaurantConfig;

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap.from(
        section.querySelectorAll(
          "[data-reveal='eyebrow'], [data-reveal='heading'], [data-reveal='copy']"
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

      const cards = gsap.utils.toArray<HTMLElement>("[data-exp-card]", section);
      cards.forEach((card, index) => {
        gsap.from(card, {
          y: 24,
          opacity: 0,
          duration: 0.65,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: card,
            start: "top 88%",
            once: true,
          },
        });

        ScrollTrigger.create({
          trigger: card,
          start: "top center",
          end: "bottom center",
          onEnter: () => setActiveIndex(index),
          onEnterBack: () => setActiveIndex(index),
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="experience"
      ref={sectionRef}
      className="relative bg-[#191717] py-20 sm:py-28"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12 lg:gap-14 lg:px-10">
        {/* Sticky Left Column */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              eyebrow={experience.eyebrow}
              title={experience.headline}
              subtitle={experience.subheadline}
            />

            {/* Interactive Space Index */}
            <div className="mt-9 hidden space-y-2.5 border-t border-white/10 pt-7 lg:block">
              {experience.items.map((item, idx) => {
                const isActive = activeIndex === idx;
                return (
                  <a
                    key={item.id}
                    href={`#exp-${item.id}`}
                    onClick={() => setActiveIndex(idx)}
                    className={`block rounded-xl border-l-2 px-4 py-3.5 transition-all duration-200 ${
                      isActive
                        ? "border-l-[#E04448] bg-[#202020] text-[#F5F0EC]"
                        : "border-l-transparent bg-transparent text-[#A9A19C] hover:bg-[#202020]/50 hover:text-[#F5F0EC]"
                    }`}
                  >
                    <span className="block text-[10px] font-medium uppercase tracking-[0.22em] text-[#E04448]">
                      {item.eyebrow}
                    </span>
                    <span className="mt-0.5 block font-serif text-xl">{item.title}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Editorial Stack */}
        <div className="space-y-8 lg:col-span-7">
          {experience.items.map((item) => (
            <article
              key={item.id}
              id={`exp-${item.id}`}
              data-exp-card
              className="group overflow-hidden rounded-2xl border border-white/10 bg-[#202020] transition-colors duration-300 hover:border-[#B32632]/45"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#101010]">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 55vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>

              <div className="p-7 sm:p-9">
                <span className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#E04448]">
                  {item.eyebrow}
                </span>
                <h3 className="mt-2 font-serif text-3xl font-medium text-[#F5F0EC]">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A9A19C] sm:text-base">
                  {item.description}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {item.highlights.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/10 bg-[#191717] px-3.5 py-1.5 text-xs text-[#F5F0EC]/85"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
