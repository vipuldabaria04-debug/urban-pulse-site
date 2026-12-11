"use client";
import { Awards } from "@/components/ui/award";
import { palette as c } from "@/lib/urban/palette";

/** The result, in one badge. */
export default function PitchWinner() {
  return (
    <section id="pitch-winner" aria-label="Electrothon 8.0 winner" className="flex flex-col items-center px-[5vw] py-[14vh] text-center" style={{ background: c.brown, color: c.cream }}>
      <p className="mb-6 text-[11px] uppercase tracking-[0.3em]" style={{ color: c.creamMute }}>where it was shown</p>
      <Awards variant="award" title="WINNER" subtitle="Electrothon 8.0" recipient="NIT Hamirpur" date="March 2026" level="gold" className="min-h-[400px] w-[min(92vw,460px)]" showIcon={false} />
      <p className="mt-6 max-w-[48ch] text-base leading-relaxed" style={{ color: c.creamMute }}>Urban Pulse was presented as a working prototype to the judges, and won.</p>
    </section>
  );
}
