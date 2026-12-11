"use client";
import { useEffect, useRef } from "react";

/**
 * Screen one of the pitch page: the Urban Pulse control-centre dashboard (public/dashboard/), shown full-screen exactly as built.
 * Scrolling inside it works as normal; when it reaches the bottom (or the top) the wheel carries on scrolling the page,
 * so the dashboard and the sections below feel like one scroll. The pill at the bottom jumps straight to the technology.
 */
export default function PitchDashboard() {
  const frame = useRef<HTMLIFrameElement>(null);

  useEffect(() => {
    const f = frame.current;
    if (!f) return;
    let off = () => {};
    const hook = () => {
      off();
      const w = f.contentWindow;
      if (!w) return;
      const onWheel = (e: WheelEvent) => {
        const d = w.document.documentElement;
        const atBottom = w.scrollY + w.innerHeight >= d.scrollHeight - 2;
        const atTop = w.scrollY <= 0;
        if ((e.deltaY > 0 && atBottom) || (e.deltaY < 0 && atTop && window.scrollY > 0)) window.scrollBy({ top: e.deltaY });
      };
      w.addEventListener("wheel", onWheel, { passive: true });
      off = () => w.removeEventListener("wheel", onWheel);
    };
    f.addEventListener("load", hook);
    if (f.contentDocument?.readyState === "complete") hook();
    return () => {
      f.removeEventListener("load", hook);
      off();
    };
  }, []);

  return (
    <section id="pitch-dashboard" aria-label="Urban Pulse control centre" className="relative w-full" style={{ height: "100svh", background: "#40322b" }}>
      <iframe ref={frame} src="/dashboard/index.html" title="Urban Pulse control centre dashboard" className="absolute inset-0 h-full w-full border-0" />
      <button
        onClick={() => document.getElementById("inside")?.scrollIntoView({ behavior: "smooth" })}
        className="absolute bottom-5 left-1/2 z-10 -translate-x-1/2 rounded-full border border-black/20 bg-white/60 px-4 py-2 text-[11px] uppercase tracking-[0.22em] text-black/70 backdrop-blur-md transition hover:bg-white/90"
      >
        scroll · the technology behind it ↓
      </button>
    </section>
  );
}
