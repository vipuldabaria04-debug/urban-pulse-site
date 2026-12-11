import { useMemo } from 'react';
import { useMats } from '../utils/sceneContext.js';
import { Box } from '../utils/primitives.jsx';
import { DIMS } from '../utils/animationConfig.js';

/** Upper perforated metal-mesh film (sits just under the pavement plate). */
export function MeshFilm() {
  const m = useMats();
  const S = DIMS.inner;
  const e = 0.03;
  return (
    <group>
      <Box s={[S, 0.012, S]} m={m.meshFilm} cast />
      {/* frame */}
      <Box p={[0, 0, S / 2 - e / 2]} s={[S, 0.016, e]} m={m.steel} />
      <Box p={[0, 0, -S / 2 + e / 2]} s={[S, 0.016, e]} m={m.steel} />
      <Box p={[S / 2 - e / 2, 0, 0]} s={[e, 0.016, S - 2 * e]} m={m.steel} />
      <Box p={[-S / 2 + e / 2, 0, 0]} s={[e, 0.016, S - 2 * e]} m={m.steel} />
    </group>
  );
}

/** Lower tribo-electrode film: clear sheet with serpentine copper electrodes + a glowing collector bus. */
export function ElectrodeFilm() {
  const m = useMats();
  const S = DIMS.inner;
  const runs = useMemo(() => {
    const n = 9;
    const span = S - 0.36;
    return Array.from({ length: n }, (_, i) => -span / 2 + (span * i) / (n - 1));
  }, [S]);
  const step = (S - 0.36) / 8;
  return (
    <group>
      <Box s={[S, 0.01, S]} m={m.sheet} receive={false} />
      {runs.map((z, i) => (
        <group key={i}>
          <Box p={[0, 0.008, z]} s={[S - 0.4, 0.008, 0.055]} m={m.copper} />
          {i < runs.length - 1 && (
            <Box p={[i % 2 ? -(S - 0.4) / 2 : (S - 0.4) / 2, 0.008, z + step / 2]} s={[0.055, 0.008, step]} m={m.copper} />
          )}
        </group>
      ))}
      <Box p={[0, 0.014, 0]} s={[S - 0.5, 0.004, 0.012]} m={m.cyanGlow} receive={false} />
      <Box p={[S / 2 - 0.08, 0.014, 0.35]} s={[0.16, 0.004, 0.012]} m={m.amberGlow} receive={false} />
    </group>
  );
}
