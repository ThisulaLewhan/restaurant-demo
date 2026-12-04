"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Hairline along the top edge of the window that fills as the page is read. */
export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const bar = barRef.current;
    if (!bar) return;
    const setScale = gsap.quickSetter(bar, "scaleX");
    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: (self) => setScale(self.progress),
      onRefresh: (self) => setScale(self.progress),
    });
    return () => trigger.kill();
  });

  return (
    <div
      ref={barRef}
      style={{ transform: "scaleX(0)" }}
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-px origin-left bg-[#F5F0EC]/25"
    />
  );
}
