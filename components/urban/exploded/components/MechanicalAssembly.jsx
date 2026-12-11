import { RoundedBox } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useMats, useScene } from '../utils/sceneContext.js';
import { Box, Cyl } from '../utils/primitives.jsx';
import { DIMS } from '../utils/animationConfig.js';

/** Clear acrylic spacer plate. */
export function AcrylicPlate() {
  const m = useMats();
  const S = DIMS.inner;
  return (
    <group>
      <RoundedBox args={[S, 0.1, S]} radius={0.02} smoothness={2} material={m.acrylic} dispose={null} />
      {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b], i) => (
        <Cyl key={i} p={[a * 0.95, 0.052, b * 0.95]} rad={0.05} h={0.01} m={m.steel} />
      ))}
    </group>
  );
}

/** Steel support plate with corner brackets, rotor disc and battery pack (both toggleable via config.show). */
export function SupportPlate() {
  const m = useMats();
  const { cfg } = useScene();
  const S = DIMS.support;
  const c = 0.95;
  return (
    <group>
      <RoundedBox args={[S, 0.08, S]} radius={0.015} smoothness={2} material={m.steel} castShadow receiveShadow dispose={null} />
      {[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([a, b], i) => (
        <Box key={a + '_' + b} p={[a * c, 0.05, b * c]} s={[0.3, 0.02, 0.3]} m={m.darkSteel} cast />
      ))}
      {cfg.show.rotorDisc && (
        <group position={[0, 0.04, 0]}>
          <Cyl p={[0, 0.045, 0]} rad={0.5} h={0.09} m={m.chip} cast />
          <mesh position={[0, 0.095, 0]} rotation={[Math.PI / 2, 0, 0]} material={m.copper} dispose={null}>
            <torusGeometry args={[0.42, 0.018, 10, 48]} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <group key={i} rotation={[0, (i * Math.PI) / 3, 0]}>
              <Box p={[0, 0.1, 0.22]} s={[0.05, 0.02, 0.3]} m={m.darkSteel} />
            </group>
          ))}
          <Cyl p={[0, 0.1, 0]} rad={0.12} h={0.12} m={m.steel} cast />
        </group>
      )}
      {cfg.show.batteries &&
        [-0.76, 0.76].map((z) => (
          <group key={z} position={[0, 0.04, z]}>
            <Box p={[0, 0.025, 0]} s={[0.9, 0.05, 0.28]} m={m.polymer} cast />
            <Cyl p={[0, 0.16, 0]} rad={0.11} h={0.8} rot={[0, 0, Math.PI / 2]} m={m.battery} cast />
            {[-0.41, 0.41].map((x) => (
              <Cyl key={x} p={[x, 0.16, 0]} rad={0.085} h={0.03} rot={[0, 0, Math.PI / 2]} m={m.steel} />
            ))}
            <Box p={[0.48, 0.1, 0]} s={[0.1, 0.02, 0.02]} m={m.wireRed} />
          </group>
        ))}
    </group>
  );
}

const COIL = { turns: 6, seg: 14, radius: 0.12, height: 0.27, wire: 0.02 };

/** Four compression springs on rods with washers and nuts. The 'coils' group is what the scene compresses. */
export function SpringSet() {
  const m = useMats();
  const geo = useMemo(() => {
    const pts = [];
    const n = COIL.turns * COIL.seg;
    for (let i = 0; i <= n; i++) {
      const a = (i / COIL.seg) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * COIL.radius, (i / n) * COIL.height, Math.sin(a) * COIL.radius));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 2, COIL.wire, 8, false);
  }, []);
  useEffect(() => () => geo.dispose(), [geo]);
  const corners = [[0.95, 0.95], [0.95, -0.95], [-0.95, 0.95], [-0.95, -0.95]];
  return (
    <group>
      <group name="coils" position={[0, 0.03, 0]}>
        {corners.map(([x, z]) => (
          <mesh key={x + '_' + z} geometry={geo} material={m.steel} position={[x, 0, z]} castShadow receiveShadow dispose={null} />
        ))}
      </group>
      {corners.map(([x, z]) => (
        <group key={'r' + x + z} position={[x, 0, z]}>
          <Cyl p={[0, 0.015, 0]} rad={0.115} h={0.03} m={m.darkSteel} cast />
          <Cyl p={[0, 0.17, 0]} rad={0.035} h={0.34} m={m.steel} cast />
          <Cyl p={[0, 0.31, 0]} rad={0.075} h={0.05} hex m={m.steel} cast />
        </group>
      ))}
    </group>
  );
}
