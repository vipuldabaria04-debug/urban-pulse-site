import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { SplitText } from "gsap/SplitText";
import { ScrambleTextPlugin } from "gsap/ScrambleTextPlugin";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";

// Only plugins this site actually uses are registered.
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollToPlugin, SplitText, ScrambleTextPlugin, DrawSVGPlugin);
}

export { gsap, useGSAP, ScrollTrigger, SplitText };

export const reduced = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Smooth anchor scroll (instant when the visitor prefers reduced motion). */
export function scrollToId(id: string, offset = 96) {
  const el = document.getElementById(id);
  if (!el) return;
  if (reduced()) {
    el.scrollIntoView();
    return;
  }
  gsap.to(window, { duration: 1.1, ease: "power3.inOut", scrollTo: { y: el, offsetY: offset } });
}
