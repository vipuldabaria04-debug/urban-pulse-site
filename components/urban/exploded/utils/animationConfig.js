/**
 * Urban Pulse exploded view — single source of truth for layout, timing, camera and labels.
 *
 * Units are scene units (treat the 2.6-unit pavement plate as ~260 mm if you want a physical scale).
 * ASSUMPTION: no CAD dimensions were available, so every size is a configurable estimate derived from
 * the reference animation. Override any value through the `config` prop.
 *
 * Animation model (deterministic and fully reversible):
 *   a        = clamp(scrollProgress / scroll.animEnd)
 *   t(layer) = smootherstep(range[0], range[1], a)
 *   position = assembled + explode * t(layer)        // pure function of scroll, nothing accumulated
 * Scrolling back to 0 therefore restores the assembled configuration exactly.
 */

export const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const smootherstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * t * (t * (t * 6 - 15) + 10);
};
export const layerT = (a, range) => smootherstep(range[0], range[1], a);

export const DIMS = {
  plate: 2.6, // pavement plate & base footprint (square)
  plateH: 0.45, // pavement plate thickness
  baseH: 0.55, // base tray height
  inner: 2.3, // PCB / films / acrylic footprint
  support: 2.2, // steel support plate footprint
};

export const DEFAULT_CONFIG = {
  title: 'Urban Pulse',
  subtitle: 'Hybrid piezoelectric–triboelectric smart pavement',

  look: { background: '#40322b', accent: '#75dac0' },

  scroll: {
    lengthVh: 520, // scroll distance (viewport heights) consumed by the pinned scene
    reducedLengthVh: 300, // used when prefers-reduced-motion is set
    animEnd: 0.9, // animation finishes at 90 % of the scroll; the last 10 % holds the exploded view
    damping: 6, // higher = snappier follow of the scroll position
  },

  camera: {
    fov: 28,
    // Spherical placement (degrees) around `target`, interpolated with scroll so the assembly always fits.
    start: { distance: 9.5, azimuth: 36, elevation: 23, target: [0.55, 1.05, 0] },
    end: { distance: 22, azimuth: 34, elevation: 17, target: [1.25, 4.35, 0] },
    // Minimum world width kept visible (start → end). Portrait screens make the camera back off to honour it.
    reqWidth: [5.4, 8.0],
  },

  glow: { idle: 0.35, peak: 1.5, from: 0.46, to: 0.7 }, // emissive intensity vs. progress

  // Representational details you can hide if they differ from the real prototype.
  show: { rotorDisc: true, batteries: true, tyre: true, wires: true },

  wiring: { radius: 0.022, pcbEdgeX: 1.17, portX: -0.46, portY: 0.16 },

  stages: [
    { at: 0.0, name: 'Fully assembled prototype' },
    { at: 0.03, name: 'Top surface separation' },
    { at: 0.22, name: 'Mechanical assembly reveal' },
    { at: 0.46, name: 'Energy-harvesting layer reveal' },
    { at: 0.7, name: 'Electronics and controller reveal' },
    { at: 0.96, name: 'Complete exploded view' },
  ],

  /**
   * Layers. `assembled` = resting position (parent-local), `explode` = delta at t = 1,
   * `range` = [start, end] on the animation timeline `a`.
   * Anti-collision rule: going upward, ranges must start no later / end no later than the layer below,
   * and explode.y must grow. `extent` = [bottom, top] of the geometry relative to its origin.
   * `model` = optional GLB url replacing the procedural geometry of that layer.
   */
  layers: {
    base: { assembled: [0, 0.275, 0], explode: [0, 0, 0], range: [0, 1], extent: [-0.275, 0.275] },
    pcb: { assembled: [0, 0.6, 0], explode: [0, 0.7, 0], range: [0.54, 0.74], extent: [-0.03, 0.06] },
    tribo: { assembled: [0, 0.72, 0], explode: [0, 1.35, 0], range: [0.46, 0.66], extent: [-0.01, 0.025] },
    acrylic: { assembled: [0, 0.8, 0], explode: [0, 1.85, 0], range: [0.38, 0.58], extent: [-0.05, 0.05] },
    support: { assembled: [0, 0.93, 0], explode: [0, 2.5, 0], range: [0.3, 0.52], extent: [-0.04, 0.26] },
    springs: {
      assembled: [0, 0.97, 0],
      explode: [0, 3.35, 0],
      range: [0.14, 0.42],
      extent: [0, 0.34],
      compress: { target: 'coils', from: 0.78 }, // coils relax from 78 % to 100 % length as they separate
    },
    topfilm: { assembled: [0, 1.325, 0], explode: [0, 4.0, 0], range: [0.1, 0.36], extent: [-0.01, 0.01] },
    plate: { assembled: [0, 1.56, 0], explode: [0, 4.6, 0], range: [0.04, 0.3], extent: [-0.225, 0.225] },
    tyre: { assembled: [0, 2.745, 0], explode: [0, 5.2, 0], range: [0.04, 0.3], extent: [-0.96, 0.96] },

    // Side controller enclosure and its internals (children are positioned relative to `controller`).
    controller: { assembled: [1.95, 0.04, 0], explode: [1.8, 0.9, 0], range: [0.66, 0.82], extent: [0, 0.05] },
    power: { assembled: [0, 0.14, 0], explode: [0, 0, 0], range: [0.8, 0.94], extent: [-0.015, 0.1] },
    adc: { assembled: [0, 0.31, 0], explode: [0, 0.75, 0], range: [0.8, 0.94], extent: [-0.015, 0.06] },
    esp32: { assembled: [0, 0.48, 0], explode: [0, 1.5, 0], range: [0.84, 0.98], extent: [-0.015, 0.07] },
    lid: { assembled: [0, 0.68, 0], explode: [0, 2.2, 0], range: [0.88, 1.0], extent: [-0.02, 0.02] },
  },

  /** Callouts. `anchor` is local to `layer`; `appear` is the timeline value `a` where the label starts fading in. */
  labels: [
    { id: '01', text: 'Structural Pavement Surface', layer: 'plate', anchor: [-1.3, 0, 1.0], side: 'left', appear: 0.22 },
    { id: '02', text: 'Mechanical Compression Assembly', layer: 'springs', anchor: [0.95, 0.2, -0.95], side: 'right', appear: 0.36 },
    { id: '04', text: 'Electrical Interconnection Network', layer: 'tribo', anchor: [-1.15, 0.01, 1.0], side: 'left', appear: 0.5 },
    { id: '03', text: 'Piezoelectric Energy Harvesting Layer', layer: 'pcb', anchor: [-1.15, 0.03, 1.0], side: 'left', appear: 0.6 },
    { id: '08', text: 'Structural Base', layer: 'base', anchor: [-1.3, 0, 1.0], side: 'left', appear: 0.72 },
    { id: '07', text: 'Energy Storage & Power Management', layer: 'power', anchor: [0.37, 0.015, -0.37], side: 'right', appear: 0.82 },
    { id: '05', text: 'Signal Conditioning Circuit', layer: 'adc', anchor: [0.31, 0.015, -0.3], side: 'right', appear: 0.86 },
    { id: '06', text: 'ESP32 Processing Unit', layer: 'esp32', anchor: [0.27, 0.02, -0.45], side: 'right', appear: 0.9 },
  ],

  /** Per-material overrides, e.g. { concrete: { color: '#8a9094' } }. Keys: see utils/materials.js */
  materials: {},
};

export function mergeConfig(base, over) {
  if (!over) return base;
  const out = Array.isArray(base) ? [...base] : { ...base };
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  for (const k of Object.keys(over)) {
    out[k] = isObj(over[k]) && isObj(base[k]) ? mergeConfig(base[k], over[k]) : over[k];
  }
  return out;
}
