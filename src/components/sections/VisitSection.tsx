"use client";

import { useRef } from "react";
import gsap from "gsap";
import { restaurantConfig } from "@/data/restaurant";
import { ActionPill } from "@/components/ui/ActionPill";
import { EASE_IN_OUT, PLAY_ONCE, useScrollReveal } from "@/components/animations/useScrollReveal";
import { ContactMap } from "@/components/contact/ContactMap";
import { DeliveryBadge } from "@/components/contact/DeliveryBadge";

/**
 * Contact: a compact invitation, a ruled information sheet (address, contact,
 * order online) whose hairlines draw across as each row arrives, and an
 * illustrated dark street map with the restaurant pinned in red that wipes in
 * from the side. Each plays once, never in reverse.
 */
export function VisitSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { visit, brand } = restaurantConfig;

  useScrollReveal(
    sectionRef,
    (section) => {
      gsap.utils.toArray<HTMLElement>("[data-visit-row]", section).forEach((row) => {
        gsap.fromTo(
          row,
          { backgroundSize: "0% 1px" },
          {
            backgroundSize: "100% 1px",
            duration: 1.4,
            ease: EASE_IN_OUT,
            scrollTrigger: { trigger: row, start: "top 90%", toggleActions: PLAY_ONCE },
          }
        );
      });
    }
    // Plays once: nothing rewinds or replays when scrolling away and back.
  );

  // Each row carries a hairline along its top edge, drawn as a 1px background.
  const rowClass =
    "grid grid-cols-1 gap-2 bg-[linear-gradient(rgba(255,255,255,0.12),rgba(255,255,255,0.12))] bg-[length:100%_1px] bg-no-repeat pt-6 sm:grid-cols-12 sm:gap-6";
  const rowLabel = "text-[0.65rem] font-medium uppercase tracking-[0.26em] text-[#E04448]";

  return (
    <section id="contact" ref={sectionRef} className="relative overflow-hidden bg-[#101010] py-20 sm:py-24 lg:py-28">
      <div className="container-x relative">
        <div className="grid grid-cols-1 items-stretch gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <h2
              data-anim="chars"
              className="font-serif text-[clamp(2.8rem,6.5vw,5.75rem)] font-medium leading-[0.95] tracking-[-0.03em] text-[#F5F0EC]"
            >
              Get in <em className="text-[#E04448]">Touch.</em>
            </h2>
            <p data-anim="fade" className="mt-5 max-w-lg text-base leading-relaxed text-[#A9A19C]">
              {visit.subheadline}
            </p>

            <dl className="mt-9 space-y-6">
              <div data-anim="fade" data-visit-row className={rowClass}>
                <dt className={`${rowLabel} sm:col-span-3 sm:pt-1.5`}>Location</dt>
                <dd className="sm:col-span-9">
                  <a
                    href={visit.address.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-block text-[clamp(1.1rem,1.5vw,1.3rem)] font-medium leading-snug tracking-[0.005em] lining-nums text-[#F5F0EC] transition-colors hover:text-[#E04448]"
                  >
                    {visit.address.line1}
                    <br />
                    <span className="text-[#A9A19C] transition-colors group-hover:text-[#E04448]">
                      {visit.address.line2}
                    </span>
                  </a>
                </dd>
              </div>

              <div data-anim="fade" data-visit-row className={rowClass}>
                <dt className={`${rowLabel} sm:col-span-3 sm:pt-1.5`}>Contact</dt>
                <dd className="flex flex-col gap-1 sm:col-span-9">
                  <a
                    href={visit.phone.href}
                    className="text-[clamp(1.1rem,1.5vw,1.3rem)] font-medium leading-snug tracking-[0.005em] lining-nums text-[#F5F0EC] transition-colors hover:text-[#E04448]"
                  >
                    {visit.phone.display}
                  </a>
                  <a
                    href={visit.email.href}
                    className="break-all text-sm text-[#A9A19C] transition-colors hover:text-[#F5F0EC]"
                  >
                    {visit.email.display}
                  </a>
                </dd>
              </div>

              <div data-anim="fade" data-visit-row className={rowClass}>
                <dt className={`${rowLabel} sm:col-span-3 sm:pt-3`}>Order In</dt>
                <dd className="flex flex-wrap gap-3 sm:col-span-9">
                  {visit.delivery.map((app) => (
                    <DeliveryBadge key={app.platform} platform={app.platform} href={app.href} />
                  ))}
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-6">
            <div
              data-anim="clip"
              data-clip-from="right"
              className="relative aspect-[4/3] h-full min-h-[320px] overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#121111] lg:aspect-auto"
            >
              <ContactMap
                label={`${brand.name}, ${visit.address.line1}, ${visit.address.line2}`}
                streets={visit.address.mapStreets}
              />
              <div className="absolute bottom-4 left-4 sm:bottom-5 sm:left-5">
                <ActionPill href={visit.address.mapsUrl} external>
                  {visit.directionsCta}
                </ActionPill>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
