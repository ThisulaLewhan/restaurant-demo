"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * Registers GSAP ScrollTrigger globally on the client and refreshes trigger
 * positions once web fonts, images and late layout shifts settle. Individual
 * sections own (and revert) their triggers through useGSAP contexts.
 */
export function GsapProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });

    let frame = 0;
    const refresh = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    };

    document.fonts?.ready.then(refresh).catch(() => {});
    const timer = window.setTimeout(refresh, 350);
    window.addEventListener("load", refresh);

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      window.removeEventListener("load", refresh);
    };
  }, []);

  return <>{children}</>;
}
