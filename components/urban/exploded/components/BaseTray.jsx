import { useMats } from '../utils/sceneContext.js';
import { Box, Cyl } from '../utils/primitives.jsx';
import { DIMS } from '../utils/animationConfig.js';

/** Structural base: textured polymer tray with perimeter walls, internal rib lattice, corner posts and a gold connector. */
export default function BaseTray() {
  const m = useMats();
  const W = DIMS.plate;
  const H = DIMS.baseH;
  const t = 0.16;
  const inner = W - 2 * t;
  const posts = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
  return (
    <group>
      <Box p={[0, -H / 2 + 0.05, 0]} s={[W, 0.1, W]} m={m.polymer} cast />
      {/* walls */}
      <Box p={[0, 0, W / 2 - t / 2]} s={[W, H, t]} m={m.polymer} cast />
      <Box p={[0, 0, -W / 2 + t / 2]} s={[W, H, t]} m={m.polymer} cast />
      <Box p={[W / 2 - t / 2, 0, 0]} s={[t, H, inner]} m={m.polymer} cast />
      <Box p={[-W / 2 + t / 2, 0, 0]} s={[t, H, inner]} m={m.polymer} cast />
      {/* rib lattice */}
      {[-0.5, 0.5].map((x) => (
        <Box key={'rx' + x} p={[x, -0.06, 0]} s={[0.07, H - 0.14, inner]} m={m.polymer} cast />
      ))}
      {[-0.5, 0.5].map((z) => (
        <Box key={'rz' + z} p={[0, -0.06, z]} s={[inner, H - 0.14, 0.07]} m={m.polymer} cast />
      ))}
      {/* corner posts and screws */}
      {posts.map(([a, b]) => (
        <group key={a + '_' + b} position={[a * (W / 2 - t - 0.08), 0, b * (W / 2 - t - 0.08)]}>
          <Cyl rad={0.1} h={H - 0.04} m={m.polymer} cast />
          <Cyl p={[0, H / 2 - 0.005, 0]} rad={0.04} h={0.015} m={m.steel} />
        </group>
      ))}
      {/* front vent recesses */}
      {[-0.55, 0.55].map((x) => (
        <Box key={'v' + x} p={[x, -0.02, W / 2 + 0.002]} s={[0.4, 0.22, 0.012]} m={m.chip} receive={false} />
      ))}
      {/* gold connector on the +X wall (feeds the side controller) */}
      <Cyl p={[W / 2 + 0.03, 0.0, -0.4]} rad={0.085} h={0.12} rot={[0, 0, Math.PI / 2]} m={m.gold} />
      <Cyl p={[W / 2 + 0.095, 0.0, -0.4]} rad={0.055} h={0.03} rot={[0, 0, Math.PI / 2]} m={m.chip} />
    </group>
  );
}
