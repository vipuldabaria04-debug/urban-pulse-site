// Single place where GSAP plugins are registered. Import { gsap, ... } from "@/lib/gsap" everywhere.
// (All plugins are free in gsap >= 3.13.)
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { SplitText } from "gsap/SplitText";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";
import { MotionPathPlugin } from "gsap/MotionPathPlugin";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(useGSAP, ScrollTrigger, DrawSVGPlugin, SplitText, Flip, CustomEase, MotionPathPlugin, ScrollToPlugin);

// Custom ease for the "zoom into the visor" moment: slow start, fast committed finish.
CustomEase.create("portal", "0.76,0,0.24,1");

export { gsap, useGSAP, ScrollTrigger, DrawSVGPlugin, SplitText, Flip, CustomEase, MotionPathPlugin, ScrollToPlugin };
