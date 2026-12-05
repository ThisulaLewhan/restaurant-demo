"use client";

import "./menu-book.css";
import { useEffect, useRef, type RefObject } from "react";
import { Cinzel, Playfair_Display } from "next/font/google";
import gsap from "gsap";
import { PageFlip } from "page-flip/dist/js/page-flip.module.js";
import { menuBook } from "@/data/menu-book";
import { EASE_OUT } from "@/components/animations/useScrollReveal";
import { BookPage, CoverBack, CoverFront } from "./BookPages";

// Menu typefaces: engraved capitals for headings, a high-contrast serif for dishes.
// Not preloaded: the book sits far down the page, so these must not compete with
// the hero's images on first load.
const cinzel = Cinzel({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-cinzel",
  display: "swap",
  preload: false,
});
const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
  preload: false,
});

export interface BookView {
  label: string;
  canPrev: boolean;
  canNext: boolean;
}

export interface BookController {
  next: () => void;
  prev: () => void;
}

interface MenuBookProps {
  controllerRef: RefObject<BookController | null>;
  onChange: (view: BookView) => void;
}

type Mode = "desktop" | "mobile";
type Direction = "next" | "prev";
type Focus = "left" | "right";

/** Below this width one page fills the view and the facing page runs off-screen. */
const MOBILE_BREAKPOINT = 640;
/** Mobile page width as a share of the view (must match .mb-shift width / 2 in CSS). */
const MOBILE_PAGE = 0.92;
/** Page turn length; matches --mb-turn in CSS so centering moves with the leaf. */
const TURN_MS = 900;

/** translateX (% of the two-page spread) that centers the left or right page on mobile. */
const MOBILE_FOCUS: Record<Focus, number> = {
  left: ((0.5 - MOBILE_PAGE / 2) / (2 * MOBILE_PAGE)) * 100,
  right: ((0.5 - MOBILE_PAGE * 1.5) / (2 * MOBILE_PAGE)) * 100,
};

/** Lazy images in hidden pages never start loading; fetch the ones the reader is about to reach. */
function warmImages(pages: HTMLElement[], index: number) {
  for (let i = Math.max(0, index - 1); i <= Math.min(pages.length - 1, index + 3); i += 1) {
    pages[i].querySelectorAll("img").forEach((img) => {
      img.loading = "eager";
    });
  }
}

/**
 * The interactive book. page-flip owns everything inside the host element;
 * GSAP only runs the scroll entrance on `.mb-book`; centering and mobile
 * panning are CSS transitions on `.mb-shift`, which run on the same real-time
 * clock as the page turns. Loaded lazily by MenuBookLoader, never on the server.
 */
