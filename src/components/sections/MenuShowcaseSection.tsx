"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { ArrowDown } from "lucide-react";
import { restaurantConfig } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ActionPill } from "@/components/ui/ActionPill";
import { useScrollReveal } from "@/components/animations/useScrollReveal";

const CATEGORY_IMAGES = [
  "/images/dish-seafood.jpg",
  "/images/dish-pasta.jpg",
  "/images/dish-grill.jpg",
  "/images/dish-dessert.jpg",
];

/**
 * Menu: a pinned horizontal course gallery on desktop (native swipe on
 * touch), followed by a tabbed evening menu board with a cross-fading plate.
 */
export function MenuShowcaseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const boardRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const firstRender = useRef(true);

  const { menuShowcase } = restaurantConfig;
  const featured = menuShowcase.featuredItems;
  const category = menuShowcase.fullMenu[active];

  useScrollReveal(sectionRef, (section) => {
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      const pin = section.querySelector<HTMLElement>("[data-menu-pin]");
      const track = section.querySelector<HTMLElement>("[data-menu-track]");
      if (!pin || !track) return;

      const distance = () => track.scrollWidth - window.innerWidth;

      const tween = gsap.to(track, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: pin,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
          anticipatePin: 1,
        },
      });

      gsap.utils.toArray<HTMLElement>("[data-menu-card-img]", track).forEach((img) => {
        gsap.fromTo(
          img,
          { xPercent: -8 },
          {
            xPercent: 8,
            ease: "none",
            scrollTrigger: {
              trigger: img.parentElement,
              containerAnimation: tween,
              start: "left right",
              end: "right left",
              scrub: true,
            },
          }
        );
      });
    });
    return () => mm.revert();
  });

  useGSAP(
    () => {
      if (firstRender.current) {
        firstRender.current = false;
        return;
      }
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        "[data-board-item]",
        { y: 18, autoAlpha: 0 },
        { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.06, ease: "expo.out" }
      );
      gsap.fromTo(
        "[data-board-image]",
        { scale: 1.08, autoAlpha: 0.4 },
        { scale: 1, autoAlpha: 1, duration: 1.1, ease: "expo.out" }
      );
    },
    { dependencies: [active], scope: boardRef }
  );

  return (
    <section id="menu" ref={sectionRef} className="relative bg-[#101010] pt-28 sm:pt-36 lg:pt-44">
      <div className="container-x">
        <SectionHeading
          title={
            <>
              The <em className="text-[#E04448]">Menu</em>
            </>
          }
          subtitle={menuShowcase.subheadline}
        />
      </div>

      {/* Featured courses: horizontal track */}
      <div data-menu-pin className="relative mt-14 sm:mt-20 lg:mt-0 lg:flex lg:h-dvh lg:flex-col lg:justify-center lg:pt-16">
        <div
          data-menu-track
          className="no-scrollbar flex snap-x snap-mandatory scroll-px-5 gap-5 overflow-x-auto px-5 pb-4 sm:scroll-px-8 sm:gap-8 sm:px-8 lg:w-max lg:snap-none lg:items-center lg:gap-12 lg:overflow-visible lg:px-12 lg:pb-0"
        >
          <div className="hidden w-[min(30vw,420px)] shrink-0 flex-col justify-between self-stretch py-4 lg:flex">
            <span aria-hidden="true" />
            <p className="font-serif text-[clamp(2.4rem,3.6vw,3.5rem)] leading-[1.02] tracking-[-0.02em] text-[#F5F0EC]">
              Featured <em className="text-[#E04448]">dishes</em>
            </p>
            <span aria-hidden="true" />
          </div>
          {featured.map((item) => (
            <article
              key={item.id}
              className="group w-[82vw] shrink-0 snap-start sm:w-[56vw] lg:w-[min(32vw,50vh)]"
            >
              <div
                data-anim="clip"
                className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-[#191717]"
              >
                <div data-anim-inner className="absolute inset-0">
                  <div data-menu-card-img className="absolute inset-y-0 -inset-x-[10%]">
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="(max-width: 640px) 82vw, (max-width: 1024px) 56vw, 34vw"
                      className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.05]"
                    />
                  </div>
                </div>
              </div>
              <div className="mt-6 flex items-start justify-between gap-6">
                <div>
                  <p className="text-[0.65rem] uppercase tracking-[0.26em] text-[#E04448]">
                    {item.category}
                  </p>
                  <h3 className="mt-2 font-serif text-[clamp(1.6rem,2.2vw,2.25rem)] font-medium leading-tight text-[#F5F0EC]">
                    {item.name}
                  </h3>
                </div>
                <span className="mt-6 shrink-0 font-serif text-2xl text-[#F5F0EC]">{item.price}</span>
              </div>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-[#A9A19C]">{item.description}</p>
            </article>
          ))}
          <a
            href="#menu-board"
            className="group hidden w-[min(26vw,360px)] shrink-0 flex-col items-start justify-center gap-6 self-stretch pl-12 lg:flex"
          >
            <span className="font-serif text-[clamp(2rem,3vw,3rem)] leading-[1.04] text-[#F5F0EC] transition-colors group-hover:text-[#E04448]">
              The full dinner menu
            </span>
            <ArrowDown className="h-5 w-5 text-[#E04448] transition-transform duration-500 group-hover:translate-y-1" />
          </a>
          <div aria-hidden="true" className="w-1 shrink-0 lg:hidden" />
        </div>
      </div>

      {/* Evening menu board */}
      <div ref={boardRef} id="menu-board" className="container-x scroll-mt-20 py-28 sm:py-36 lg:py-44">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-28">
              <div
                data-anim="clip"
                className="relative aspect-[4/5] overflow-hidden rounded-[1.5rem] bg-[#191717]"
              >
                <div data-anim-inner className="absolute inset-0">
                  <Image
                    key={CATEGORY_IMAGES[active]}
                    data-board-image
                    src={CATEGORY_IMAGES[active] ?? CATEGORY_IMAGES[0]}
                    alt={`${category.name} at ${restaurantConfig.brand.name}`}
                    fill
                    sizes="(max-width: 1024px) 100vw, 38vw"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <h3
              data-anim="lines"
              className="font-serif text-[clamp(2.2rem,4.4vw,3.75rem)] font-medium leading-[1] tracking-[-0.02em] text-[#F5F0EC]"
            >
              The Dinner Menu
            </h3>

            <div
              role="tablist"
              aria-label="Menu categories"
              data-anim="fade"
              className="no-scrollbar -mx-5 mt-10 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0"
            >
              {menuShowcase.fullMenu.map((section, i) => {
                const selected = i === active;
                return (
                  <button
                    key={section.name}
                    id={`menu-tab-${i}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls="menu-panel"
                    onClick={() => setActive(i)}
                    className={`shrink-0 cursor-pointer rounded-full border px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] transition-colors duration-300 ${
                      selected
                        ? "border-[#B32632] bg-[#B32632] text-[#F5F0EC]"
                        : "border-white/12 text-[#A9A19C] hover:border-white/30 hover:text-[#F5F0EC]"
                    }`}
                  >
                    {section.name}
                  </button>
                );
              })}
            </div>

            <ul
              id="menu-panel"
              role="tabpanel"
              aria-labelledby={`menu-tab-${active}`}
              className="mt-10 min-h-[18rem]"
            >
              {category.items.map((dish) => (
                <li key={dish.name} data-board-item className="py-5 first:pt-0">
                  <div className="flex items-baseline gap-4">
                    <p className="font-serif text-[clamp(1.4rem,2.2vw,1.9rem)] leading-tight text-[#F5F0EC]">
                      {dish.name}
                    </p>
                    <span className="ml-auto shrink-0 font-serif text-xl text-[#F5F0EC]">
                      {dish.price}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#A9A19C]">{dish.description}</p>
                </li>
              ))}
            </ul>

            <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
              <p data-anim="fade" className="max-w-sm text-sm leading-relaxed text-[#A9A19C]">
                {menuShowcase.serviceNote}
              </p>
              <div data-anim="fade">
                <ActionPill href="#visit">Hours &amp; Location</ActionPill>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
