"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import gsap from "gsap";
import { restaurantConfig } from "@/data/restaurant";
import { ActionPill } from "@/components/ui/ActionPill";
import { EASE_IN_OUT, PLAY_ONCE, useScrollReveal } from "@/components/animations/useScrollReveal";

/**
 * Visit: oversized invitation, a ruled information sheet (address, contact,
 * hours) whose hairlines draw across as each row arrives, and a tall
 * photograph that wipes in from the side. Each plays once, never in reverse.
 */
export function VisitSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);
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

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(
        `${brand.name}, ${visit.address.line1}, ${visit.address.line2}`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.open(visit.address.mapsUrl, "_blank", "noopener,noreferrer");
    }
  };

  // Each row carries a hairline along its top edge, drawn as a 1px background.
  const rowClass =
    "grid grid-cols-1 gap-3 bg-[linear-gradient(rgba(255,255,255,0.12),rgba(255,255,255,0.12))] bg-[length:100%_1px] bg-no-repeat pt-10 sm:grid-cols-12 sm:gap-6";
  const rowLabel = "text-[0.65rem] font-medium uppercase tracking-[0.26em] text-[#E04448]";

  return (
    <section id="visit" ref={sectionRef} className="relative overflow-hidden bg-[#101010] py-28 sm:py-36 lg:py-44">
      <div className="container-x relative">
        <div className="grid grid-cols-1 gap-16 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-7">
            <h2
              data-anim="chars"
              className="font-serif text-[clamp(3.2rem,9vw,8.5rem)] font-medium leading-[0.92] tracking-[-0.035em] text-[#F5F0EC]"
            >
              Find Your <em className="text-[#E04448]">Table.</em>
            </h2>
            <p data-anim="fade" className="mt-8 max-w-lg text-base leading-relaxed text-[#A9A19C] sm:text-lg">
              {visit.subheadline}
            </p>

            <dl className="mt-12 space-y-10 sm:mt-14">
              <div
                data-anim="fade"
                data-visit-row
                className={rowClass}
              >
                <dt className={`${rowLabel} sm:col-span-3 sm:pt-2`}>Location</dt>
                <dd className="sm:col-span-9">
                  <a
                    href={visit.address.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-block font-serif text-[clamp(1.5rem,2.6vw,2.25rem)] leading-tight text-[#F5F0EC] transition-colors hover:text-[#E04448]"
                  >
                    {visit.address.line1}
                    <br />
                    <span className="text-[#A9A19C] transition-colors group-hover:text-[#E04448]">
                      {visit.address.line2}
                    </span>
                  </a>
                </dd>
              </div>

              <div
                data-anim="fade"
                data-visit-row
                className={rowClass}
              >
                <dt className={`${rowLabel} sm:col-span-3 sm:pt-2`}>Contact</dt>
                <dd className="flex flex-col gap-1 sm:col-span-9">
                  <a
                    href={visit.phone.href}
                    className="font-serif text-[clamp(1.5rem,2.6vw,2.25rem)] leading-tight text-[#F5F0EC] transition-colors hover:text-[#E04448]"
                  >
                    {visit.phone.display}
                  </a>
                  <a
                    href={visit.email.href}
                    className="break-all text-sm text-[#A9A19C] transition-colors hover:text-[#F5F0EC] sm:text-base"
                  >
                    {visit.email.display}
                  </a>
                </dd>
              </div>

              <div
                data-anim="fade"
                data-visit-row
                className={rowClass}
              >
                <dt className={`${rowLabel} sm:col-span-3 sm:pt-1.5`}>Hours</dt>
                <dd className="sm:col-span-9">
                  <ul className="space-y-3">
                    {visit.hours.map((slot) => (
                      <li
                        key={slot.days}
                        data-anim="fade"
                        className="flex items-baseline justify-between gap-6"
                      >
                        <span className="text-[#F5F0EC]">{slot.days}</span>
                        <span
                          className={`font-serif text-lg ${
                            slot.time === "Closed" ? "italic text-[#A9A19C]" : "text-[#F5F0EC]"
                          }`}
                        >
                          {slot.time}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-5 text-sm text-[#A9A19C]">{visit.valetNote}</p>
                </dd>
              </div>
            </dl>

            <div data-anim="fade" className="mt-10 flex flex-wrap items-center gap-3.5">
              <ActionPill href={visit.address.mapsUrl} external>
                {visit.directionsCta}
              </ActionPill>
              <button
                type="button"
                onClick={handleCopy}
                aria-live="polite"
                className="cursor-pointer text-xs font-medium uppercase tracking-[0.18em] text-[#A9A19C] transition-colors hover:text-[#F5F0EC]"
              >
                {copied ? "Copied" : "Copy Address"}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <div
                data-anim="clip"
                data-clip-from="right"
                className="relative aspect-[4/5] overflow-hidden rounded-[1.75rem] bg-[#191717] lg:aspect-[3/4]"
              >
                <div data-anim-inner className="absolute inset-0">
                  <div className="absolute -inset-y-[9%] inset-x-0">
                    <Image
                      src="/images/interior-counter.jpg"
                      alt="The stone counter and dining room lit for evening service"
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
