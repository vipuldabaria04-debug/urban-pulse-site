"use client";
import { palette as c } from "@/lib/urban/palette";

export default function PitchEnd() {
  return (
    <section id="pitch-end" className="flex flex-col items-center gap-6 px-[5vw] py-[12vh] text-center" style={{ background: c.brownDeep, color: c.cream }}>
      <img src="/dashboard/assets/logo.png" alt="Urban Pulse — making road active" className="h-12 w-auto opacity-95" />
      <h2 className="sans text-4xl font-semibold leading-[1.05] md:text-[4.5rem]">
        making the road <em className="serif font-normal" style={{ color: c.tealLight }}>active.</em>
      </h2>
      <p className="text-[11px] uppercase tracking-[0.3em]" style={{ color: c.creamMute }}>thank you</p>
      <button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} className="mt-4 rounded-full border px-5 py-2 text-[11px] uppercase tracking-[0.22em] transition hover:bg-white/10" style={{ borderColor: "rgba(255,246,233,.3)", color: c.cream }}>
        back to the dashboard ↑
      </button>
    </section>
  );
}
