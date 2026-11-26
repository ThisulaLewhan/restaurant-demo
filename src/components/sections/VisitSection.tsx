"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import {
  Check,
  Clock,
  Copy,
  Mail,
  MapPin,
  Phone,
} from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { restaurantConfig } from "@/data/restaurant";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ActionPill } from "@/components/ui/ActionPill";
import { SocialIcon } from "@/components/ui/SocialIcons";

gsap.registerPlugin(ScrollTrigger);

/**
 * Visitor information section featuring location, direct contact,
 * evening service hours, and directions.
 */
export function VisitSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [copied, setCopied] = useState(false);

  const { visit } = restaurantConfig;

  const handleCopyContact = async () => {
    try {
      await navigator.clipboard.writeText(
        `${restaurantConfig.brand.name} — ${visit.address.line1}, ${visit.address.line2} | ${visit.phone.display}`
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      window.location.href = visit.email.href;
    }
  };

  useGSAP(
    () => {
      const section = sectionRef.current;
      if (!section) return;

      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap.from(
        section.querySelectorAll(
          "[data-reveal='eyebrow'], [data-reveal='heading'], [data-reveal='copy']"
        ),
        {
          y: 20,
          opacity: 0,
          duration: 0.6,
          stagger: 0.07,
          ease: "power2.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: section,
            start: "top 86%",
            once: true,
          },
        }
      );

      gsap.from("[data-visit-card]", {
        y: 20,
        opacity: 0,
        duration: 0.6,
        stagger: 0.08,
        ease: "power2.out",
        clearProps: "transform,opacity",
        scrollTrigger: {
          trigger: "[data-visit-grid]",
          start: "top 88%",
          once: true,
        },
      });
    },
    { scope: sectionRef }
  );

  return (
    <section
      id="visit"
      ref={sectionRef}
      className="relative bg-[#101010] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
        <div className="overflow-hidden rounded-3xl border border-white/10 bg-[#191717]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Visual Side */}
            <div className="relative min-h-[260px] overflow-hidden lg:col-span-5 lg:min-h-[480px]">
              <Image
                src="/images/terrace-evening.jpg"
                alt="Evening ambiance on The Terrace"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover object-center"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#191717] via-[#191717]/30 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-[#191717]/35 lg:to-[#191717]"
              />
            </div>

            {/* Visitor Details */}
            <div className="p-7 sm:p-10 lg:col-span-7 lg:p-12">
              <SectionHeading
                eyebrow={visit.eyebrow}
                title={visit.headline}
                subtitle={visit.subheadline}
              />

              <p className="mt-4 text-xs text-[#A9A19C]">
                {visit.valetNote}
              </p>

              {/* Details Grid */}
              <div
                data-visit-grid
                className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2"
              >
                {/* Address */}
                <div
                  data-visit-card
                  className="rounded-2xl border border-white/10 bg-[#202020] p-5"
                >
                  <div className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[#E04448]">
                    <MapPin className="h-4 w-4" />
                    <span>Location</span>
                  </div>
                  <p className="mt-3 text-sm font-medium text-[#F5F0EC]">
                    {visit.address.line1}
                  </p>
                  <p className="mt-1 text-sm text-[#A9A19C]">
                    {visit.address.line2}
                  </p>
                </div>

                {/* Contact */}
                <div
                  data-visit-card
                  className="rounded-2xl border border-white/10 bg-[#202020] p-5"
                >
                  <div className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[#E04448]">
                    <Phone className="h-4 w-4" />
                    <span>Direct Contact</span>
                  </div>
                  <a
                    href={visit.phone.href}
                    className="mt-3 block text-sm font-medium text-[#F5F0EC] transition-colors hover:text-[#E04448]"
                  >
                    {visit.phone.display}
                  </a>
                  <a
                    href={visit.email.href}
                    className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#A9A19C] transition-colors hover:text-[#F5F0EC]"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    <span>{visit.email.display}</span>
                  </a>
                </div>

                {/* Hours */}
                <div
                  data-visit-card
                  className="rounded-2xl border border-white/10 bg-[#202020] p-5 sm:col-span-2"
                >
                  <div className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.2em] text-[#E04448]">
                    <Clock className="h-4 w-4" />
                    <span>Opening Hours</span>
                  </div>
                  <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {visit.hours.map((slot) => (
                      <div
                        key={slot.days}
                        className="rounded-xl border border-white/[0.06] bg-[#191717] px-3.5 py-2.5"
                      >
                        <p className="text-xs font-medium text-[#F5F0EC]">
                          {slot.days}
                        </p>
                        <p className="mt-0.5 text-xs text-[#A9A19C]">
                          {slot.time}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Actions & Social Links */}
              <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-7">
                <div className="flex flex-wrap items-center gap-3.5">
                  <ActionPill href={visit.address.mapsUrl} external>
                    {visit.directionsCta}
                  </ActionPill>
                  <ActionPill href={visit.email.href} variant="secondary">
                    {visit.contactCta}
                  </ActionPill>
                  <button
                    type="button"
                    onClick={handleCopyContact}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#202020] px-4 py-2.5 text-xs text-[#A9A19C] transition-colors hover:border-white/25 hover:text-[#F5F0EC] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-[#E04448]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy Address</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2.5">
                  {visit.socials.map((social) => (
                    <a
                      key={social.platform}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-[#202020] text-[#A9A19C] transition-colors duration-200 hover:border-[#B32632] hover:text-[#F5F0EC]"
                    >
                      <SocialIcon platform={social.platform} className="h-4 w-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
