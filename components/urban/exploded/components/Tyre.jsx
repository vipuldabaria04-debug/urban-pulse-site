import { useMemo } from 'react';
import * as THREE from 'three';
import { useMats } from '../utils/sceneContext.js';
import { Box, Cyl } from '../utils/primitives.jsx';

// Tyre cross-section (radius, axial offset) revolved around the axle. Outer radius 0.96.
const PROFILE = [
  [0.56, -0.1], [0.58, -0.3], [0.66, -0.355], [0.8, -0.36], [0.9, -0.335], [0.945, -0.27], [0.96, -0.15],
  [0.962, 0], [0.96, 0.15], [0.945, 0.27], [0.9, 0.335], [0.8, 0.36], [0.66, 0.355], [0.58, 0.3], [0.56, 0.1],
].map(([x, y]) => new THREE.Vector2(x, y));

export default function Tyre() {
  const m = useMats();
  const spokes = useMemo(() => [0, 1, 2, 3, 4].map((i) => (i * Math.PI * 2) / 5), []);
  return (
    // Axle along Z: the rim face points toward the camera side.
    <group rotation={[Math.PI / 2, 0, 0]}>
      <mesh material={m.rubber} castShadow receiveShadow dispose={null}>
        <latheGeometry args={[PROFILE, 96]} />
      </mesh>
      {/* Rim barrel */}
      <mesh material={m.aluminum} receiveShadow dispose={null}>
        <cylinderGeometry args={[0.6, 0.6, 0.56, 56, 1, true]} />
      </mesh>
      {/* Dished face, spokes, hub and lug nuts */}
      <group position={[0, 0.2, 0]}>
        <Cyl rad={0.58} h={0.03} m={m.darkSteel} cast />
        {spokes.map((a) => (
          <group key={a} rotation={[0, a, 0]}>
            <Box p={[0, 0.02, 0.3]} s={[0.1, 0.05, 0.5]} m={m.aluminum} cast />
          </group>
        ))}
        <Cyl p={[0, 0.03, 0]} rad={0.13} h={0.07} m={m.aluminum} />
        {spokes.map((a) => (
          <Cyl key={'n' + a} p={[Math.sin(a) * 0.2, 0.05, Math.cos(a) * 0.2]} rad={0.018} h={0.03} m={m.steel} />
        ))}
      </group>
    </group>
  );
}
