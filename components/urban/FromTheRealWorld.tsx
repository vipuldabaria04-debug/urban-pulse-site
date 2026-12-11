"use client";
import { palette as c } from "@/lib/urban/palette";

/** Two pictures from the pitch deck: the real wooden prototype, and the idea at a junction. */
export default function FromTheRealWorld() {
  const glass = { background: "rgba(250,242,232,.46)", border: "1px solid rgba(74,49,33,.18)", backdropFilter: "blur(14px) saturate(1.3)" } as const;
  return (
    <section id="pitch-real" aria-label="The prototype and the idea" className="px-[5vw] py-[14vh]" style={{ color: c.ink }}>
      <p className="mb-4 text-[11px] font-semibold uppercase tracking-[0.3em]" style={{ color: c.teal }}>from the pitch</p>
      <h2 className="sans mb-12 max-w-[20ch] text-4xl font-semibold leading-[1.02] md:text-[4.5rem]">
        built by hand, <em className="serif font-normal" style={{ color: c.teal }}>meant for every junction.</em>
      </h2>
      <div className="mx-auto grid max-w-[1200px] items-stretch gap-6 md:grid-cols-[1.35fr_1fr]">
        <figure className="m-0 overflow-hidden rounded-[28px] p-3" style={glass}>
          <img src="/images/pitch/prototype.jpg" alt="The wooden Urban Pulse prototype with its ring of piezo discs and wiring" className="h-full max-h-[560px] w-full rounded-[20px] object-cover" loading="lazy" />
          <figcaption className="px-3 pb-2 pt-3 text-sm" style={{ color: c.ink }}>The working prototype: piezo discs wired on a wooden base, with the spring-loaded top plate beside it.</figcaption>
        </figure>
        <figure className="m-0 overflow-hidden rounded-[28px] p-3" style={glass}>
          <img src="/images/pitch/smart-junction.jpg" alt="Illustration of Urban Pulse tiles at a junction warning a speeding car to slow down" className="h-full max-h-[560px] w-full rounded-[20px] object-cover object-top" loading="lazy" />
          <figcaption className="px-3 pb-2 pt-3 text-sm" style={{ color: c.ink }}>The idea at a junction: tiles harvest energy, sense speed, and warn the driver to slow down. Illustration.</figcaption>
        </figure>
      </div>
    </section>
  );
}
