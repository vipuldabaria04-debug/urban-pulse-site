"use client";
import ReactiveTile from "./ReactiveTile";
import { palette as c } from "@/lib/urban/palette";

/** "Try the tile": the interactive firmware model, as its own beat after the 3D breakdown. */
export default function TryTheTile() {
  return (
    <section aria-label="Try the tile" className="px-[5vw] py-[14vh]" style={{ color: c.ink }}>
      <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.3em]" style={{ color: c.teal }}>your turn</p>
      <h2 className="sans mb-10 max-w-[18ch] text-4xl font-semibold leading-[1.02] md:text-[5rem]">
        press the tile, <em className="serif font-normal" style={{ color: c.teal }}>see what the chip sees.</em>
      </h2>
      <div className="mx-auto h-[560px] max-w-[1100px] overflow-hidden rounded-[28px] border shadow-[0_24px_60px_rgba(35,21,14,.35)] sm:h-[520px]" style={{ borderColor: "rgba(255,246,233,.25)" }}>
        <ReactiveTile />
      </div>
    </section>
  );
}
