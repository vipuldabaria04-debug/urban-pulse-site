'use client';
import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import './UrbanPulseExploded.css';
import { DEFAULT_CONFIG, mergeConfig } from './utils/animationConfig.js';
import PrototypeScene from './components/PrototypeScene.jsx';
import TechnicalLabels from './components/TechnicalLabels.jsx';
import Hud from './components/Hud.jsx';
import Fallback from './components/Fallback.jsx';
import { useScrollProgress } from './components/ScrollController.jsx';

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch {
    return false;
  }
}

function usePrefersReducedMotion() {
  const [r, setR] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const h = () => setR(mq.matches);
    mq.addEventListener('change', h);
    return () => mq.removeEventListener('change', h);
  }, []);
  return r;
}

class Boundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err) {
    console.error('[UrbanPulseExploded] 3D scene failed:', err);
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/**
 * <UrbanPulseExploded />
 * Props:
 *  - config            partial override of DEFAULT_CONFIG (see utils/animationConfig.js)
 *  - title / subtitle  overlay text
 *  - scrollLength      scroll distance in vh while pinned (default config.scroll.lengthVh)
 *  - progress          optional 0..1 number: controlled mode (disables the scroll pin; useful for demos / tests)
 *  - onProgress        callback(progress) fired when the smoothed progress changes
 *  - className, style  passed to the root element
 */
export default function UrbanPulseExploded({ config, title, subtitle, scrollLength, progress = undefined, onProgress = undefined, className = '', style = undefined }) {
  const cfgKey = JSON.stringify(config || {});
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cfg = useMemo(() => mergeConfig(DEFAULT_CONFIG, config), [cfgKey]);
  const reduced = usePrefersReducedMotion();
  const rootRef = useRef();
  const [webgl, setWebgl] = useState(null);
  const [inView, setInView] = useState(true);

  // Shared mutable state: written by scroll/scene, read by scene + DOM overlays. Never causes re-renders.
  const bus = useRef({ target: 0, progress: 0, a: 0, anchors: [], layerRefs: {}, inView: true });
  bus.current.override = progress;
  bus.current.onProgress = onProgress;

  useEffect(() => setWebgl(hasWebGL()), []);

  useScrollProgress(rootRef, bus, {
    enabled: webgl === true && progress === undefined,
    lengthVh: scrollLength ?? (reduced ? cfg.scroll.reducedLengthVh : cfg.scroll.lengthVh),
  });

  useEffect(() => {
    if (!rootRef.current) return undefined;
    const io = new IntersectionObserver(([e]) => {
      bus.current.inView = e.isIntersecting;
      setInView(e.isIntersecting);
    }, { rootMargin: '100px' });
    io.observe(rootRef.current);
    return () => io.disconnect();
  }, []);

  const T = title ?? cfg.title;
  const S = subtitle ?? cfg.subtitle;
  const fallback = <Fallback cfg={cfg} title={T} subtitle={S} />;

  return (
    <section ref={rootRef} className={`up-root ${className}`} style={{ '--up-bg': cfg.look.background, '--up-accent': cfg.look.accent, ...style }}>
      {webgl === false ? (
        fallback
      ) : webgl === true ? (
        <Boundary fallback={fallback}>
          <Canvas
            className="up-canvas"
            shadows
            dpr={[1, 1.25]}
            frameloop={inView ? 'always' : 'never'}
            camera={{ fov: cfg.camera.fov, near: 0.1, far: 120, position: [6, 4, 8] }}
            gl={{ antialias: false, powerPreference: 'high-performance' }}
          >
            <Suspense fallback={null}>
              <PrototypeScene cfg={cfg} bus={bus} reduced={reduced} />
            </Suspense>
          </Canvas>
          <div className="up-vignette" />
          <TechnicalLabels cfg={cfg} bus={bus} />
          <Hud cfg={cfg} bus={bus} title={T} subtitle={S} />
        </Boundary>
      ) : null}
    </section>
  );
}
