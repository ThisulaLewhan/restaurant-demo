"use client";

import { useRef } from "react";
import gsap from "gsap";
import { SplitText } from "gsap/SplitText";
import { restaurantConfig } from "@/data/restaurant";
import { SocialIcon } from "@/components/ui/SocialIcons";
import { PLAY_ONCE, useScrollReveal } from "@/components/animations/useScrollReveal";

/**
 * Footer: closing navigation and contact columns above an oversized
 * wordmark whose letters rise in when the page bottoms out.
 */
export function Footer() {
  const footerRef = useRef<HTMLElement>(null);
  const { brand, navigation, visit, footer } = restaurantConfig;

  useScrollReveal(footerRef, (root) => {
    const mark = root.querySelector<HTMLElement>("[data-wordmark]");
    if (!mark) return;
    const split = SplitText.create(mark, {
      type: "chars",
      mask: "chars",
      onSplit: (self) =>
        gsap.from(self.chars, {
          yPercent: 100,
          duration: 1.3,
          stagger: 0.04,
          ease: "expo.out",
          scrollTrigger: { trigger: mark, start: "top 98%", toggleActions: PLAY_ONCE },
        }),
    });
    return () => split.revert();
  });

  return (
    <footer ref={footerRef} className="relative overflow-hidden bg-[#0c0b0b] pt-20 text-sm text-[#A9A19C] sm:pt-28">
      <div className="container-x">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p data-anim="fade" className="max-w-sm font-serif text-2xl leading-snug text-[#F5F0EC] sm:text-3xl">
              {footer.note}
            </p>
            <div data-anim="fade" className="mt-8 flex items-center gap-2.5">
              {visit.socials.map((social) => (
                <a
                  key={social.platform}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/12 text-[#A9A19C] transition-colors duration-300 hover:border-[#B32632] hover:bg-[#B32632] hover:text-[#F5F0EC]"
                >
                  <SocialIcon platform={social.platform} className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
            <p data-anim="fade" className="text-[0.65rem] font-medium uppercase tracking-[0.26em] text-[#F5F0EC]">
              Explore
            </p>
            <ul className="mt-5 space-y-3">
              {navigation.links.map((link) => (
                <li key={link.href} data-anim="fade">
                  <a href={link.href} className="transition-colors hover:text-[#F5F0EC]">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p data-anim="fade" className="text-[0.65rem] font-medium uppercase tracking-[0.26em] text-[#F5F0EC]">
              Contact
            </p>
            <div data-anim="fade" className="mt-5 space-y-2">
              <p>{visit.address.line1}</p>
              <p>{visit.address.line2}</p>
              <p className="pt-2">
                <a href={visit.phone.href} className="text-[#F5F0EC] transition-colors hover:text-[#E04448]">
                  {visit.phone.display}
                </a>
              </p>
              <p>
                <a href={visit.email.href} className="break-all transition-colors hover:text-[#F5F0EC]">
                  {visit.email.display}
                </a>
              </p>
            </div>
          </div>
        </div>

        <p className="mt-16 text-xs text-[#A9A19C]/80">
          &copy; {footer.copyrightOwner}. All rights reserved.
        </p>
      </div>

      <p
        data-wordmark
        aria-hidden="true"
        className="mt-10 select-none whitespace-nowrap pb-[1.5vw] text-center font-serif text-[12.4vw] font-semibold leading-[0.9] tracking-[-0.02em] text-[#F5F0EC]/[0.06]"
      >
        {brand.name}
      </p>
    </footer>
  );
}
