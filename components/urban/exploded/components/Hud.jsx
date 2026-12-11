import { useEffect, useRef } from 'react';
import { smoothstep } from '../utils/animationConfig.js';

/** Title block, stage read-out, progress rail and scroll cue. Updated via refs (no re-renders). */
export default function Hud({ cfg, bus, title, subtitle }) {
  const stageN = useRef();
  const stageT = useRef();
  const fill = useRef();
  const cue = useRef();
  const endCue = useRef();

  useEffect(() => {
    let raf = 0;
    let last = -1;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const b = bus.current;
      if (!b.inView) return;
      let idx = 0;
      cfg.stages.forEach((s, i) => {
        if (b.a >= s.at) idx = i;
      });
      if (idx !== last) {
        last = idx;
        stageN.current.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(cfg.stages.length).padStart(2, '0');
        stageT.current.textContent = cfg.stages[idx].name;
      }
      fill.current.style.transform = `scaleY(${b.a})`;
      cue.current.style.opacity = 1 - smoothstep(0, 0.03, b.a);
      endCue.current.style.opacity = smoothstep(0.97, 1, b.a);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [cfg, bus]);

  return (
    <>
      <header className="up-title">
        <h2>{title}</h2>
        <p>{subtitle}</p>
      </header>
      <div className="up-stage-readout">
        <span ref={stageN} className="up-stage-readout__n" />
        <span ref={stageT} className="up-stage-readout__t" />
      </div>
      <div className="up-rail" aria-hidden="true">
        <div ref={fill} className="up-rail__fill" />
      </div>
      <div ref={cue} className="up-cue" aria-hidden="true">
        <span>Scroll to disassemble</span>
        <i />
      </div>
      <div ref={endCue} className="up-cue up-cue--end" aria-hidden="true">
        <span>Scroll up to reassemble</span>
      </div>
    </>
  );
}
