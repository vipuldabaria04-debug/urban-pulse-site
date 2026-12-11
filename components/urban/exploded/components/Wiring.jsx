import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { useScene } from '../utils/sceneContext.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);

/**
 * Two glowing cables (cyan = piezo output, amber = tribo output) from the layer edges to the controller.
 * Endpoints are recomputed from the layers' current positions, so the wires follow every layer exactly and
 * return to the same path when assembled. Geometry is rebuilt only when an endpoint actually moved.
 */
const Wiring = forwardRef(function Wiring(_, ref) {
  const { cfg, refs, mats } = useScene();
  const cyan = useRef();
  const amber = useRef();
  const lastKey = useRef('');
  const curves = useRef({
    a: new THREE.CubicBezierCurve3(V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)),
    b: new THREE.CubicBezierCurve3(V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)),
  });

  const rebuild = (mesh, curve, from, to, port) => {
    curve.v0.copy(from);
    curve.v1.set(from.x + 0.6, from.y - 0.04, from.z);
    curve.v2.set(to.x - 0.6, to.y + 0.05, to.z);
    curve.v3.copy(to);
    const old = mesh.geometry;
    mesh.geometry = new THREE.TubeGeometry(curve, 48, cfg.wiring.radius, 8, false);
    if (old && old.dispose) old.dispose();
    void port;
  };

  useImperativeHandle(ref, () => ({
    update() {
      const pcb = refs.pcb;
      const tribo = refs.tribo;
      const ctrl = refs.controller;
      if (!pcb || !tribo || !ctrl || !cyan.current || !amber.current) return;
      const key = [pcb.position.y, tribo.position.y, ctrl.position.x, ctrl.position.y].map((n) => n.toFixed(4)).join('|');
      if (key === lastKey.current) return;
      lastKey.current = key;
      const w = cfg.wiring;
      const px = ctrl.position.x + w.portX;
      const py = ctrl.position.y + (refs.power ? refs.power.position.y : 0.14) + 0.02;
      rebuild(cyan.current, curves.current.a, V(w.pcbEdgeX, pcb.position.y + 0.035, -0.35), V(px, py, -0.2));
      rebuild(amber.current, curves.current.b, V(w.pcbEdgeX - 0.02, tribo.position.y + 0.02, 0.35), V(px, py, 0.2));
    },
  }));

  useEffect(
    () => () => {
      cyan.current?.geometry?.dispose();
      amber.current?.geometry?.dispose();
    },
    []
  );

  if (!cfg.show.wires) return null;
  return (
    <>
      <mesh ref={cyan} material={mats.cyanWire} frustumCulled={false} dispose={null} />
      <mesh ref={amber} material={mats.amberWire} frustumCulled={false} dispose={null} />
    </>
  );
});

export default Wiring;
