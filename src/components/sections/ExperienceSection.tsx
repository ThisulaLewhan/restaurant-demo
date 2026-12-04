"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { restaurantConfig } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PLAY_ONCE, useScrollReveal } from "@/components/animations/useScrollReveal";

/**
 * Dining Experience: full-height panels that stack over one another. As the
 * next space slides in, the previous one recedes and dims.
 */
export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { experience } = restaurantConfig;

  useScrollReveal(sectionRef, (section) => {
    const panels = gsap.utils.toArray<HTMLElement>("[data-exp-panel]", section);

    panels.forEach((panel, i) => {
      const card = panel.querySelector<HTMLElement>("[data-exp-card]");
      const img = panel.querySelector<HTMLElement>("[data-exp-img]");
      const copy = panel.querySelectorAll<HTMLElement>("[data-exp-copy]");

      if (img) {
        gsap.fromTo(
          img,
          { scale: 1.25 },
          {
            scale: 1,
            ease: "none",
            scrollTrigger: { trigger: panel, start: "top bottom", end: "top top", scrub: true },
          }
        );
      }

      gsap.from(copy, {
        y: 40,
        autoAlpha: 0,
        duration: 1.1,
        stagger: 0.08,
        ease: "expo.out",
        scrollTrigger: { trigger: panel, start: "top 55%", toggleActions: PLAY_ONCE },
      });

      const next = panels[i + 1];
      if (card && next) {
        const shade = card.querySelector("[data-exp-shade]");
        const tl = gsap.timeline({
          scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
        });
        tl.fromTo(card, { scale: 1 }, { scale: 0.92, ease: "none" }).fromTo(
          shade,
          { opacity: 0 },
          { opacity: 0.7, ease: "none" },
          0
        );
      }
    });
  });

  return (
    <section id="experience" ref={sectionRef} className="relative bg-[#191717] pt-28 sm:pt-36 lg:pt-44">
      <div className="container-x">
        <SectionHeading title={experience.headline} />
      </div>

      <div className="mt-16 pb-6 sm:mt-24 sm:pb-8">
        {experience.items.map((item, i) => (
          <div
            key={item.id}
            id={`exp-${item.id}`}
            data-exp-panel
            className="sticky top-0 flex h-dvh items-center px-3 pb-3 pt-[72px] sm:px-6 sm:pb-6 sm:pt-[84px]"
            style={{ zIndex: i + 1 }}
          >
            <article
              data-exp-card
              className="relative h-full w-full origin-top overflow-hidden rounded-[1.75rem] bg-[#101010] will-change-transform sm:rounded-[2.25rem]"
            >
              <div data-exp-img className="absolute inset-0">
                <Image
                  src={item.image}
                  alt={item.imageAlt}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/25 lg:bg-gradient-to-r lg:from-black/85 lg:via-black/35 lg:to-transparent"
              />

              <div
                data-exp-shade
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 bg-black opacity-0"
              />

              <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10 lg:p-16">
                <div className="max-w-xl">
                  <h3
                    data-exp-copy
                    className="font-serif text-[clamp(2.4rem,5.5vw,5rem)] font-medium leading-[0.98] tracking-[-0.025em] text-[#F5F0EC]"
                  >
                    {item.title}
                  </h3>
                  <p
                    data-exp-copy
                    className="mt-5 text-base leading-relaxed text-[#F5F0EC]/75 sm:text-lg"
                  >
                    {item.description}
                  </p>
                  <p data-exp-copy className="mt-6 text-sm text-[#F5F0EC]/60">
                    {item.highlights.join(" / ")}
                  </p>
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
