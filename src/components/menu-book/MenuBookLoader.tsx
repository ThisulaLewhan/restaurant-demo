"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, Hand } from "lucide-react";
import type { BookController, BookView } from "./MenuBook";

// The engine, its stylesheet and every page are one lazy chunk, browser only.
const MenuBook = dynamic(() => import("./MenuBook"), { ssr: false });

const INITIAL_VIEW: BookView = { label: "Loading the menu", canPrev: false, canNext: false };

/**
 * Reserves the book's space, loads the book chunk shortly before it scrolls
 * into view, and owns the previous/next controls.
 */
export function MenuBookLoader() {
  const stageRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<BookController | null>(null);
  const [shouldLoad, setShouldLoad] = useState(false);
  const [view, setView] = useState<BookView>(INITIAL_VIEW);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      { rootMargin: "1200px 0px" }
    );
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight") controllerRef.current?.next();
    if (event.key === "ArrowLeft") controllerRef.current?.prev();
  }, []);

  const buttonClass =
    "h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-[#101010]/60 text-[#F5F0EC] transition-colors hover:border-[#E04448] hover:bg-[#B32632] disabled:cursor-default disabled:opacity-30 disabled:hover:border-white/15 disabled:hover:bg-[#101010]/60";

  const prev = () => controllerRef.current?.prev();
  const next = () => controllerRef.current?.next();

  return (
    <div className="mx-auto w-full max-w-[1128px]">
      <p className="mb-10 flex items-center justify-center gap-3 text-center text-[0.65rem] font-medium uppercase tracking-[0.26em] text-[#A9A19C] sm:mb-12">
        <Hand aria-hidden="true" className="h-4 w-4 shrink-0 text-[#E04448]" />
        <span className="pointer-coarse:hidden">Drag to turn</span>
        <span className="hidden pointer-coarse:inline">Swipe to turn</span>
      </p>

      {/* Desktop: arrows sit centred on either side of the book. */}
      <div className="relative lg:px-28">
        <div ref={stageRef} className="mb-stage">
          <div
            role="group"
            aria-roledescription="book"
            aria-label="Menu book. Use the left and right arrow keys to turn pages."
            tabIndex={0}
            onKeyDown={handleKeyDown}
            className="rounded-sm outline-offset-8"
          >
            {shouldLoad ? (
              <MenuBook controllerRef={controllerRef} onChange={setView} />
            ) : (
              <div className="mb-slot" aria-hidden="true" />
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={prev}
          disabled={!view.canPrev}
          aria-label="Previous page"
          className={`${buttonClass} absolute left-0 top-1/2 hidden -translate-y-1/2 lg:flex`}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={next}
          disabled={!view.canNext}
          aria-label="Next page"
          className={`${buttonClass} absolute right-0 top-1/2 hidden -translate-y-1/2 lg:flex`}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      {/* Smaller screens: arrows under the book. The page label shows everywhere. */}
      <div className="mt-14 flex items-center justify-center gap-6 sm:mt-16 lg:mt-12">
        <button
          type="button"
          onClick={prev}
          disabled={!view.canPrev}
          aria-label="Previous page"
          className={`${buttonClass} flex lg:hidden`}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p
          aria-live="polite"
          className="min-w-32 text-center text-[0.65rem] font-medium uppercase tracking-[0.26em] text-[#A9A19C]"
        >
          {view.label}
        </p>
        <button
          type="button"
          onClick={next}
          disabled={!view.canNext}
          aria-label="Next page"
          className={`${buttonClass} flex lg:hidden`}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}
