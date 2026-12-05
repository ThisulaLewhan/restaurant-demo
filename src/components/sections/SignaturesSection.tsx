"use client";

import Image from "next/image";
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { restaurantConfig } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { PLATE_SIZES } from "@/components/sections/HeroSection";
import { useScrollReveal } from "@/components/animations/useScrollReveal";
import { FloatingChillies, type ChilliPlacement } from "@/components/chillies/FloatingChillies";

/** Dried chillies drifting round the kottu plate. */
const KOTTU_CHILLIES: ChilliPlacement[] = [
  { x: 12, y: 18, size: "clamp(80px,10vw,150px)", rotate: -14, depth: 0.6 },
  { x: 88, y: 20, size: "clamp(90px,11vw,170px)", rotate: 8, asset: 2, depth: 1 },
  { x: 80, y: 82, size: "clamp(100px,13vw,200px)", rotate: 38, depth: 1.4, front: true },
];

/** One chilli beside the section heading. */
const HEADING_CHILLIES: ChilliPlacement[] = [
  { x: 84, y: 2.5, size: "clamp(80px,9vw,140px)", rotate: -20, asset: 2, flip: true, depth: 0.9 },
];

/** The hero's last plate travels down into this row instead of spinning in. */
const HANDOFF_ID = "rice";
/** Intrinsic aspect of the plate cut-outs (1672 x 940). */
const PLATE_RATIO = 1672 / 940;

