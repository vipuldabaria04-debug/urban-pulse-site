import { useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/**
 * Pins `rootRef` and converts the scroll distance into ONE normalised value written to bus.current.target.
 * The 3D scene reads only that value, so scrolling up and down use exactly the same code path.
 * The pin is released automatically once the scroll distance has been consumed.
 */
export function useScrollProgress(rootRef, bus, { enabled, lengthVh }) {
  useLayoutEffect(() => {
    if (!enabled || !rootRef.current) return undefined;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: rootRef.current,
        start: 'top top',
        end: () => '+=' + Math.round(window.innerHeight * (lengthVh / 100)),
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          bus.current.target = self.progress;
        },
        onRefresh: (self) => {
          bus.current.target = self.progress;
        },
      });
    }, rootRef);
    // This pin adds `lengthVh` of scroll height. Triggers created earlier by sibling sections (and the
    // ones below this section) measured the page without it, so re-measure everything once, sorted.
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => {
      cancelAnimationFrame(raf);
      ctx.revert(); // kills the trigger and removes the pin spacer
      ScrollTrigger.refresh();
    };
  }, [rootRef, bus, enabled, lengthVh]);
}
