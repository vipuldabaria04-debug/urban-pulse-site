import { useEffect, useRef } from 'react';
import { clamp01, smoothstep } from '../utils/animationConfig.js';

/**
 * DOM overlay with numbered callouts and fine leader lines. Anchors are projected by the 3D scene each frame
 * (bus.current.anchors); this component only moves DOM nodes (no React re-render).
 * Labels fade in at their `appear` time, are de-overlapped per side and stay outside the geometry.
 */
export default function TechnicalLabels({ cfg, bus }) {
  const root = useRef();
  const labelEls = useRef([]);
  const lineEls = useRef([]);
  const dotEls = useRef([]);
  const legend = useRef();
  const widths = useRef([]);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      widths.current = labelEls.current.map((el) => (el ? el.offsetWidth : 0));
    };
    const ro = new ResizeObserver(measure);
    ro.observe(root.current);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const b = bus.current;
      if (!b.inView || !root.current) return;
      const W = root.current.clientWidth;
      const H = root.current.clientHeight;
      const compact = W < 720;
      const gap = compact ? 26 : 44;
      const margin = compact ? 10 : Math.max(24, W * 0.045);
      const top = compact ? 60 : 84;
      const bottom = H - (compact ? 120 : 84);

      const items = cfg.labels.map((l, i) => ({ l, i, an: b.anchors[i], op: b.anchors[i] ? smoothstep(l.appear, l.appear + 0.035, b.a) : 0 }));
      items.forEach((it) => {
        if (it.op <= 0.002) {
          labelEls.current[it.i].style.opacity = 0;
          lineEls.current[it.i].style.opacity = 0;
          dotEls.current[it.i].style.opacity = 0;
        }
      });

      ['left', 'right'].forEach((side) => {
        const arr = items.filter((it) => it.l.side === side && it.op > 0.002).sort((p, q) => p.an.y - q.an.y);
        arr.forEach((it, k) => {
          it.y = Math.min(bottom, Math.max(top, it.an.y));
          if (k > 0) it.y = Math.max(it.y, arr[k - 1].y + gap);
        });
        let lim = bottom;
        for (let k = arr.length - 1; k >= 0; k--) {
          arr[k].y = Math.min(arr[k].y, lim);
          lim = arr[k].y - gap;
        }
        lim = top;
        arr.forEach((it) => {
          it.y = Math.max(it.y, lim);
          lim = it.y + gap;
        });

        arr.forEach((it) => {
          const el = labelEls.current[it.i];
          const w = widths.current[it.i] || el.offsetWidth;
          const x = side === 'left' ? margin : W - margin - w;
          el.style.transform = `translate(${x}px, ${it.y}px) translateY(-50%)`;
          el.style.opacity = it.op;
          const xs = side === 'left' ? x + w + 8 : x - 8;
          const dir = side === 'left' ? 1 : -1;
          let ex = it.an.x - dir * 26;
          if ((ex - xs) * dir < 0) ex = (xs + it.an.x) / 2;
          lineEls.current[it.i].setAttribute('points', `${xs},${it.y} ${ex},${it.an.y} ${it.an.x},${it.an.y}`);
          lineEls.current[it.i].style.opacity = it.op * 0.75;
          const dot = dotEls.current[it.i];
          dot.setAttribute('cx', it.an.x);
          dot.setAttribute('cy', it.an.y);
          dot.style.opacity = it.op;
        });
      });

      if (legend.current) legend.current.style.opacity = compact ? smoothstep(0.9, 0.97, b.a) : 0;
    };
    measure();
    tick();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [cfg, bus]);

  const sorted = [...cfg.labels].sort((a, b) => a.id.localeCompare(b.id));
  return (
    <div ref={root} className="up-labels" aria-hidden="true">
      <svg className="up-leaders">
        {cfg.labels.map((l, i) => (
          <g key={l.id}>
            <polyline ref={(el) => (lineEls.current[i] = el)} fill="none" />
            <circle ref={(el) => (dotEls.current[i] = el)} r="2.6" />
          </g>
        ))}
      </svg>
      {cfg.labels.map((l, i) => (
        <div key={l.id} ref={(el) => (labelEls.current[i] = el)} className={`up-label up-label--${l.side}`}>
          <span className="up-label__n">{l.id}</span>
          <span className="up-label__t">{l.text}</span>
        </div>
      ))}
      <ul ref={legend} className="up-legend">
        {sorted.map((l) => (
          <li key={l.id}>
            <b>{l.id}</b> {l.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
