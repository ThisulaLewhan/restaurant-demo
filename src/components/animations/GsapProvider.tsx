"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Registers GSAP ScrollTrigger globally on the client and ensures trigger
 * positions refresh once web fonts and initial media settle.
 */
export function GsapProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    ScrollTrigger.config({
      ignoreMobileResize: true,
    });

    const refresh = () => ScrollTrigger.refresh();

    if (typeof document !== "undefined" && "fonts" in document) {
      document.fonts.ready.then(refresh).catch(() => {});
    }

    const timer = window.setTimeout(refresh, 350);
    window.addEventListener("load", refresh);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("load", refresh);
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return <>{children}</>;
}
