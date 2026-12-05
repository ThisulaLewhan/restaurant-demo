"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { restaurantConfig, type GalleryItem } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { EASE_OUT, useScrollReveal } from "@/components/animations/useScrollReveal";

/**
 * Desktop bento placement by position: the first photo takes the large left
 * block, the rest fill a 2 x 2 grid beside it.
 */
const DESKTOP_SPANS = ["lg:col-span-2 lg:row-span-2", "", "", "", ""];

function GalleryCard({
  item,
  index,
  onOpen,
  sizes,
  className = "",
}: {
  item: GalleryItem;
  index: number;
  onOpen: (index: number) => void;
  sizes: string;
  className?: string;
}) {
  return (
    <div data-gallery-card className={className}>
      <button
        type="button"
        data-tilt="5"
        onClick={() => onOpen(index)}
        aria-label={`Open photo: ${item.title}`}
        className="group relative block h-full w-full cursor-pointer overflow-hidden rounded-[1.25rem] bg-[#202020] text-left will-change-transform"
      >
        <Image
          src={item.image}
          alt={item.alt}
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent opacity-70 transition-opacity duration-500 group-hover:opacity-100"
        />
        <div className="absolute inset-x-0 bottom-0 translate-y-1 p-4 transition-transform duration-500 group-hover:translate-y-0 sm:p-5">
          <span className="text-[0.6rem] font-medium uppercase tracking-[0.26em] text-[#E04448]">
            {item.category}
          </span>
          <h3 className="mt-1 font-serif text-lg font-medium text-[#F5F0EC] sm:text-xl">{item.title}</h3>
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
 * Gallery: a compact wall of the dining room, terrace and gatherings. On
 * desktop a bento grid one screen tall; on phones and tablets a single row the
 * reader swipes sideways, so the page never scrolls through every photo.
 * Cards fold up into place as they enter. Plus a keyboard-accessible lightbox
 * sized to fit the screen.
 */
export function GallerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const lightboxRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const { gallery } = restaurantConfig;
  const items = gallery.items;

  const handleNext = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % items.length));
  }, [items.length]);

  const handlePrev = useCallback(() => {
    setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + items.length) % items.length));
  }, [items.length]);

  useScrollReveal(sectionRef, (section) => {
    // Cards fold up from below in the groups that enter together, and fold away
    // again when scrolled back above, so the wall rebuilds on every pass.
    const cards = gsap.utils.toArray<HTMLElement>("[data-gallery-card]", section);
    const folded = { autoAlpha: 0, y: 70, rotationX: -24, transformPerspective: 1100, transformOrigin: "50% 0%" };
    gsap.set(cards, folded);
    const batch = ScrollTrigger.batch(cards, {
      start: "top 92%",
      onEnter: (els) =>
        gsap.to(els, {
          autoAlpha: 1,
          y: 0,
          rotationX: 0,
          duration: 1.1,
          stagger: 0.08,
          ease: EASE_OUT,
          overwrite: true,
        }),
      onLeaveBack: (els) => gsap.to(els, { ...folded, duration: 0.6, ease: "power2.in", overwrite: true }),
    });

    return () => batch.forEach((trigger) => trigger.kill());
  });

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

  const activePhoto = lightboxIndex !== null ? items[lightboxIndex] ?? null : null;

  return (
    <section id="gallery" ref={sectionRef} className="relative overflow-hidden bg-[#191717] py-20 sm:py-24 lg:py-28">
      <div className="container-x relative">
        <SectionHeading title={gallery.headline} />

        {/* Desktop: bento wall, one screen tall. */}
        <div className="mt-12 hidden h-[clamp(420px,62vh,600px)] grid-cols-4 grid-rows-2 gap-4 lg:grid">
          {items.map((item, index) => (
            <GalleryCard
              key={item.id}
              item={item}
              index={index}
              onOpen={setLightboxIndex}
              sizes={index === 0 ? "50vw" : "25vw"}
              className={DESKTOP_SPANS[index] ?? ""}
            />
          ))}
        </div>
      </div>

      {/* Phones and tablets: one row, swiped sideways, snapping to each photo. */}
      <div
        className="mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-5 px-5 sm:scroll-px-8 sm:px-8 pb-2 [scrollbar-width:none] sm:gap-4 lg:hidden [&::-webkit-scrollbar]:hidden"
        aria-label="Gallery photos, swipe to see more"
        role="region"
      >
        {items.map((item, index) => (
          <GalleryCard
            key={item.id}
            item={item}
            index={index}
            onOpen={setLightboxIndex}
            sizes="(max-width: 640px) 78vw, 45vw"
            className="aspect-[4/5] w-[78vw] shrink-0 snap-center sm:w-[45vw]"
          />
        ))}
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
          {/* Fits the screen: the photo takes whatever height is left after the bars. */}
          <div
            className="relative flex h-full max-h-[820px] w-full max-w-5xl flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex shrink-0 items-center justify-between text-[0.65rem] uppercase tracking-[0.26em] text-[#A9A19C]">
              <span>
                {activePhoto.category} / {String(lightboxIndex + 1).padStart(2, "0")} of{" "}
                {String(items.length).padStart(2, "0")}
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

            <div data-lightbox-media className="relative min-h-0 w-full flex-1 overflow-hidden rounded-[1.25rem]">
              <Image
                key={activePhoto.id}
                src={activePhoto.image}
                alt={activePhoto.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                className="object-contain"
              />
            </div>

            <div className="flex shrink-0 items-center justify-between gap-4">
              <div className="min-w-0">
                <h4 className="font-serif text-xl text-[#F5F0EC] sm:text-2xl">{activePhoto.title}</h4>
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
