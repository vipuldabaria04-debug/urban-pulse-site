import { RoundedBox } from '@react-three/drei';
import { useMats } from '../utils/sceneContext.js';
import { Box, Cyl } from '../utils/primitives.jsx';
import { DIMS } from '../utils/animationConfig.js';

/** Green PCB substrate with mounting holes, copper edge traces, SMD parts, and glowing collector traces. */
export default function CircuitBoard({ rows, cols }) {
  const m = useMats();
  const S = DIMS.inner;
  const c = S / 2 - 0.12;
  return (
    <group>
      <RoundedBox args={[S, 0.06, S]} radius={0.012} smoothness={2} material={m.pcbGreen} castShadow receiveShadow dispose={null} />
      {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b]) => (
        <Cyl key={a + '_' + b} p={[a * c, 0.0, b * c]} rad={0.06} h={0.064} m={m.chip} />
      ))}
      {/* copper perimeter traces */}
      <Box p={[0, 0.031, S / 2 - 0.08]} s={[S - 0.4, 0.003, 0.014]} m={m.copper} receive={false} />
      <Box p={[0, 0.031, -S / 2 + 0.08]} s={[S - 0.4, 0.003, 0.014]} m={m.copper} receive={false} />
      {/* glowing collector traces: one per row + a vertical bus, exiting toward the controller */}
      {rows.map((z) => (
        <Box key={z} p={[0, 0.032, z]} s={[cols[cols.length - 1] - cols[0], 0.004, 0.016]} m={m.cyanGlow} receive={false} />
      ))}
      <Box p={[cols[0] - 0.22, 0.032, 0]} s={[0.016, 0.004, rows[rows.length - 1] - rows[0]]} m={m.cyanGlow} receive={false} />
      <Box p={[cols[cols.length - 1] + 0.22, 0.032, 0]} s={[0.016, 0.004, rows[rows.length - 1] - rows[0]]} m={m.cyanGlow} receive={false} />
      <Box p={[(cols[cols.length - 1] + 0.22 + S / 2) / 2, 0.032, -0.35]} s={[S / 2 - cols[cols.length - 1] - 0.22, 0.004, 0.016]} m={m.cyanGlow} receive={false} />
      {/* SMD parts */}
      {[[0.9, 0.95], [1.0, 0.95], [-0.95, -0.95], [0.5, -1.0]].map(([x, z], i) => (
        <Box key={i} p={[x, 0.04, z]} s={[0.07, 0.025, 0.04]} m={m.chip} />
      ))}
      <Box p={[0.95, 0.045, -0.9]} s={[0.16, 0.035, 0.16]} m={m.chip} />
    </group>
  );
}
