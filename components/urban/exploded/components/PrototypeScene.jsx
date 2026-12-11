import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, MeshReflectorMaterial } from '@react-three/drei';
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
import * as THREE from 'three';
import { SceneContext } from '../utils/sceneContext.js';
import { createMaterials } from '../utils/materials.js';
import { disposeShared } from '../utils/primitives.jsx';
import { clamp01, layerT, smoothstep } from '../utils/animationConfig.js';
import Layer from './Layer.jsx';
import BaseTray from './BaseTray.jsx';
import PiezoelectricLayer from './PiezoelectricLayer.jsx';
import { ElectrodeFilm, MeshFilm } from './TriboFilms.jsx';
import { AcrylicPlate, SupportPlate, SpringSet } from './MechanicalAssembly.jsx';
import PavementSurface from './PavementSurface.jsx';
import Tyre from './Tyre.jsx';
import Controller from './Controller.jsx';
import Wiring from './Wiring.jsx';

const rad = THREE.MathUtils.degToRad;

/**
 * The whole 3D scene. ONE input drives everything: bus.current.target (scroll progress 0..1).
 * Each frame: damp progress → a → per-layer t → positions, glow, camera and label anchors.
 * No React state is touched per frame.
 */
export default function PrototypeScene({ cfg, bus, reduced }) {
  const { mats, dispose } = useMemo(() => createMaterials(cfg.materials), [cfg]);
  const refs = bus.current.layerRefs;
  const ctx = useMemo(() => ({ cfg, refs, mats }), [cfg, refs, mats]);
  const wires = useRef();
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const cam = useMemo(() => ({ pos: new THREE.Vector3(), tgt: new THREE.Vector3() }), []);

  useEffect(
    () => () => {
      dispose();
      disposeShared();
    },
    [dispose]
  );

  useFrame((state, delta) => {
    const b = bus.current;
    const dt = Math.min(delta, 0.05);
    const target = b.override !== undefined ? clamp01(b.override) : b.target;

    // Smooth follow; snap when close so progress 0 / 1 are reached exactly.
    if (reduced) b.progress = target;
    else {
      b.progress = THREE.MathUtils.damp(b.progress, target, cfg.scroll.damping, dt);
      if (Math.abs(b.progress - target) < 1e-4) b.progress = target;
    }
    const a = clamp01(b.progress / cfg.scroll.animEnd);
    b.a = a;
    if (b.onProgress && b.lastReported !== b.progress) {
      b.lastReported = b.progress;
      b.onProgress(b.progress);
    }

    // 1. Layers: position = assembled + explode * t (pure function of scroll)
    for (const id in cfg.layers) {
      const L = cfg.layers[id];
      const g = refs[id];
      if (!g) continue;
      const t = layerT(a, L.range);
      g.position.set(L.assembled[0] + L.explode[0] * t, L.assembled[1] + L.explode[1] * t, L.assembled[2] + L.explode[2] * t);
      if (L.compress) {
        const o = g.getObjectByName(L.compress.target);
        if (o) o.scale.y = L.compress.from + (1 - L.compress.from) * t;
      }
    }

    // 2. Energy glow
    const e = smoothstep(cfg.glow.from, cfg.glow.to, a);
    const pulse = reduced ? 0 : (Math.sin(state.clock.elapsedTime * 2.4) * 0.5 + 0.5) * 0.35 * (0.3 + e);
    const I = cfg.glow.idle + cfg.glow.peak * e + pulse;
    mats.cyanGlow.emissiveIntensity = I;
    mats.amberGlow.emissiveIntensity = I * 0.9;
    mats.cyanWire.emissiveIntensity = 0.5 + I;
    mats.amberWire.emissiveIntensity = 0.5 + I * 0.9;

    // 3. Wires follow the layers
    wires.current?.update();

    // 4. Camera (fixed composition; slow pull-back so the full stack always fits)
    const { start, end, fov, reqWidth } = cfg.camera;
    const k = smoothstep(0, 1, a);
    const mix = (x, y) => x + (y - x) * k;
    const aspect = state.size.width / state.size.height;
    const dist0 = mix(start.distance, end.distance);
    const visW = 2 * Math.tan(rad(fov) / 2) * dist0 * aspect;
    const dist = dist0 * Math.max(1, mix(reqWidth[0], reqWidth[1]) / visW);
    const az = rad(mix(start.azimuth, end.azimuth));
    const el = rad(mix(start.elevation, end.elevation));
    cam.tgt.set(mix(start.target[0], end.target[0]), mix(start.target[1], end.target[1]), mix(start.target[2], end.target[2]));
    cam.pos.set(cam.tgt.x + dist * Math.cos(el) * Math.sin(az), cam.tgt.y + dist * Math.sin(el), cam.tgt.z + dist * Math.cos(el) * Math.cos(az));
    state.camera.position.copy(cam.pos);
    state.camera.lookAt(cam.tgt);
    state.camera.updateMatrixWorld();

    // 5. Project label anchors to screen space for the DOM overlay
    cfg.labels.forEach((l, i) => {
      const g = refs[l.layer];
      if (!g) {
        b.anchors[i] = null;
        return;
      }
      g.updateWorldMatrix(true, false);
      tmp.set(l.anchor[0], l.anchor[1], l.anchor[2]);
      g.localToWorld(tmp);
      tmp.project(state.camera);
      const an = b.anchors[i] || (b.anchors[i] = { x: 0, y: 0 });
      an.x = (tmp.x * 0.5 + 0.5) * state.size.width;
      an.y = (-tmp.y * 0.5 + 0.5) * state.size.height;
    });
  });

  return (
    <SceneContext.Provider value={ctx}>
      <color attach="background" args={[cfg.look.background]} />
      <fog attach="fog" args={[cfg.look.background, 30, 62]} />

      {/* Studio lighting */}
      <ambientLight intensity={0.22} />
      <directionalLight
        position={[7, 16, 9]}
        intensity={2.3}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-9}
        shadow-camera-right={9}
        shadow-camera-top={14}
        shadow-camera-bottom={-3}
        shadow-camera-near={2}
        shadow-camera-far={45}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <directionalLight position={[-9, 5, -7]} intensity={0.7} color="#6fe6ff" />
      <directionalLight position={[0, 6, -12]} intensity={0.9} color="#dff6ff" />
      <Environment frames={1} resolution={256}>
        <Lightformer form="rect" intensity={4.5} position={[0, 9, 5]} rotation-x={Math.PI / 2} scale={[14, 9, 1]} />
        <Lightformer form="rect" intensity={2.4} position={[5, 4, 9]} scale={[10, 3, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#bdefff" position={[0, 5, -9]} scale={6} />
        <Lightformer form="rect" intensity={1.6} position={[-8, 3, 4]} rotation-y={Math.PI / 2} scale={[8, 6, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#7fe9ff" position={[8, 2, -4]} rotation-y={-Math.PI / 2} scale={[8, 4, 1]} />
      </Environment>

      {/* Glossy studio floor (reflects the stack) + soft contact shadow */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.002} receiveShadow>
        <circleGeometry args={[32, 64]} />
        <MeshReflectorMaterial
          color="#060b0e"
          metalness={0.6}
          roughness={0.9}
          blur={[200, 60]}
          mixBlur={1.2}
          mixStrength={5}
          resolution={256}
          mirror={0}
          depthScale={0.8}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
        />
      </mesh>
      <ContactShadows position={[0, 0.003, 0]} opacity={0.75} scale={24} blur={2} far={4} resolution={256} frames={Infinity} />

      {/* Post: ambient occlusion in the gaps between layers, restrained bloom on the glow, film-like tone mapping */}
      <EffectComposer multisampling={0}>
        <N8AO aoRadius={0.45} distanceFalloff={1} intensity={2.2} quality="performance" halfRes />
        <Bloom mipmapBlur luminanceThreshold={0.85} luminanceSmoothing={0.2} intensity={0.45} radius={0.6} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette eskil={false} offset={0.2} darkness={0.55} />
        <SMAA />
      </EffectComposer>

      {/* Layers (bottom → top) */}
      <Layer id="base"><BaseTray /></Layer>
      <Layer id="pcb"><PiezoelectricLayer /></Layer>
      <Layer id="tribo"><ElectrodeFilm /></Layer>
      <Layer id="acrylic"><AcrylicPlate /></Layer>
      <Layer id="support"><SupportPlate /></Layer>
      <Layer id="springs"><SpringSet /></Layer>
      <Layer id="topfilm"><MeshFilm /></Layer>
      <Layer id="plate"><PavementSurface /></Layer>
      {cfg.show.tyre && <Layer id="tyre"><Tyre /></Layer>}
      <Controller />
      <Wiring ref={wires} />
    </SceneContext.Provider>
  );
}
