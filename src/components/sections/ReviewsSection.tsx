"use client";

import { useEffect, useRef } from "react";
import { Star } from "lucide-react";
import { restaurantConfig, type Review } from "@/data/restaurant";
import { useScrollReveal } from "@/components/animations/useScrollReveal";
import { ReviewAvatar } from "@/components/reviews/ReviewAvatar";

/** Avatar disc and shirt colours, picked by position so neighbouring cards differ. */
const AVATAR_COLORS = [
  { background: "#5E2A2E", shirt: "#B32632" },
  { background: "#2F3B4C", shirt: "#6B7C93" },
  { background: "#4A3A2C", shirt: "#C9A27A" },
  { background: "#243F38", shirt: "#4F8A78" },
  { background: "#43304A", shirt: "#8C6A9E" },
];

/** Drift speed of the endless review row. */
const SPEED_PX_PER_S = 28;

function Stars({ rating, size = "h-4 w-4" }: { rating: number; size?: string }) {
  return (
    <span className="flex items-center gap-0.5" aria-label={`${rating} out of 5 stars`} role="img">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={`${size} ${i < Math.round(rating) ? "fill-[#FBBC04] text-[#FBBC04]" : "fill-transparent text-white/25"}`}
        />
      ))}
    </span>
  );
}

function ReviewCard({ review, index, hidden = false }: { review: Review; index: number; hidden?: boolean }) {
  const colors = AVATAR_COLORS[index % AVATAR_COLORS.length];
  return (
    <article
      // The second copy only exists to make the loop seamless; screen readers skip it.
      aria-hidden={hidden || undefined}
      className="flex w-[78vw] shrink-0 flex-col rounded-[1.25rem] border border-white/10 bg-[#181616] p-6 sm:w-[44vw] lg:w-[380px]"
    >
      <header className="flex items-center gap-3">
        <ReviewAvatar avatar={review.avatar} background={colors.background} shirt={colors.shirt} />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-[#F5F0EC]">{review.name}</p>
          <p className="text-xs text-[#8A827D]">{review.date}</p>
        </div>
      </header>
      <div className="mt-4">
        <Stars rating={review.rating} />
      </div>
      <p className="mt-3 text-[0.95rem] leading-relaxed text-[#D9D1CC]">{review.text}</p>
    </article>
  );
}

/**
 * Guest reviews in the style of Google reviews: the overall rating, then a
 * full-width row of review cards running edge to edge of the screen in a slow,
 * endless loop. It pauses while hovered and can be dragged (mouse) or swiped
 * (touch) either way. The reviews are sample content for this demo site (see
 * restaurant.ts).
 */
export function ReviewsSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const rowRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const { reviews } = restaurantConfig;

  useScrollReveal(sectionRef);

  useEffect(() => {
    const row = rowRef.current;
    const track = trackRef.current;
    if (!row || !track) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // The cards are rendered twice; one set's width is where the loop wraps.
    const loopWidth = () => track.scrollWidth / 2;
    let offset = 0;
    let hovered = false;
    let inView = false;
    let dragging = false;
    let moved = false;
    let lastX = 0;
    let lastTime = 0;
    let frame = 0;

    const wrap = () => {
      const w = loopWidth();
      if (w <= 0) return;
      offset = ((offset % w) + w) % w;
    };
    const paint = () => {
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
    };

    const tick = (now: number) => {
      const dt = lastTime ? Math.min(64, now - lastTime) : 0;
      lastTime = now;
      if (!reduceMotion && inView && !hovered && !dragging && !document.hidden) {
        offset += (SPEED_PX_PER_S * dt) / 1000;
        wrap();
        paint();
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // Drag (mouse) and swipe (touch, sideways only; vertical swipes still scroll the page).
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      dragging = true;
      moved = false;
      lastX = e.clientX;
      row.setPointerCapture(e.pointerId);
      row.classList.add("cursor-grabbing");
    };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      if (Math.abs(dx) > 0) moved = true;
      offset -= dx;
      wrap();
      paint();
    };
    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (row.hasPointerCapture(e.pointerId)) row.releasePointerCapture(e.pointerId);
      row.classList.remove("cursor-grabbing");
    };
    // A drag is not a click on whatever was under the pointer.
    const onClickCapture = (e: MouseEvent) => {
      if (!moved) return;
      e.preventDefault();
      e.stopPropagation();
      moved = false;
    };
    const onEnter = (e: PointerEvent) => e.pointerType === "mouse" && (hovered = true);
    const onLeave = () => (hovered = false);

    row.addEventListener("pointerdown", onDown);
    row.addEventListener("pointermove", onMove);
    row.addEventListener("pointerup", onUp);
    row.addEventListener("pointercancel", onUp);
    row.addEventListener("click", onClickCapture, true);
    row.addEventListener("pointerenter", onEnter);
    row.addEventListener("pointerleave", onLeave);

    const observer = new IntersectionObserver(([entry]) => (inView = entry.isIntersecting));
    observer.observe(row);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      row.removeEventListener("pointerdown", onDown);
      row.removeEventListener("pointermove", onMove);
      row.removeEventListener("pointerup", onUp);
      row.removeEventListener("pointercancel", onUp);
      row.removeEventListener("click", onClickCapture, true);
      row.removeEventListener("pointerenter", onEnter);
      row.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <section id="reviews" ref={sectionRef} aria-label="Guest reviews" className="relative overflow-hidden bg-[#141212] py-20 sm:py-24">
      <div className="container-x relative">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <h2
            data-anim="lines"
            className="font-serif text-[clamp(2.4rem,4.6vw,4.25rem)] font-medium leading-[0.98] tracking-[-0.025em] text-[#F5F0EC]"
          >
            What Guests <em className="text-[#E04448]">Say.</em>
          </h2>

          <div data-anim="fade" className="flex items-center gap-4">
            <span className="font-serif text-6xl leading-none text-[#F5F0EC]">{reviews.rating.toFixed(1)}</span>
            <div>
              <Stars rating={reviews.rating} size="h-5 w-5" />
              <p className="mt-1.5 text-sm text-[#A9A19C]">
                Based on {reviews.count} reviews on <span className="text-[#F5F0EC]">Google</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Edge to edge of the screen: cards run off both sides instead of being cut by the page margins. */}
      <div
        ref={rowRef}
        data-anim="fade"
        role="region"
        aria-label="Guest reviews, drag or swipe to move"
        className="mt-10 cursor-grab touch-pan-y select-none overflow-hidden"
      >
        <div ref={trackRef} className="flex w-max gap-4 will-change-transform">
          {[0, 1].map((copy) =>
            reviews.items.map((review, i) => (
              <ReviewCard key={`${copy}-${review.name}`} review={review} index={i} hidden={copy === 1} />
            ))
          )}
        </div>
      </div>
    </section>
  );
}
