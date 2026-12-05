"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { restaurantConfig } from "@/data/restaurant";
import { ActionPill } from "@/components/ui/ActionPill";

/**
 * Sticky editorial navigation bar. Transparent over the hero and smoothly
 * transitions to a dark frosted backdrop upon scrolling.
 */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeHash, setActiveHash] = useState("#home");
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const sectionIds = restaurantConfig.navigation.links.map((l) =>
      l.href.replace("#", "")
    );
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              setActiveHash(`#${id}`);
            }
          });
        },
        { rootMargin: "-35% 0px -55% 0px" }
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach((obs) => obs.disconnect());
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", onKeyDown);
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileOpen]);

  useGSAP(
    () => {
      if (!mobileOpen || !drawerRef.current) return;
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      gsap.fromTo(
        drawerRef.current.querySelectorAll("[data-mobile-item]"),
        { y: 14, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.35,
          stagger: 0.04,
          ease: "power2.out",
          clearProps: "transform,opacity",
        }
      );
    },
    { dependencies: [mobileOpen] }
  );

  return (
    <header
      // With the menu open the bar turns solid (no hero showing through) and drops
      // its backdrop blur, which would otherwise pin the fixed drawer to the bar.
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        mobileOpen
          ? "border-b border-white/10 bg-[#101010] py-3.5"
          : scrolled
          ? "border-b border-white/10 bg-[#101010]/92 py-3.5 backdrop-blur-md shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
          : "border-b border-transparent bg-gradient-to-b from-[#101010]/85 to-transparent py-5"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-5 sm:px-8 lg:px-10">
        {/* Brand Identity */}
        <a
          href="#home"
          className="font-serif text-xl font-semibold tracking-[0.18em] text-[#F5F0EC] transition-colors hover:text-[#E04448] sm:text-2xl"
          aria-label={`${restaurantConfig.brand.name} — Back to top`}
        >
          {restaurantConfig.brand.name}
        </a>

        {/* Desktop Links */}
        <nav aria-label="Primary Navigation" className="hidden items-center gap-7 lg:flex">
          {restaurantConfig.navigation.links.map((link) => {
            const isActive = activeHash === link.href;
            return (
              <a
                key={link.href}
                href={link.href}
                className={`group relative py-1 text-xs font-medium uppercase tracking-[0.16em] transition-colors duration-200 ${
                  isActive ? "text-[#F5F0EC]" : "text-[#A9A19C] hover:text-[#F5F0EC]"
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute bottom-0 left-0 h-px bg-[#E04448] transition-all duration-300 ${
                    isActive ? "w-full" : "w-0 group-hover:w-full"
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Desktop Highlighted CTA + Mobile Trigger */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <ActionPill href={restaurantConfig.navigation.ctaHref} size="sm">
              {restaurantConfig.navigation.ctaLabel}
            </ActionPill>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#191717]/90 text-[#F5F0EC] transition-colors hover:border-[#E04448]/60 lg:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Navigation Drawer */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          ref={drawerRef}
          className="fixed inset-x-0 top-[68px] bottom-0 z-40 flex flex-col justify-between overflow-y-auto overscroll-contain bg-[#101010] px-6 py-8 lg:hidden"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-2">
            {restaurantConfig.navigation.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                data-mobile-item
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-between border-b border-white/10 py-4 font-serif text-3xl text-[#F5F0EC] transition-colors hover:text-[#E04448]"
              >
                <span>{link.label}</span>
                <span className="text-xs font-sans uppercase tracking-[0.2em] text-[#A9A19C]">
                  Explore
                </span>
              </a>
            ))}
          </nav>

          <div data-mobile-item className="flex flex-col gap-5 pt-8">
            <p className="text-sm leading-relaxed text-[#A9A19C]">
              {restaurantConfig.brand.shortDescription}
            </p>
            <ActionPill
              href={restaurantConfig.navigation.ctaHref}
              onClick={() => setMobileOpen(false)}
              className="w-full"
            >
              {restaurantConfig.navigation.ctaLabel}
            </ActionPill>
          </div>
        </div>
      )}
    </header>
  );
}
