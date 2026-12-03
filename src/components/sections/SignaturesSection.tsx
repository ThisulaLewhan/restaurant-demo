"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { restaurantConfig } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { useScrollReveal } from "@/components/animations/useScrollReveal";

/**
 * Signature Plates: the three hero dishes revisited in detail. Each plate
 * spins into place over its exploded ingredient study, which drifts behind it.
 */
export function SignaturesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { signatures } = restaurantConfig;

  useScrollReveal(sectionRef, (section) => {
    gsap.utils.toArray<HTMLElement>("[data-sig-row]", section).forEach((row, i) => {
      const plate = row.querySelector("[data-sig-plate]");
      const glow = row.querySelector("[data-sig-glow]");
      const dir = i % 2 === 0 ? 1 : -1;

      gsap.fromTo(
        plate,
        { rotation: -70 * dir, scale: 0.72, xPercent: 18 * dir },
        {
          rotation: 0,
          scale: 1,
          xPercent: 0,
          ease: "power2.out",
          scrollTrigger: {
            trigger: row,
            start: "top 95%",
            end: "center 55%",
            scrub: 0.8,
          },
        }
      );

      gsap.fromTo(
        glow,
        { opacity: 0, scale: 0.6 },
        {
          opacity: 1,
          scale: 1,
          ease: "none",
          scrollTrigger: { trigger: row, start: "top 85%", end: "center center", scrub: true },
        }
      );
    });
  });

  return (
    <section
      id="signatures"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#0c0b0b] py-28 sm:py-36 lg:py-44"
    >
      <div className="container-x relative">
        <SectionHeading
          title={
            <>
              Signature <em className="text-[#E04448]">Plates</em>
            </>
          }
        />

        <div className="mt-16 space-y-24 sm:mt-24 sm:space-y-32 lg:space-y-20">
          {signatures.items.map((dish, i) => {
            const flip = i % 2 === 1;
            return (
              <article
                key={dish.id}
                data-sig-row
                className="grid grid-cols-1 items-center gap-6 lg:grid-cols-12 lg:gap-12"
              >
                {/* Visual */}
                <div
                  className={`relative mx-auto aspect-square w-full max-w-[640px] lg:col-span-7 lg:max-w-none ${
                    flip ? "lg:order-2" : ""
                  }`}
                >
                  <div
                    data-sig-glow
                    aria-hidden="true"
                    className="absolute inset-[12%] rounded-full bg-[radial-gradient(circle,rgba(224,68,72,0.22),transparent_68%)] blur-2xl"
                  />
                  <div
                    aria-hidden="true"
                    data-parallax="14"
                    className="absolute inset-y-[-4%] left-1/2 w-[62%] -translate-x-1/2 mix-blend-screen [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_55%,transparent_100%)]"
                  >
                    <Image
                      src={dish.ingredientsImage}
                      alt=""
                      fill
                      sizes="(max-width: 1024px) 60vw, 34vw"
                      className="object-contain opacity-80"
                    />
                  </div>
                  <div
                    data-sig-plate
                    className="absolute inset-x-[2%] top-1/2 aspect-video -translate-y-1/2 will-change-transform"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-[16%] bottom-[6%] h-[14%] rounded-full bg-black/90 blur-2xl"
                    />
                    <Image
                      src={dish.plateImage}
                      alt={dish.plateAlt}
                      fill
                      sizes="(max-width: 1024px) 96vw, 56vw"
                      className="object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.85)]"
                    />
                  </div>
                </div>

                {/* Copy */}
                <div className={`relative lg:col-span-5 ${flip ? "lg:order-1" : ""}`}>
                  <div className="relative w-fit max-w-full">
                    <span
                      aria-hidden="true"
                      data-anim="fade"
                      className="pointer-events-none absolute inset-0 flex select-none items-center justify-center font-serif text-[clamp(7rem,15vw,13rem)] leading-none text-[#F5F0EC]/[0.05] [-webkit-text-stroke:1px_rgba(245,240,236,0.16)]"
                    >
                      {dish.index}
                    </span>
                    <h3
                      data-anim="lines"
                      className="relative px-4 py-8 font-serif text-[clamp(2.2rem,4vw,3.6rem)] font-medium leading-[1.02] tracking-[-0.02em] text-[#F5F0EC]"
                    >
                      {dish.name}
                    </h3>
                  </div>
                  <p
                    data-anim="fade"
                    className="mt-5 max-w-md text-base leading-relaxed text-[#A9A19C] sm:text-lg"
                  >
                    {dish.description}
                  </p>
                  <p data-anim="fade" className="mt-6 max-w-md text-sm leading-relaxed text-[#F5F0EC]/70">
                    {dish.ingredients.join(", ")}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
