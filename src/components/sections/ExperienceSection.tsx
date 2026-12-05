"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { restaurantConfig } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { fadeInOnce, useScrollReveal } from "@/components/animations/useScrollReveal";


const pad = (n: number) => String(n).padStart(2, "0");

/**
 * Dining Experience: full-height panels that stack over one another. Each
 * panel opens out from an inset frame as it rises, and its index, title and
 * copy fade in once. As the next space slides in,
 * the previous one recedes.
 */
export function ExperienceSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { experience } = restaurantConfig;

  useScrollReveal(
    sectionRef,
    (section) => {
      const panels = gsap.utils.toArray<HTMLElement>("[data-exp-panel]", section);

      panels.forEach((panel, i) => {
        const card = panel.querySelector<HTMLElement>("[data-exp-card]");
        const img = panel.querySelector<HTMLElement>("[data-exp-img]");
        const index = panel.querySelector<HTMLElement>("[data-exp-index]");
        const title = panel.querySelector<HTMLElement>("[data-exp-title]");
        const copy = panel.querySelectorAll<HTMLElement>("[data-exp-copy]");
        const rising = { trigger: panel, start: "top bottom", end: "top top", scrub: true };

        // The card opens out from an inset, rounded frame while the photo settles from a zoom.
        if (card) {
          gsap.fromTo(
            card,
            { clipPath: "inset(9% 7% 0% 7% round 2.25rem)" },
            { clipPath: "inset(0% 0% 0% 0% round 2.25rem)", ease: "none", scrollTrigger: rising }
          );
        }
        if (img) {
          gsap.fromTo(img, { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: rising });
        }
        // Index, title and copy: one plain fade-in, played once, never on scroll back.
        [index, title, ...copy].forEach((el) => el && fadeInOnce(el));

        const next = panels[i + 1];
        if (card && next) {
          const recede = gsap.timeline({
            scrollTrigger: { trigger: next, start: "top bottom", end: "top top", scrub: true },
          });
          recede.fromTo(card, { scale: 1 }, { scale: 0.92, ease: "none" });
        }
      });

    },
    { replay: true }
  );

  return (
    <section id="experience" ref={sectionRef} className="relative bg-[#191717] pt-28 sm:pt-36 lg:pt-44">
      <div className="container-x">
        <SectionHeading
          title={
            <>
              Where You’ll <em className="text-[#E04448]">Dine</em>
            </>
          }
        />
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

              <span
                data-exp-index
                aria-hidden="true"
                className="pointer-events-none absolute right-5 top-4 select-none font-serif text-[clamp(6rem,18vw,15rem)] font-medium leading-none text-[#F5F0EC]/10 [-webkit-text-stroke:1.5px_rgba(245,240,236,0.75)] drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)] sm:right-10 sm:top-8 lg:right-16 lg:top-12"
              >
                {pad(i + 1)}
              </span>

              <div className="absolute inset-0 flex flex-col justify-end p-6 sm:p-10 lg:p-16">
                <div className="max-w-xl">
                  <h3
                    data-exp-title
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
                </div>
              </div>
            </article>
          </div>
        ))}
      </div>
    </section>
  );
}