/** Box of an `object-contain` image of PLATE_RATIO drawn inside `box`. */
function containedRect(box: DOMRect) {
  if (box.width / box.height > PLATE_RATIO) {
    const width = box.height * PLATE_RATIO;
    return { left: box.left + (box.width - width) / 2, top: box.top, width, height: box.height };
  }
  const height = box.width / PLATE_RATIO;
  return { left: box.left, top: box.top + (box.height - height) / 2, width: box.width, height };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

/**
 * Carries the hero's fried rice plate into the first signature row.
 *
 * Starts the moment the hero's pinned plate sequence ends and finishes when
 * the landing slot reaches the middle of the screen. In between, a fixed copy
 * of the plate eases from the hero plate's exact position to the slot's live
 * position, so it moves with the reader and settles precisely in place, where
 * the real slot plate takes over. Scrubbed, so scrolling back reverses it.
 */
function setupHandoff(section: HTMLElement) {
  const landing = section.querySelector<HTMLElement>("[data-sig-landing]");
  const flyer = section.querySelector<HTMLElement>("[data-sig-flyer]");
  const hero = document.getElementById("home");
  if (!landing || !flyer || !hero) return;
  const flyerImg = flyer.querySelector("img");
  const landingImg = landing.querySelector("img");

  const heroTrigger = () => ScrollTrigger.getAll().find((t) => t.pin === hero);
  const heroRice = () =>
    hero.querySelector<HTMLElement>(
      `[data-stage="${window.innerWidth >= 1024 ? "desktop" : "mobile"}"] [data-plate="rice"]`
    );

  let shownHeroRice: HTMLElement | null = null;
  const setHeroRiceVisible = (rice: HTMLElement | null, visible: boolean) => {
    if (shownHeroRice && shownHeroRice !== rice) shownHeroRice.style.visibility = "";
    shownHeroRice = rice;
    if (rice) rice.style.visibility = visible ? "" : "hidden";
  };

  const isReady = (img: HTMLImageElement | null | undefined) => !!img && img.complete && img.naturalWidth > 0;

  // The flyer shows the very image file the hero already loaded. It is copied
  // over and decoded ahead of take-off, not at take-off, so the plate never
  // blinks out while a fresh image decodes.
  const syncFlyerImage = (rice: HTMLElement | null) => {
    const heroImg = rice?.querySelector("img");
    const src = heroImg?.currentSrc || heroImg?.src;
    if (!flyerImg || !src || flyerImg.getAttribute("src") === src) return;
    flyerImg.src = src;
    flyerImg.decode?.().then(() => render(lastProgress), () => {});
  };

  let lastProgress = 0;
  let parked = false;
  const render = (progress: number) => {
    lastProgress = progress;
    parked = false;
    const rice = heroRice();
    // No pinned hero sequence (reduced motion): the plate simply sits in its row.
    if (!rice || !heroTrigger()) {
      flyer.style.visibility = "hidden";
      landing.style.visibility = "";
      setHeroRiceVisible(rice, true);
      return;
    }
    syncFlyerImage(rice);
    const flyerReady = isReady(flyerImg);
    if (progress <= 0) {
      flyer.style.visibility = "hidden";
      landing.style.visibility = "hidden";
      setHeroRiceVisible(rice, true);
      return;
    }
    // Not decoded yet (only possible on a very slow connection): leave the hero
    // plate where it is rather than fly an empty frame.
    if (!flyerReady && progress < 1) {
      flyer.style.visibility = "hidden";
      landing.style.visibility = "hidden";
      setHeroRiceVisible(rice, true);
      return;
    }
    // Landed: the row's own plate takes over once its image is ready; until then
    // the flyer stays parked on the slot so there is no empty frame.
    if (progress >= 1 && (isReady(landingImg) || !flyerReady)) {
      flyer.style.visibility = "hidden";
      landing.style.visibility = "";
      setHeroRiceVisible(rice, false);
      return;
    }

    // Reads first (no layout thrash), writes after.
    // Start: where the hero plate rests once its sequence ends (the hero pins at the top).
    const heroTop = hero.getBoundingClientRect().top;
    // The plate's resting box is its untransformed stage; reading the plate itself
    // would catch the hero's smoothed (scrub) sequence mid-motion on a fast scroll.
    const restBox = rice.parentElement ?? rice;
    const fromBox = restBox.getBoundingClientRect();
    const from = containedRect(new DOMRect(fromBox.left, fromBox.top - heroTop, fromBox.width, fromBox.height));

    // End: the slot as it will sit when the flight ends (centred on screen). Aiming at
    // the live slot instead would chase it up from below the fold and dip past the
    // resting line; the live position is only blended in over the last stretch so
    // the hand-off is exact even if the browser bar changed the viewport height.
    const landingBox = landing.getBoundingClientRect();
    const live = containedRect(landingBox);
    const settle = window.innerHeight / 2 - (landingBox.top + landingBox.height / 2);
    const blend = easeInOut(Math.min(1, Math.max(0, (progress - 0.85) / 0.15)));
    const to = {
      left: live.left,
      top: live.top + settle * (1 - blend),
      width: live.width,
      height: live.height,
    };

    parked = progress >= 1;
    progress = Math.min(1, progress);
    const tx = easeInOut(progress);
    const ty = easeInOutSine(progress);
    const width = lerp(from.width, to.width, tx);
    const centerX = lerp(from.left + from.width / 2, to.left + to.width / 2, tx);
    const centerY = lerp(from.top + from.height / 2, to.top + to.height / 2, ty);

    // The flyer is laid out at the landing size once; motion is transform-only.
    const boxW = `${to.width}px`;
    const boxH = `${to.height}px`;
    if (flyer.style.width !== boxW) flyer.style.width = boxW;
    if (flyer.style.height !== boxH) flyer.style.height = boxH;
    flyer.style.transform = `translate3d(${centerX - to.width / 2}px, ${centerY - to.height / 2}px, 0) scale(${
      width / to.width
    }) rotate(${-14 * Math.sin(Math.PI * progress)}deg)`;

    flyer.style.visibility = "visible";
    landing.style.visibility = "hidden";
    setHeroRiceVisible(rice, false);
  };

  const trigger = ScrollTrigger.create({
    trigger: landing,
    start: () => heroTrigger()?.end ?? 0,
    end: "center center",
    onUpdate: (self) => render(self.progress),
    onRefresh: (self) => render(self.progress),
    onLeave: () => render(1),
    onLeaveBack: () => render(0),
  });
  render(trigger.progress);

  // Images finishing late re-run the current frame (swap the parked flyer for the
  // landed plate, or start a flight that was waiting on the decode).
  const rerender = () => render(lastProgress);
  // Past the trigger's end it no longer updates, so a parked flyer follows the slot here.
  const followSlot = () => parked && render(1);
  window.addEventListener("scroll", followSlot, { passive: true });
  const heroImgs = Array.from(hero.querySelectorAll<HTMLImageElement>('[data-plate="rice"] img'));
  heroImgs.forEach((img) => img.addEventListener("load", rerender));
  landingImg?.addEventListener("load", rerender);

  return () => {
    trigger.kill();
    heroImgs.forEach((img) => img.removeEventListener("load", rerender));
    landingImg?.removeEventListener("load", rerender);
    window.removeEventListener("scroll", followSlot);
    setHeroRiceVisible(null, true);
    flyer.style.visibility = "hidden";
    landing.style.visibility = "";
  };
}

/**
 * Signature Plates: the three hero dishes revisited in detail. Each plate
 * spins into place over its exploded ingredient study, which drifts behind it.
 * The first plate is the hero's own fried rice, carried down the page by scroll.
 */
export function SignaturesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { signatures } = restaurantConfig;
  const handoffDish = signatures.items.find((dish) => dish.id === HANDOFF_ID);

  useScrollReveal(sectionRef, (section) => {
    gsap.utils.toArray<HTMLElement>("[data-sig-row]", section).forEach((row, i) => {
      const plate = row.querySelector("[data-sig-plate]");
      const glow = row.querySelector("[data-sig-glow]");
      const dir = i % 2 === 0 ? 1 : -1;

      if (!plate?.hasAttribute("data-sig-landing")) gsap.fromTo(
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

    return setupHandoff(section);
    // Names, descriptions and index numbers replay each time a row scrolls back in.
  }, { replay: true });

  return (
    <section
      id="signatures"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#0c0b0b] py-28 sm:py-36 lg:py-44"
    >
      {/* The hero's plate in flight; shown only while it travels into its row. */}
      {handoffDish && (
        <div
          data-sig-flyer
          aria-hidden="true"
          className="pointer-events-none invisible fixed left-0 top-0 z-40 origin-center will-change-transform"
        >
          {/* src is copied from the hero's already-loaded plate image at take-off. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            alt=""
            decoding="async"
            className="h-full w-full object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.85)]"
          />
        </div>
      )}

      <div className="container-x relative">
        <FloatingChillies items={HEADING_CHILLIES} className="hidden sm:block" />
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
                      sizes="(max-width: 1023px) 60vw, 34vw"
                      className="object-contain opacity-80"
                    />
                  </div>
                  <div
                    data-sig-plate
                    data-sig-landing={dish.id === HANDOFF_ID ? "" : undefined}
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
                      // The hand-off plate shares the hero plate's sizes, so it reuses the file
                      // the hero already downloaded instead of fetching a second size.
                      sizes={dish.id === HANDOFF_ID ? PLATE_SIZES : "(max-width: 1023px) 96vw, 56vw"}
                      // The hand-off plate must be ready when the flight lands on it.
                      loading={dish.id === HANDOFF_ID ? "eager" : "lazy"}
                      className="object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,0.85)]"
                    />
                  </div>
                  {dish.id === "kottu" && <FloatingChillies items={KOTTU_CHILLIES} />}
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
