"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, X } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { restaurantConfig } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ActionPill } from "@/components/ui/ActionPill";

gsap.registerPlugin(ScrollTrigger);

/**
 * Menu Showcase — editorial food cards, featured grill course,
 * and an interactive seasonal dinner menu modal.
 */
export function MenuShowcaseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const { menuShowcase } = restaurantConfig;
  const featuredCards = menuShowcase.featuredItems.filter((item) => item.id !== "grill");
  const grillFeature = menuShowcase.featuredItems.find((item) => item.id === "grill");

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    if (modalOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [modalOpen]);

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
            start: "top 88%",
            once: true,
          },
        }
      );

      gsap.from("[data-menu-card]", {
        y: 24,
        opacity: 0,
        duration: 0.65,
        stagger: 0.1,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-menu-grid]",
          start: "top 88%",
          once: true,
        },
      });

      gsap.from("[data-menu-feature]", {
        y: 24,
        opacity: 0,
        duration: 0.7,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-menu-feature]",
          start: "top 88%",
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="menu"
      ref={sectionRef}
      className="relative bg-[#101010] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Section header row */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow={menuShowcase.eyebrow}
            title={menuShowcase.headline}
            subtitle={menuShowcase.subheadline}
          />

          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[#A9A19C]">
            {menuShowcase.seasonBadge}
          </p>
        </div>

        {/* Food cards */}
        <div
          data-menu-grid
          className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:mt-14"
        >
          {featuredCards.map((item) => (
            <article
              key={item.id}
              data-menu-card
              className="group relative aspect-[4/5] overflow-hidden rounded-2xl border border-white/10 bg-[#191717] cursor-pointer transition-colors duration-300 hover:border-[#B32632]/50"
              onClick={() => setModalOpen(true)}
            >
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />

              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#101010]/95 via-[#101010]/35 to-transparent"
              />

              <div className="absolute inset-x-5 top-5 flex items-center justify-between">
                <span className="rounded-full border border-white/15 bg-[#101010]/75 px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-[#E04448] backdrop-blur-md">
                  {item.category}
                </span>
                <span className="rounded-full border border-white/15 bg-[#101010]/75 px-3 py-1 font-serif text-sm text-[#F5F0EC] backdrop-blur-md">
                  {item.price}
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 p-6">
                <h3 className="font-serif text-2xl font-medium leading-tight text-[#F5F0EC] sm:text-3xl">
                  {item.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A9A19C] line-clamp-2">
                  {item.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4 text-xs text-[#A9A19C]">
                  <span>{item.note}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1.5 font-medium text-[#F5F0EC] transition-colors hover:text-[#E04448]"
                  >
                    <span>Full Menu</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Featured course banner */}
        {grillFeature && (
          <div
            data-menu-feature
            className="mt-8 group overflow-hidden rounded-2xl border border-white/10 bg-[#191717]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="relative aspect-[16/10] lg:col-span-6 lg:aspect-auto lg:min-h-[420px]">
                <Image
                  src={grillFeature.image}
                  alt={grillFeature.name}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
                />
              </div>

              <div className="flex flex-col justify-center p-7 sm:p-10 lg:col-span-6 lg:p-12">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#E04448]">
                    {grillFeature.category} — Featured Course
                  </span>
                  <span className="font-serif text-xl text-[#F5F0EC]">
                    {grillFeature.price}
                  </span>
                </div>

                <h3 className="mt-2 font-serif text-3xl font-medium text-[#F5F0EC] sm:text-4xl">
                  {grillFeature.name}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#A9A19C] sm:text-base">
                  {grillFeature.description}
                </p>

                <div className="mt-7 grid grid-cols-1 gap-3.5 border-t border-white/10 pt-6 sm:grid-cols-2">
                  {menuShowcase.categories.map((cat) => (
                    <div key={cat.name}>
                      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#F5F0EC]">
                        {cat.name}
                      </p>
                      <p className="mt-1 text-xs leading-relaxed text-[#A9A19C]">
                        {cat.summary}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-4">
                  <ActionPill onClick={() => setModalOpen(true)}>
                    {menuShowcase.ctaLabel}
                  </ActionPill>
                  <a
                    href="#visit"
                    className="text-xs font-medium uppercase tracking-[0.2em] text-[#A9A19C] transition-colors hover:text-[#F5F0EC]"
                  >
                    Plan Your Visit →
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Full Evening Menu Modal */}
      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="menu-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-white/15 bg-[#191717] p-7 shadow-2xl sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              aria-label="Close evening menu"
              className="sticky float-right top-0 flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-[#202020] text-[#A9A19C] transition-colors hover:border-[#E04448] hover:text-[#F5F0EC] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <span className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#E04448]">
              {restaurantConfig.brand.name} · Evening Service
            </span>
            <h3
              id="menu-modal-title"
              className="mt-2 font-serif text-3xl font-medium text-[#F5F0EC] sm:text-4xl"
            >
              Seasonal Dinner Menu
            </h3>
            <p className="mt-2 text-sm text-[#A9A19C]">
              Served Tuesday through Sunday from 5:00 PM. Ask your server about wine pairings and dietary accommodations.
            </p>

            <div className="mt-8 space-y-8 border-y border-white/10 py-7">
              {menuShowcase.fullMenu.map((section) => (
                <div key={section.name}>
                  <h4 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E04448]">
                    {section.name}
                  </h4>
                  <div className="mt-4 divide-y divide-white/[0.06]">
                    {section.items.map((dish) => (
                      <div
                        key={dish.name}
                        className="flex items-baseline justify-between gap-4 py-3 first:pt-0 last:pb-0"
                      >
                        <div>
                          <p className="font-serif text-xl text-[#F5F0EC]">
                            {dish.name}
                          </p>
                          <p className="mt-0.5 text-xs text-[#A9A19C]">
                            {dish.description}
                          </p>
                        </div>
                        <span className="shrink-0 font-serif text-lg text-[#F5F0EC]">
                          {dish.price}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
              <ActionPill
                href="#visit"
                onClick={() => setModalOpen(false)}
                size="sm"
              >
                Hours &amp; Location
              </ActionPill>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-xs uppercase tracking-[0.2em] text-[#A9A19C] hover:text-[#F5F0EC] cursor-pointer"
              >
                Close Menu
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
