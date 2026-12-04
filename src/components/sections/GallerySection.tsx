"use client";

import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { restaurantConfig, type GalleryItem } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EASE_OUT, useScrollReveal } from "@/components/animations/useScrollReveal";

const CATEGORIES = ["All", "Atmosphere", "Cuisine", "Gatherings"] as const;
type CategoryFilter = (typeof CATEGORIES)[number];

const ASPECTS = ["aspect-[4/5]", "aspect-[1/1]", "aspect-[3/4]", "aspect-[4/3]"];
const COLUMN_DRIFT = [-6, 8, -3];

function GalleryCard({
  item,
  index,
  onOpen,
  sizes,
}: {
  item: GalleryItem;
  index: number;
  onOpen: (index: number) => void;
  sizes: string;
}) {
  return (
    <div data-gallery-card>
      <button
        type="button"
        data-tilt="7"
        onClick={() => onOpen(index)}
        aria-label={`Open photo: ${item.title}`}
        className="group relative block w-full cursor-pointer overflow-hidden rounded-[1.25rem] bg-[#202020] text-left will-change-transform"
      >
        <div className={`relative w-full ${ASPECTS[index % ASPECTS.length]}`}>
          <Image
            src={item.image}
            alt={item.alt}
            fill
            sizes={sizes}
            className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100"
        />
        <div className="absolute inset-x-0 bottom-0 translate-y-2 p-5 transition-transform duration-500 group-hover:translate-y-0 sm:p-6">
          <span className="text-[0.6rem] font-medium uppercase tracking-[0.26em] text-[#E04448]">
            {item.category}
          </span>
          <h3 className="mt-1 font-serif text-xl font-medium text-[#F5F0EC] sm:text-2xl">{item.title}</h3>
        </div>
        {/* Glare that follows the pointer while the card tilts. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-0 mix-blend-soft-light transition-opacity duration-500 group-hover:opacity-100"
          style={{
            background:
              "radial-gradient(circle at var(--tilt-x, 50%) var(--tilt-y, 50%), rgba(255,236,214,0.55), transparent 55%)",
          }}
        />
      </button>
    </div>
  );
}

/**
 * Gallery: filterable three-column wall whose columns drift at different
 * speeds. Cards fold up into place in batches as they enter and tilt toward
 * the pointer with a moving glare. Plus a keyboard-accessible lightbox.
 */
export function GallerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const firstRender = useRef(true);
  const [filter, setFilter] = useState<CategoryFilter>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const { gallery } = restaurantConfig;

  const visibleItems = useMemo(
    () => (filter === "All" ? gallery.items : gallery.items.filter((item) => item.category === filter)),
    [filter, gallery.items]
  );

  const columns = useMemo(() => {
    const cols: { item: GalleryItem; index: number }[][] = [[], [], []];
    visibleItems.forEach((item, index) => cols[index % 3].push({ item, index }));
    return cols;
  }, [visibleItems]);

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % visibleItems.length));
  }, [visibleItems.length]);

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + visibleItems.length) % visibleItems.length
    );
  }, [visibleItems.length]);

  useScrollReveal(sectionRef, (section) => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      gsap.utils.toArray<HTMLElement>("[data-gallery-col]", section).forEach((col, i) => {
        gsap.fromTo(
          col,
          { yPercent: -COLUMN_DRIFT[i] },
          {
            yPercent: COLUMN_DRIFT[i],
            ease: "none",
            scrollTrigger: {
              trigger: "[data-gallery-wall]",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
    });

    // Cards fold up from below in the groups that enter together, and fold away
    // again when scrolled back above, so the wall rebuilds on every pass.
    const cards = gsap.utils.toArray<HTMLElement>("[data-gallery-card]", section);
    const folded = { autoAlpha: 0, y: 110, rotationX: -32, transformPerspective: 1100, transformOrigin: "50% 0%" };
    gsap.set(cards, folded);
    const batch = ScrollTrigger.batch(cards, {
      start: "top 92%",
      onEnter: (els) =>
        gsap.to(els, {
          autoAlpha: 1,
          y: 0,
          rotationX: 0,
          duration: 1.3,
          stagger: 0.12,
          ease: EASE_OUT,
          overwrite: true,
        }),
      onLeaveBack: (els) => gsap.to(els, { ...folded, duration: 0.6, ease: "power2.in", overwrite: true }),
    });

    return () => {
      batch.forEach((trigger) => trigger.kill());
      mm.revert();
    };
  });

  // Re-animate cards and re-measure triggers when the filter changes the wall height.
  useGSAP(
    () => {
      if (firstRender.current) {
        firstRender.current = false;
        return;
      }
      ScrollTrigger.refresh();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        "[data-gallery-card]",
        { y: 30, autoAlpha: 0, rotationX: 0 },
        { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.05, ease: "expo.out", overwrite: true }
      );
    },
    { dependencies: [filter], scope: gridRef }
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIndex(null);
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [lightboxIndex, handleNext, handlePrev]);

  useGSAP(
    () => {
      if (lightboxIndex === null || !lightboxRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        lightboxRef.current.querySelector("[data-lightbox-media]"),
        { autoAlpha: 0, scale: 0.97 },
        { autoAlpha: 1, scale: 1, duration: 0.6, ease: "expo.out" }
      );
    },
    { dependencies: [lightboxIndex] }
  );

  const activePhoto = lightboxIndex !== null ? visibleItems[lightboxIndex] ?? null : null;

  return (
    <section id="gallery" ref={sectionRef} className="relative overflow-hidden bg-[#191717] py-28 sm:py-36 lg:py-44">
      <div className="container-x relative">
        <div className="flex flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <SectionHeading title={gallery.headline} />

          <div
            role="group"
            aria-label="Filter gallery photography"
            data-anim="fade"
            className="flex flex-wrap gap-2"
          >
            {CATEGORIES.map((category) => {
              const selected = filter === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => {
                    setFilter(category);
                    setLightboxIndex(null);
                  }}
                  className={`cursor-pointer rounded-full border px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] transition-colors duration-300 ${
                    selected
                      ? "border-[#B32632] bg-[#B32632] text-[#F5F0EC]"
                      : "border-white/12 text-[#A9A19C] hover:border-white/30 hover:text-[#F5F0EC]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div ref={gridRef} data-gallery-wall className="mt-16 sm:mt-20">
          {/* Desktop: drifting three-column wall */}
          <div className="hidden grid-cols-3 items-start gap-6 lg:grid">
            {columns.map((col, c) => (
              <div key={c} data-gallery-col className={`flex flex-col gap-6 ${c === 1 ? "mt-24" : ""}`}>
                {col.map(({ item, index }) => (
                  <GalleryCard
                    key={item.id}
                    item={item}
                    index={index}
                    onOpen={setLightboxIndex}
                    sizes="30vw"
                  />
                ))}
              </div>
            ))}
          </div>

          {/* Mobile / tablet: simple two-column grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:hidden">
            {visibleItems.map((item, index) => (
              <GalleryCard
                key={item.id}
                item={item}
                index={index}
                onOpen={setLightboxIndex}
                sizes="(max-width: 640px) 100vw, 50vw"
              />
            ))}
          </div>
        </div>
      </div>

      {activePhoto && lightboxIndex !== null && (
        <div
          ref={lightboxRef}
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.title}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/92 p-4 backdrop-blur-md sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div className="relative flex w-full max-w-5xl flex-col gap-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between text-[0.65rem] uppercase tracking-[0.26em] text-[#A9A19C]">
              <span>
                {activePhoto.category} / {String(lightboxIndex + 1).padStart(2, "0")} of{" "}
                {String(visibleItems.length).padStart(2, "0")}
              </span>
              <button
                ref={closeRef}
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close lightbox"
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#F5F0EC] transition-colors hover:border-[#E04448] hover:bg-[#B32632]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div
              data-lightbox-media
              className="relative aspect-[4/3] w-full overflow-hidden rounded-[1.25rem] bg-[#101010] sm:aspect-[16/10]"
            >
              <Image
                key={activePhoto.id}
                src={activePhoto.image}
                alt={activePhoto.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <div>
                <h4 className="font-serif text-2xl text-[#F5F0EC] sm:text-3xl">{activePhoto.title}</h4>
                <p className="mt-1 text-sm text-[#A9A19C]">{activePhoto.caption}</p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Previous image"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#F5F0EC] transition-colors hover:border-[#E04448] hover:bg-[#B32632]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Next image"
                  className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/15 text-[#F5F0EC] transition-colors hover:border-[#E04448] hover:bg-[#B32632]"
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
