import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useMats } from '../utils/sceneContext.js';
import CircuitBoard from './CircuitBoard.jsx';
import { Box, Cyl, UNIT_CYL } from '../utils/primitives.jsx';

const COLS = [-0.8, -0.4, 0, 0.4, 0.8];
const ROWS = [-0.72, -0.24, 0.24, 0.72];

/** 5 × 4 array of piezoelectric discs (brass plate + ceramic) on the PCB. Instanced: 2 draw calls. */
export default function PiezoelectricLayer() {
  const m = useMats();
  const brass = useRef();
  const ceramic = useRef();
  const spots = useMemo(() => {
    const out = [];
    ROWS.forEach((z, r) => COLS.forEach((x) => out.push([x + (r % 2 ? 0.1 : -0.05), z])));
    return out;
  }, []);

  useLayoutEffect(() => {
    const d = new THREE.Object3D();
    spots.forEach(([x, z], i) => {
      d.position.set(x, 0.043, z);
      d.scale.set(0.14, 0.026, 0.14);
      d.updateMatrix();
      brass.current.setMatrixAt(i, d.matrix);
      d.position.set(x, 0.059, z);
      d.scale.set(0.095, 0.012, 0.095);
      d.updateMatrix();
      ceramic.current.setMatrixAt(i, d.matrix);
    });
    brass.current.instanceMatrix.needsUpdate = true;
    ceramic.current.instanceMatrix.needsUpdate = true;
  }, [spots]);

  return (
    <group>
      <CircuitBoard rows={ROWS} cols={COLS} />
      <instancedMesh ref={brass} args={[UNIT_CYL, m.brass, spots.length]} castShadow receiveShadow dispose={null} />
      {spots.map(([x, z], i) => (
        <group key={i} position={[x, 0.032, z]}>
          <Box p={[0.16, 0, 0]} s={[0.14, 0.006, 0.012]} m={m.copper} receive={false} />
          <Cyl p={[0.23, 0, 0]} rad={0.022} h={0.008} m={m.gold} receive={false} />
          <Cyl p={[0, 0.034, 0.0]} rad={0.012} h={0.012} m={m.gold} receive={false} />
        </group>
      ))}
      <instancedMesh ref={ceramic} args={[UNIT_CYL, m.ceramic, spots.length]} receiveShadow dispose={null} />
    </group>
  );
}
