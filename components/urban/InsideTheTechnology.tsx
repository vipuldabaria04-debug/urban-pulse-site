"use client";

import UrbanPulseExploded from "./exploded/UrbanPulseExploded";
import { palette as colors } from "@/lib/urban/palette";

/**
 * The scroll-controlled 3D exploded view of the Urban Pulse prototype.
 *
 * Placement: straight after the dashboard; the visitor has seen the numbers, now they
 * see what is inside it.
 */
export default function InsideTheTechnology() {
  return (
    <div id="inside">
      <UrbanPulseExploded
        title="Inside the technology"
        subtitle="Explore the engineering architecture behind Urban Pulse. Scroll to uncover how mechanical compression is transformed into intelligent energy harvesting."
        scrollLength={400}
        config={{ look: { background: colors.brown, accent: colors.tealLight } }}
      />
    </div>
  );
}
