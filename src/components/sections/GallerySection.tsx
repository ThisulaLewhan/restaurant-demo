"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { restaurantConfig, type GalleryItem } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";

gsap.registerPlugin(ScrollTrigger);

const CATEGORIES = ["All", "Atmosphere", "Cuisine", "Gatherings"] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

const spanClasses: Record<GalleryItem["span"], string> = {
  featured: "md:col-span-7 md:row-span-2 aspect-[4/3] md:aspect-auto md:min-h-[440px]",
  tall: "md:col-span-5 md:row-span-2 aspect-[4/3] md:aspect-auto md:min-h-[440px]",
  wide: "md:col-span-6 aspect-[16/10]",
  standard: "md:col-span-4 aspect-[4/3]",
};

/**
 * Asymmetric editorial photography portfolio with category filtering
 * and keyboard-accessible lightbox inspection.
 */
export function GallerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [filter, setFilter] = useState<CategoryFilter>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const { gallery } = restaurantConfig;

  const visibleItems = useMemo(() => {
    if (filter === "All") return gallery.items;
    return gallery.items.filter((item) => item.category === filter);
  }, [filter, gallery.items]);

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % visibleItems.length
    );
  }, [visibleItems.length]);

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null
        ? null
        : (prev - 1 + visibleItems.length) % visibleItems.length
    );
  }, [visibleItems.length]);

  useEffect(() => {
    // Refresh ScrollTrigger positions below gallery whenever filter changes height
    const timer = window.setTimeout(() => ScrollTrigger.refresh(), 60);
    return () => window.clearTimeout(timer);
  }, [filter]);

  useEffect(() => {
    if (lightboxIndex === null) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, handleNext, handlePrev]);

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

      gsap.from("[data-gallery-card]", {
        y: 22,
        opacity: 0,
        duration: 0.6,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-gallery-grid]",
          start: "top 88%",
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  const activePhoto =
    lightboxIndex !== null ? visibleItems[lightboxIndex] ?? null : null;

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="relative bg-[#191717] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        {/* Header + Filter Bar */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeading
            eyebrow={gallery.eyebrow}
            title={gallery.headline}
            subtitle={gallery.subheadline}
          />

          <div
            role="tablist"
            aria-label="Filter gallery photography"
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((category) => {
              const selected = filter === category;
              return (
                <button
                  key={category}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => {
                    setFilter(category);
                    setLightboxIndex(null);
                  }}
                  className={`rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-[0.18em] transition-colors duration-200 cursor-pointer ${
                    selected
                      ? "border-[#B32632] bg-[#B32632] text-[#F5F0EC]"
                      : "border-white/10 bg-[#202020] text-[#A9A19C] hover:border-white/25 hover:text-[#F5F0EC]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Portfolio Grid */}
        <div
          data-gallery-grid
          className="mt-12 grid grid-cols-1 gap-5 md:grid-cols-12"
        >
          {visibleItems.map((item, idx) => {
            const layoutSpan =
              filter === "All"
                ? spanClasses[item.span]
                : "md:col-span-4 aspect-[4/3]";

            return (
              <button
                key={item.id}
                type="button"
                data-gallery-card
                onClick={() => setLightboxIndex(idx)}
                className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-[#202020] text-left focus-visible:outline-none cursor-pointer transition-colors duration-300 hover:border-[#B32632]/45 ${layoutSpan}`}
              >
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 45vw"
                  className="object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#101010]/90 via-[#101010]/20 to-transparent opacity-80 transition-opacity duration-300 group-hover:opacity-95"
                />

                <span
                  aria-hidden="true"
                  className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#101010]/70 text-[#F5F0EC] opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100"
                >
                  <Expand className="h-4 w-4" />
                </span>

                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#E04448]">
                    {item.category}
                  </span>
                  <h3 className="mt-1 font-serif text-xl font-medium text-[#F5F0EC] sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-1 max-w-md text-xs text-[#A9A19C] sm:text-sm">
                    {item.caption}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/92 p-4 backdrop-blur-md sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative flex w-full max-w-5xl flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.22em] text-[#A9A19C]">
              <span>
                {activePhoto.category} — {lightboxIndex + 1} / {visibleItems.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#191717] text-[#F5F0EC] transition-colors hover:border-[#E04448] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10 bg-[#101010]">
              <Image
                src={activePhoto.image}
                alt={activePhoto.alt}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <h4 className="font-serif text-2xl text-[#F5F0EC]">
                  {activePhoto.title}
                </h4>
                <p className="text-sm text-[#A9A19C]">{activePhoto.caption}</p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous image"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#191717] text-[#F5F0EC] transition-colors hover:border-[#E04448] cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next image"
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#191717] text-[#F5F0EC] transition-colors hover:border-[#E04448] cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
