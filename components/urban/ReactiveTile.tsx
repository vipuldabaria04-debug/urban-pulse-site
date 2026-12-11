"use client";
import { useRef, useState } from "react";
import { palette as colors } from "@/lib/urban/palette";

/**
 * A hands-on model of the Urban Pulse firmware logic (the same thresholds as the code shown in the About panel).
 * Pick a preset, or set the peak and rise time yourself, then press the tile. It is a simulation: the numbers are demo
 * presets, not measurements. Bench-calibration thresholds, not road-tested figures.
 */
const PRESETS = [
  { name: "Pedestrian", peak: 500, rise: 90 },
  { name: "Cycle", peak: 1200, rise: 70 },
  { name: "Car", peak: 2100, rise: 45 },
  { name: "Truck", peak: 3400, rise: 60 },
];
const classify = (p: number) => (p < 800 ? "Human" : p < 1500 ? "Cycle" : p < 2600 ? "Car" : "Truck");
const PEAK_MAX = 4095;

export default function ReactiveTile() {
  const [peak, setPeak] = useState(2100);
  const [rise, setRise] = useState(45);
  const [count, setCount] = useState(0);
  const [log, setLog] = useState<{ t: string; v: string; s: string }[]>([]);
  const [pressing, setPressing] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const vehicle = classify(peak);
  const over = rise > 0 && rise < 30;
  const busy = count > 5;
  const level = Math.min(1, peak / PEAK_MAX);

  const press = () => {
    setPressing(true);
    setCount((c) => c + 1);
    setLog((l) => [{ t: String(count + 1).padStart(2, "0"), v: vehicle, s: over ? "Overspeed" : "Normal" }, ...l].slice(0, 3));
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setPressing(false), 900);
  };
  const reset = () => { setCount(0); setLog([]); };

  // the pulse the ESP32 sees: a rise over `rise` ms to the peak, then a decay
  const W = 260, H = 90, rx = 20 + (rise / 150) * 110;
  const py = H - 8 - level * (H - 24);
  const path = `M12 ${H - 8} L${rx} ${py} C${rx + 40} ${py + (H - 8 - py) * 0.55}, ${rx + 90} ${H - 14}, ${W - 8} ${H - 8}`;

  return (
    <div className="rt" style={{ ["--rt-red" as string]: colors.warn }}>
      <style>{CSS}</style>
      <div className="rt-top"><span>try it · a model of the firmware</span><span>demo presets, not measurements</span></div>
      <div className="rt-body">
        <div className="rt-tile">
          <button className="rt-pad" onClick={press} aria-label="Press the tile" data-on={pressing}>
            <div className="rt-grid" style={{ ["--lv" as string]: pressing ? level : 0.08 }}>
              {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ ["--d" as string]: `${(i % 3 + Math.floor(i / 3)) * 60}ms` }} />)}
            </div>
          </button>
          <p>press the tile ↑ · each press is one vehicle</p>
        </div>
        <div className="rt-panel">
          <div className="rt-presets">
            {PRESETS.map((p) => (
              <button key={p.name} data-active={vehicle === classify(p.peak) && peak === p.peak} onClick={() => { setPeak(p.peak); setRise(p.rise); }}>{p.name}</button>
            ))}
          </div>
          <label>Peak signal <b>{peak} / {PEAK_MAX}</b>
            <input type="range" min={100} max={PEAK_MAX} value={peak} onChange={(e) => setPeak(+e.target.value)} />
          </label>
          <label>Rise time <b>{rise} ms</b>
            <input type="range" min={5} max={150} value={rise} onChange={(e) => setRise(+e.target.value)} />
          </label>
          <svg viewBox={`0 0 ${W} ${H}`} className="rt-wave" aria-label="Signal the ESP32 reads">
            <line x1="0" x2={W} y1={H - 8} y2={H - 8} />
            {[800, 1500, 2600].map((t) => <line key={t} className="th" x1="0" x2={W} y1={H - 8 - (t / PEAK_MAX) * (H - 24)} y2={H - 8 - (t / PEAK_MAX) * (H - 24)} />)}
            <path d={path} />
            <circle cx={rx} cy={py} r="3.5" />
          </svg>
          <div className="rt-read">
            <div><small>Vehicle</small><strong>{vehicle}</strong></div>
            <div><small>Speed</small><strong style={{ color: over ? colors.warn : undefined }}>{over ? "Overspeed" : "Normal"}</strong></div>
            <div><small>Presses</small><strong>{count}</strong></div>
          </div>
          <p className="rt-sig">
            <i data-g={busy} />{busy ? "More than 5 presses in the window: green stretches to 10 s." : "Five or fewer presses: normal timing. Keep pressing."}
            <button onClick={reset}>reset</button>
          </p>
          {log.length > 0 && <ul className="rt-log">{log.map((l, i) => <li key={i}><span>#{l.t}</span>{l.v}<em>{l.s}</em></li>)}</ul>}
        </div>
      </div>
    </div>
  );
}

const CSS = `
.rt{height:100%;width:100%;padding:18px 22px;background:#0D0D0D;color:#F4F3ED;font-family:var(--sans,"Inter Tight",Arial,sans-serif);display:flex;flex-direction:column;gap:14px;overflow:hidden;box-sizing:border-box}
.rt *{box-sizing:border-box}
.rt-top{display:flex;justify-content:space-between;font-family:var(--mono,monospace);font-size:10px;letter-spacing:.2em;text-transform:uppercase;color:rgba(244,243,237,.5)}
.rt-top span:last-child{color:var(--rt-red)}
.rt-body{flex:1;min-height:0;display:grid;grid-template-columns:.9fr 1.1fr;gap:22px;align-items:center}
.rt-tile{display:flex;flex-direction:column;align-items:center;gap:14px}
.rt-tile p{margin:0;font-family:var(--mono,monospace);font-size:10px;letter-spacing:.16em;text-transform:uppercase;color:rgba(244,243,237,.45);text-align:center}
.rt-pad{cursor:pointer;border:0;background:radial-gradient(closest-side,rgba(229,56,42,.2),transparent);padding:26px;border-radius:24px}
.rt-grid{--lv:.08;width:min(210px,22vw);aspect-ratio:1;display:grid;grid-template-columns:repeat(3,1fr);gap:7px;transform:rotateX(58deg) rotateZ(45deg) translateZ(0);transform-style:preserve-3d;transition:transform .25s}
.rt-pad:hover .rt-grid{transform:rotateX(52deg) rotateZ(45deg)}
.rt-pad[data-on=true] .rt-grid{transform:rotateX(58deg) rotateZ(45deg) translateY(5px)}
.rt-grid i{border-radius:5px;background:color-mix(in srgb,#f3c97a calc(var(--lv)*100%),#2a2420);box-shadow:0 0 calc(var(--lv)*26px) rgba(243,201,122,calc(var(--lv)*.9)),0 6px 0 #14100e;transition:background .35s var(--d),box-shadow .35s var(--d)}
.rt-panel{display:flex;flex-direction:column;gap:11px;min-width:0}
.rt-presets{display:flex;gap:6px;flex-wrap:wrap}
.rt-presets button,.rt-sig button{cursor:pointer;font-family:var(--mono,monospace);font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:rgba(244,243,237,.75);background:transparent;border:1px solid rgba(244,243,237,.2);border-radius:999px;padding:6px 11px}
.rt-presets button[data-active=true]{background:var(--rt-red);border-color:var(--rt-red);color:#fff}
.rt label{display:flex;flex-direction:column;gap:5px;font-family:var(--mono,monospace);font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:rgba(244,243,237,.55)}
.rt label b{float:right;color:#F4F3ED;font-weight:500}
.rt input[type=range]{width:100%;accent-color:var(--rt-red)}
.rt-wave{width:100%;height:auto;max-height:84px;background:rgba(255,255,255,.03);border-radius:10px}
.rt-wave line{stroke:rgba(244,243,237,.2)}.rt-wave .th{stroke-dasharray:3 4;stroke:rgba(229,56,42,.35)}
.rt-wave path{fill:none;stroke:#F4F3ED;stroke-width:1.6}.rt-wave circle{fill:var(--rt-red)}
.rt-read{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.rt-read div{border:1px solid rgba(244,243,237,.14);border-radius:10px;padding:8px 10px;background:rgba(255,255,255,.03)}
.rt-read small{display:block;font-family:var(--mono,monospace);font-size:9px;letter-spacing:.16em;text-transform:uppercase;color:rgba(244,243,237,.45)}
.rt-read strong{font-size:18px;font-weight:600;letter-spacing:-.02em}
.rt-sig{margin:0;display:flex;align-items:center;gap:8px;font-size:12px;line-height:1.4;color:rgba(244,243,237,.65)}
.rt-sig i{flex:none;width:9px;height:9px;border-radius:50%;background:var(--rt-red)}.rt-sig i[data-g=true]{background:#58d68d}
.rt-sig button{margin-left:auto;flex:none}
.rt-log{list-style:none;margin:0;padding:0;font-family:var(--mono,monospace);font-size:10px;letter-spacing:.1em;text-transform:uppercase;color:rgba(244,243,237,.6)}
.rt-log li{display:flex;gap:12px;padding:3px 0;border-top:1px solid rgba(244,243,237,.08)}.rt-log em{margin-left:auto;font-style:normal;color:rgba(244,243,237,.4)}
@media(max-width:760px){.rt-body{grid-template-columns:1fr;overflow:auto}.rt-grid{width:150px}}
`;
