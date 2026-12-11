import { RoundedBox } from '@react-three/drei';
import { useMats } from '../utils/sceneContext.js';
import { Box } from '../utils/primitives.jsx';
import { DIMS } from '../utils/animationConfig.js';

/** Textured concrete/composite top plate with small cyan status slots on two visible edges. */
export default function PavementSurface() {
  const m = useMats();
  const W = DIMS.plate;
  return (
    <group>
      <RoundedBox args={[W, DIMS.plateH, W]} radius={0.045} smoothness={3} material={m.concrete} castShadow receiveShadow dispose={null} />
      <Box p={[-0.7, -0.06, W / 2 + 0.004]} s={[0.5, 0.025, 0.012]} m={m.cyanGlow} receive={false} />
      <Box p={[W / 2 + 0.004, -0.06, 0.7]} s={[0.012, 0.025, 0.5]} m={m.cyanGlow} receive={false} />
    </group>
  );
}
