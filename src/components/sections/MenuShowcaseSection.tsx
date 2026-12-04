"use client";

import { useRef } from "react";
import { restaurantConfig } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { MenuBookLoader } from "@/components/menu-book/MenuBookLoader";
import { ActionPill } from "@/components/ui/ActionPill";
import { useScrollReveal } from "@/components/animations/useScrollReveal";

/**
 * Menu: section heading followed by the interactive menu book.
 */
export function MenuShowcaseSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { menuShowcase } = restaurantConfig;

  useScrollReveal(sectionRef);

  return (
    <section id="menu" ref={sectionRef} className="relative bg-[#101010] pt-28 sm:pt-36 lg:pt-44">
      <div className="container-x relative">
        <SectionHeading
          title={
            <>
              The <em className="text-[#E04448]">Menu</em>
            </>
          }
          subtitle={menuShowcase.subheadline}
        />
      </div>

      {/* Interactive menu book */}
      <div
        id="menu-board"
        className="container-x scroll-mt-20 overflow-x-clip pt-16 pb-28 sm:pt-20 sm:pb-36 lg:pb-44"
      >
        <MenuBookLoader />
        <div className="mx-auto mt-14 flex max-w-2xl flex-col items-center gap-6 text-center sm:mt-16">
          <p className="text-sm leading-relaxed text-[#A9A19C]">{menuShowcase.serviceNote}</p>
          <ActionPill href="#visit">Hours &amp; Location</ActionPill>
        </div>
      </div>
    </section>
  );
}