export default function MenuBook({ controllerRef, onChange }: MenuBookProps) {
  const slotRef = useRef<HTMLDivElement>(null);
  const bookRef = useRef<HTMLDivElement>(null);
  const shiftRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const slot = slotRef.current;
    const book = bookRef.current;
    const shift = shiftRef.current;
    const source = sourceRef.current;
    if (!slot || !book || !shift || !source) return;

    const pages = Array.from(source.querySelectorAll<HTMLElement>("[data-page]"));
    const last = pages.length - 1;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const modeFor = (): Mode => (slot.clientWidth < MOBILE_BREAKPOINT ? "mobile" : "desktop");

    let entered = false;
    /** True while the reader has scrolled back up above the book (it sits below the view). */
    let belowView = false;
    let currentIndex = 0;
    let focus: Focus = "right";

    /** Builds the engine for one layout mode. */
    const build = (mode: Mode, startPage: number) => {
      const host = document.createElement("div");
      host.className = "mb-host";
      shift.appendChild(host);

      const flip = new PageFlip(host, {
        width: 500,
        height: 700,
        size: "stretch",
        minWidth: 100,
        maxWidth: 2000,
        minHeight: 100,
        maxHeight: 3000,
        showCover: true,
        usePortrait: false,
        drawShadow: true,
        maxShadowOpacity: 0.55,
        flippingTime: TURN_MS,
        swipeDistance: 20,
        mobileScrollSupport: true,
        // Mobile turns come from our own swipe handling so the view can pan between pages.
        useMouseEvents: mode === "desktop",
        showPageCorners: mode === "desktop",
        startPage,
      });
      flip.loadFromHTML(pages);

      // The slot sets the book size; drop the inline minimums the engine adds.
      host.style.minWidth = "0";
      host.style.minHeight = "0";
      host.style.maxWidth = "none";
      host.style.width = "auto";
      flip.update();

      let state: unknown = "read";
      let programmatic = false;
      let pointerSide: Direction = "next";
      let settleTimer = 0;
      let pendingClose = false;

      const report = () => {
        const index = flip.getCurrentPageIndex();
        const atFront = index === 0;
        const atBack = index >= last;
        let label: string;
        if (atFront) label = "Cover";
        else if (atBack) label = "Back cover";
        else if (mode === "desktop") label = `Pages ${index}–${index + 1}`;
        else label = `Page ${focus === "left" ? index : index + 1}`;
        onChangeRef.current({ label, canPrev: !atFront, canNext: !atBack });
      };

      /** Page index a turn will land on (spreads advance by two, covers stand alone). */
      const destination = (direction: Direction) => {
        const index = flip.getCurrentPageIndex();
        if (direction === "next") return index === 0 ? 1 : Math.min(index + 2, last);
        return index >= last ? Math.max(last - 2, 0) : Math.max(index - 2, 0);
      };

      /**
       * Position and board visuals for a page index. A closed book is one page
       * wide and gets centered; boards and stacks show only on an open spread.
       */
      const layout = (index: number, animate: boolean) => {
        const atFront = index === 0;
        const atBack = index >= last;
        let x: number;
        if (mode === "desktop") x = atFront ? -25 : atBack ? 25 : 0;
        else x = MOBILE_FOCUS[atFront ? "right" : atBack ? "left" : focus];

        const instant = !animate || reduceMotion;
        shift.classList.toggle("is-instant", instant);
        shift.style.transform = `translateX(${x}%)`;
        shift.dataset.open = String(!atFront && !atBack);
        if (atFront) shift.dataset.end = "front";
        if (atBack) shift.dataset.end = "back";
        if (instant) {
          void shift.offsetWidth;
          shift.classList.remove("is-instant");
        }
      };

      const turn = (direction: Direction) => {
        if (state !== "read") return;
        const index = flip.getCurrentPageIndex();

        // Mobile: read the other page of the spread before turning a leaf.
        if (mode === "mobile" && index > 0 && index < last) {
          if (direction === "next" && focus === "left") {
            focus = "right";
            layout(index, true);
            report();
            return;
          }
          if (direction === "prev" && focus === "right") {
            focus = "left";
            layout(index, true);
            report();
            return;
          }
        }
        if (direction === "next" ? index >= last : index === 0) return;

        programmatic = true;
        // A turned leaf lands on the left page going forward, the right page going back.
        focus = direction === "next" ? "left" : "right";
        layout(destination(direction), true);
        if (direction === "next") flip.flipNext();
        else flip.flipPrev();
      };

      // Desktop drags, corner folds and clicks: predict the turn from the pointer's side.
      const onHostPointer = (event: PointerEvent) => {
        if (state !== "read" && event.type === "pointermove") return;
        const rect = host.getBoundingClientRect();
        pointerSide = event.clientX > rect.left + rect.width / 2 ? "next" : "prev";
      };
      host.addEventListener("pointerdown", onHostPointer, true);
      host.addEventListener("pointermove", onHostPointer, true);

      /*
       * Mobile gestures. A horizontal drag either pans between the two pages of
       * the spread or turns a leaf; either way it tracks the finger, and a short
       * flick is enough to finish. Vertical drags are left to the page scroll.
       */
      const AXIS_LOCK_PX = 10;
      const COMMIT_PX = 28;
      const COMMIT_VELOCITY = 0.35; // px per ms
      /** How long a released leaf takes to finish turning, and the view to follow it. */
      const FINISH_MS = 750;
      type Gesture = {
        id: number;
        startX: number;
        startY: number;
        lastX: number;
        lastT: number;
        velocity: number;
        axis: "none" | "x" | "y";
        kind: "pan" | "leaf" | "none";
        direction: Direction;
        fromX: number;
        toX: number;
        corner: { x: number; y: number };
        pos: { x: number; y: number };
      };
      let gesture: Gesture | null = null;
      // Engine coordinates are relative to its page block.
      const block = host.querySelector<HTMLElement>(".stf__block") ?? host;
      let finishFrame = 0;

      const focusX = (f: Focus) => MOBILE_FOCUS[f];
      const shiftNow = (x: number) => {
        shift.classList.add("is-instant");
        shift.style.transform = `translateX(${x}%)`;
      };

      const beginGesture = (g: Gesture, dx: number) => {
        const index = flip.getCurrentPageIndex();
        const direction: Direction = dx < 0 ? "next" : "prev";
        g.direction = direction;
        if (direction === "next" ? index >= last : index === 0) {
          g.kind = "none";
          return;
        }
        const pan =
          index > 0 &&
          index < last &&
          ((direction === "next" && focus === "left") || (direction === "prev" && focus === "right"));
        const fromFocus: Focus = index === 0 ? "right" : index >= last ? "left" : focus;
        g.fromX = focusX(fromFocus);

        if (pan) {
          g.kind = "pan";
          g.toX = focusX(direction === "next" ? "right" : "left");
          return;
        }

        // Leaf turn: grab the outer bottom corner of the page under the finger.
        g.kind = "leaf";
        const dest = destination(direction);
        g.toX = focusX(dest >= last ? "left" : dest === 0 ? "right" : direction === "next" ? "left" : "right");
        if (dest === 0 || dest >= last) shift.dataset.open = "false";
        const rect = block.getBoundingClientRect();
        g.corner = {
          x: direction === "next" ? rect.width - 2 : 2,
          y: rect.height * 0.92,
        };
        g.pos = { ...g.corner };
        programmatic = true;
        flip.startUserTouch(g.corner);
      };

      /** Leaf position for a finger offset: amplified so one short drag can turn a whole page. */
      const leafPos = (g: Gesture, dx: number) => {
        const rect = block.getBoundingClientRect();
        const amp = rect.width / (slot.clientWidth * 0.8);
        const x = Math.min(rect.width - 1, Math.max(1, g.corner.x + dx * amp));
        return { x, y: g.corner.y };
      };
      const leafProgress = (g: Gesture) => {
        const width = block.getBoundingClientRect().width;
        return Math.min(1, Math.abs(g.pos.x - g.corner.x) / width);
      };

      const onTouchDown = (event: PointerEvent) => {
        if (state !== "read" || gesture || finishFrame) return;
        gesture = {
          id: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          lastX: event.clientX,
          lastT: event.timeStamp,
          velocity: 0,
          axis: "none",
          kind: "none",
          direction: "next",
          fromX: 0,
          toX: 0,
          corner: { x: 0, y: 0 },
          pos: { x: 0, y: 0 },
        };
      };

      const onTouchMove = (event: PointerEvent) => {
        const g = gesture;
        if (!g || event.pointerId !== g.id) return;
        const dx = event.clientX - g.startX;
        const dy = event.clientY - g.startY;

        if (g.axis === "none") {
          if (Math.abs(dx) < AXIS_LOCK_PX && Math.abs(dy) < AXIS_LOCK_PX) return;
          // A mostly vertical drag is a page scroll: ignore it completely.
          g.axis = Math.abs(dx) > Math.abs(dy) * 1.3 ? "x" : "y";
          if (g.axis === "y") return;
          try {
            book.setPointerCapture(event.pointerId);
          } catch {
            // Pointer already released; the gesture still works without capture.
          }
          beginGesture(g, dx);
        }
        if (g.axis !== "x" || g.kind === "none") return;

        const dt = Math.max(1, event.timeStamp - g.lastT);
        g.velocity = (event.clientX - g.lastX) / dt;
        g.lastX = event.clientX;
        g.lastT = event.timeStamp;

        if (g.kind === "pan") {
          const span = slot.clientWidth * 0.8;
          const signed = g.direction === "next" ? -dx : dx;
          const p = Math.min(1, Math.max(0, signed / span));
          shiftNow(g.fromX + (g.toX - g.fromX) * p);
          return;
        }

        g.pos = leafPos(g, dx);
        flip.userMove(g.pos, true);
        shiftNow(g.fromX + (g.toX - g.fromX) * leafProgress(g));
      };

      const onTouchEnd = (event: PointerEvent) => {
        const g = gesture;
        if (!g || event.pointerId !== g.id) return;
        gesture = null;
        if (g.axis !== "x" || g.kind === "none") return;

        const dx = event.clientX - g.startX;
        const signed = g.direction === "next" ? -dx : dx;
        const flick = (g.direction === "next" ? -g.velocity : g.velocity) > COMMIT_VELOCITY;
        const commit = event.type !== "pointercancel" && (signed > COMMIT_PX || flick);
        shift.style.setProperty("--mb-turn", `${FINISH_MS / 1000}s`);

        if (g.kind === "pan") {
          window.setTimeout(() => shift.style.removeProperty("--mb-turn"), FINISH_MS + 100);
          if (commit) focus = g.direction === "next" ? "right" : "left";
          layout(flip.getCurrentPageIndex(), true);
          report();
          return;
        }

        if (!commit) {
          flip.userStop(g.pos);
          return;
        }
        // Finish the turn from where the finger left it, then hand back to the engine.
        const rect = block.getBoundingClientRect();
        const target = { x: g.direction === "next" ? 1 : rect.width - 1, y: g.corner.y };
        const dest = destination(g.direction);
        focus = g.direction === "next" ? "left" : "right";
        layout(dest, true);
        // Real-time easing (not GSAP's lag-smoothed clock) so it stays in step with the engine.
        const from = g.pos.x;
        const started = performance.now();
        const step = (now: number) => {
          const t = Math.min(1, (now - started) / FINISH_MS);
          const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
          const pos = { x: from + (target.x - from) * eased, y: target.y };
          flip.userMove(pos, true);
          if (t < 1) {
            finishFrame = requestAnimationFrame(step);
          } else {
            finishFrame = 0;
            flip.userStop(pos);
          }
        };
        finishFrame = requestAnimationFrame(step);
      };

      if (mode === "mobile") {
        book.addEventListener("pointerdown", onTouchDown);
        book.addEventListener("pointermove", onTouchMove);
        book.addEventListener("pointerup", onTouchEnd);
        book.addEventListener("pointercancel", onTouchEnd);
      }

      flip.on("changeState", (event) => {
        state = event.data;
        window.clearTimeout(settleTimer);
        // While a cover is being dragged or its corner lifted, the board under the
        // spread must already be gone, or it shows beside the moving cover.
        if ((event.data === "user_fold" || event.data === "fold_corner") && !programmatic) {
          const target = destination(pointerSide);
          if (target === 0 || target >= last) shift.dataset.open = "false";
        }
        if (event.data === "flipping" && !programmatic) {
          layout(destination(pointerSide), true);
        }
        if (event.data === "read") {
          // The engine reports the new page just after "read"; settle once both are in.
          settleTimer = window.setTimeout(() => {
            programmatic = false;
            shift.style.removeProperty("--mb-turn");
            currentIndex = flip.getCurrentPageIndex();
            layout(currentIndex, true);
            report();
            // A close requested mid-turn runs once the turn has settled.
            if (pendingClose) {
              pendingClose = false;
              if (belowView) close();
            }
          }, 60);
        }
      });
      flip.on("flip", () => {
        currentIndex = flip.getCurrentPageIndex();
        warmImages(pages, currentIndex);
        report();
      });

      controllerRef.current = {
        next: () => turn("next"),
        prev: () => turn("prev"),
      };

      warmImages(pages, startPage);
      layout(startPage, false);
      report();

      /** Shut the book onto its front cover, as when the reader scrolls back up past it. */
      const close = () => {
        if (state !== "read") {
          pendingClose = true;
          return;
        }
        pendingClose = false;
        const index = flip.getCurrentPageIndex();
        if (index === 0) return;
        // Deep inside: jump to the first spread (mostly off-screen by now), then close.
        if (index > 1) {
          flip.turnToPage(1);
          currentIndex = 1;
          layout(1, false);
        }
        focus = "left";
        turn("prev");
      };

      return {
        turn,
        close,
        teardown: () => {
          window.clearTimeout(settleTimer);
          controllerRef.current = null;
          cancelAnimationFrame(finishFrame);
          book.removeEventListener("pointerdown", onTouchDown);
          book.removeEventListener("pointermove", onTouchMove);
          book.removeEventListener("pointerup", onTouchEnd);
          book.removeEventListener("pointercancel", onTouchEnd);
          flip.off("flip");
          flip.off("changeState");
          // Hand the pages back to React before the engine removes its wrappers.
          pages.forEach((page) => {
            page.removeAttribute("style");
            page.classList.remove("stf__item", "--left", "--right", "--hard", "--soft", "--simple");
            source.appendChild(page);
          });
          flip.destroy();
          host.remove();
        },
      };
    };

    let mode: Mode = modeFor();
    let engine: ReturnType<typeof build> | null = null;
    let mm: gsap.MatchMedia | null = null;

    // Deferred a tick so React's dev double-mount never builds a throwaway engine.
    const timer = window.setTimeout(() => {
      engine = build(mode, 0);

      mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.set(book, { autoAlpha: 0, y: 40, scale: 0.97 });
        // Opens as soon as a third of the book is on screen, and closes again when the
        // reader scrolls back up past it, so it reopens on the way down. An observer
        // reads the live layout, so the trigger can't drift as content above it loads.
        let introStarted = false;
        const observer = new IntersectionObserver(
          (entries) => {
            const entry = entries[entries.length - 1];
            const inView = entry.isIntersecting && entry.intersectionRatio >= 0.35;
            belowView = !inView && entry.boundingClientRect.top > 0;

            if (inView) {
              if (!introStarted) {
                introStarted = true;
                gsap
                  .timeline()
                  .to(book, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, ease: EASE_OUT })
                  .add(() => {
                    entered = true;
                    // Only the cover opens by itself; the visitor turns every other page.
                    if (currentIndex === 0 && !belowView) engine?.turn("next");
                  }, "-=0.25");
              } else if (entered && currentIndex === 0) {
                engine?.turn("next");
              }
            } else if (belowView && entered) {
              engine?.close();
            }
          },
          { threshold: [0, 0.35] }
        );
        observer.observe(slot);
        return () => observer.disconnect();
      });
      mm.add("(prefers-reduced-motion: reduce)", () => {
        entered = true;
        gsap.set(book, { autoAlpha: 1 });
        engine?.teardown();
        focus = "left";
        currentIndex = 1;
        engine = build(mode, 1);
      });
    }, 0);

    // Rebuild when the layout crosses between the mobile and desktop books.
    const resize = new ResizeObserver(() => {
      const next = modeFor();
      if (!engine || next === mode) return;
      mode = next;
      engine.teardown();
      engine = build(mode, currentIndex);
      if (entered) gsap.set(book, { autoAlpha: 1 });
    });
    resize.observe(slot);

    return () => {
      window.clearTimeout(timer);
      resize.disconnect();
      mm?.revert();
      gsap.killTweensOf(book);
      engine?.teardown();
    };
  }, [controllerRef]);

  return (
    <div ref={slotRef} className={`mb-slot ${cinzel.variable} ${playfair.variable}`}>
      <div ref={bookRef} className="mb-book invisible">
        <div ref={shiftRef} className="mb-shift" data-open="false" data-end="front">
          <div className="mb-closed-shadow" />
          <div className="mb-base" />
          <div className="mb-stack mb-stack--left" />
          <div className="mb-stack mb-stack--right" />
        </div>
      </div>
      <div ref={sourceRef} hidden>
        <CoverFront />
        {menuBook.pages.map((page, i) => (
          <BookPage key={page.id} page={page} number={i + 1} />
        ))}
        <CoverBack />
      </div>
    </div>
  );
}
