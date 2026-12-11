import * as THREE from 'three';

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvasTexture(w, h, draw, { repeat = [1, 1], srgb = true } = {}) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeat[0], repeat[1]);
  tex.anisotropy = 4;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function noiseFill(ctx, w, h, base, amount, seed) {
  const r = rng(seed);
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, w, h);
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (r() - 0.5) * amount;
    d[i] += n;
    d[i + 1] += n;
    d[i + 2] += n;
  }
  ctx.putImageData(img, 0, 0);
}

/**
 * Creates every shared material once. Returns { mats, dispose }.
 * Override per material via config.materials, e.g. { gold: { color: '#e0b84a' } }.
 */
export function createMaterials(overrides = {}) {
  const textures = [];
  const tex = (t) => (textures.push(t), t);

  const concreteMap = tex(
    canvasTexture(512, 512, (ctx, w, h) => {
      noiseFill(ctx, w, h, '#a3aaae', 46, 11);
      const r = rng(5);
      for (let i = 0; i < 900; i++) {
        ctx.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.28)' : 'rgba(20,24,26,.3)';
        ctx.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2);
      }
      ctx.strokeStyle = 'rgba(15,20,22,.22)';
      ctx.lineWidth = 1.2;
      for (let y = 6; y < h; y += 14) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    }, { repeat: [2, 2] })
  );
  const grainBump = tex(
    canvasTexture(256, 256, (ctx, w, h) => noiseFill(ctx, w, h, '#808080', 120, 3), { repeat: [3, 3], srgb: false })
  );
  const meshMap = tex(
    canvasTexture(512, 512, (ctx, w, h) => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#cfd9de';
      ctx.lineWidth = 5;
      for (let i = 0; i <= w; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
        ctx.stroke();
      }
    }, { repeat: [4, 4] })
  );
  const treadBump = tex(
    canvasTexture(1024, 512, (ctx, w, h) => {
      noiseFill(ctx, w, h, '#8a8a8a', 40, 21);
      ctx.fillStyle = '#101010';
      [0.36, 0.5, 0.64].forEach((v) => ctx.fillRect(0, h * v - 7, w, 14));
      for (let x = 0; x < w; x += 22) {
        ctx.save();
        ctx.translate(x, h * 0.3);
        ctx.rotate(0.45);
        ctx.fillRect(0, 0, 6, h * 0.42);
        ctx.restore();
      }
    }, { srgb: false })
  );

  const pcbTex = (base, trace, silk, seed) =>
    tex(
      canvasTexture(1024, 1024, (ctx, w, h) => {
        const r = rng(seed);
        ctx.fillStyle = base;
        ctx.fillRect(0, 0, w, h);
        // routed traces (45°/90° segments)
        ctx.strokeStyle = trace;
        ctx.lineCap = 'round';
        for (let i = 0; i < 90; i++) {
          ctx.lineWidth = 2 + r() * 3;
          let x = r() * w, y = r() * h;
          ctx.beginPath();
          ctx.moveTo(x, y);
          for (let k = 0; k < 3; k++) {
            const d = 40 + r() * 140;
            const dir = Math.floor(r() * 4);
            x += dir === 0 ? d : dir === 1 ? -d : dir === 2 ? d * 0.7 : -d * 0.7;
            y += dir < 2 ? 0 : dir === 2 ? d * 0.7 : -d * 0.7;
            ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        // via / pad dots
        for (let i = 0; i < 260; i++) {
          const x = r() * w, y = r() * h;
          ctx.fillStyle = '#d7b46a';
          ctx.beginPath();
          ctx.arc(x, y, 3.2, 0, 6.283);
          ctx.fill();
          ctx.fillStyle = base;
          ctx.beginPath();
          ctx.arc(x, y, 1.2, 0, 6.283);
          ctx.fill();
        }
        // silkscreen outlines
        ctx.strokeStyle = silk;
        ctx.lineWidth = 2;
        for (let i = 0; i < 26; i++) ctx.strokeRect(r() * (w - 90), r() * (h - 60), 30 + r() * 60, 14 + r() * 36);
        ctx.fillStyle = silk;
        for (let i = 0; i < 40; i++) ctx.fillRect(r() * w, r() * h, 12 + r() * 20, 3);
      })
    );
  const brushed = tex(
    canvasTexture(512, 512, (ctx, w, h) => {
      const r = rng(9);
      ctx.fillStyle = '#9a9a9a';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y++) {
        const v = 110 + r() * 80;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(0, y, w, 1);
      }
    }, { repeat: [2, 2], srgb: false })
  );
  const pcbGreenMap = pcbTex('#0a5a34', '#0e7a47', 'rgba(235,240,230,.85)', 31);
  const pcbBlueMap = pcbTex('#12344d', '#1d5a82', 'rgba(235,240,230,.8)', 32);
  const pcbBlackMap = pcbTex('#101315', '#232a2e', 'rgba(220,225,225,.7)', 33);

  const std = (p) => new THREE.MeshStandardMaterial(p);
  const phys = (p) => new THREE.MeshPhysicalMaterial(p);
  const glow = (hex, dark) => std({ color: dark, emissive: new THREE.Color(hex), emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.2, toneMapped: false });

  const mats = {
    concrete: phys({ color: '#c3c9cc', map: concreteMap, bumpMap: concreteMap, bumpScale: 1.4, roughness: 0.7, metalness: 0.02, clearcoat: 0.06, clearcoatRoughness: 0.8, sheen: 0.3, sheenRoughness: 0.9, sheenColor: new THREE.Color('#c9d3d8') }),
    steel: std({ color: '#c3c8cc', metalness: 1, roughness: 0.38, roughnessMap: brushed }),
    darkSteel: std({ color: '#5a6066', metalness: 0.9, roughness: 0.5, roughnessMap: brushed }),
    aluminum: std({ color: '#9aa1a7', metalness: 1, roughness: 0.28, side: THREE.DoubleSide }),
    polymer: std({ color: '#15171a', roughness: 0.82, metalness: 0.08, bumpMap: grainBump, bumpScale: 1.2 }),
    rubber: std({ color: '#0d0e0f', roughness: 0.88, metalness: 0, bumpMap: treadBump, bumpScale: 3, side: THREE.DoubleSide }),
    acrylic: phys({ color: '#dff6ff', transparent: true, opacity: 0.3, roughness: 0.06, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false, envMapIntensity: 1.4 }),
    glass: phys({ color: '#d6f0f7', transparent: true, opacity: 0.16, roughness: 0.04, metalness: 0, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.6 }),
    sheet: phys({ color: '#cfe8ee', transparent: true, opacity: 0.22, roughness: 0.1, clearcoat: 1, depthWrite: false }),
    meshFilm: std({ color: '#b9c6cc', map: meshMap, alphaMap: meshMap, alphaTest: 0.35, metalness: 0.75, roughness: 0.35, side: THREE.DoubleSide }),
    pcbGreen: phys({ color: '#ffffff', map: pcbGreenMap, roughness: 0.5, metalness: 0.05, clearcoat: 0.4, clearcoatRoughness: 0.35 }),
    pcbBlue: phys({ color: '#ffffff', map: pcbBlueMap, roughness: 0.5, metalness: 0.05, clearcoat: 0.4 }),
    pcbBlack: phys({ color: '#ffffff', map: pcbBlackMap, roughness: 0.45, metalness: 0.1, clearcoat: 0.4 }),
    copper: std({ color: '#c47a3d', metalness: 1, roughness: 0.28 }),
    gold: std({ color: '#d9b24c', metalness: 1, roughness: 0.22 }),
    brass: std({ color: '#c49a45', metalness: 1, roughness: 0.34 }),
    ceramic: std({ color: '#e8dfca', metalness: 0, roughness: 0.55 }),
    chip: std({ color: '#0b0b0c', metalness: 0.25, roughness: 0.5 }),
    battery: std({ color: '#1f5fbf', metalness: 0.2, roughness: 0.35 }),
    terminal: std({ color: '#1b66c9', metalness: 0.1, roughness: 0.45 }),
    wireRed: std({ color: '#b3202a', roughness: 0.6 }),
    cyanGlow: glow('#27e6ff', '#06222a'),
    amberGlow: glow('#ffa31a', '#2a1800'),
    cyanWire: std({ color: '#0a3a44', emissive: new THREE.Color('#27e6ff'), emissiveIntensity: 0.6, roughness: 0.35, toneMapped: false }),
    amberWire: std({ color: '#3a2200', emissive: new THREE.Color('#ffa31a'), emissiveIntensity: 0.6, roughness: 0.35, toneMapped: false }),
  };

  for (const [key, props] of Object.entries(overrides || {})) {
    if (mats[key]) {
      const { emissive, ...rest } = props;
      mats[key].setValues(rest);
      if (emissive) mats[key].emissive = new THREE.Color(emissive);
    }
  }

  const dispose = () => {
    Object.values(mats).forEach((m) => m.dispose());
    textures.forEach((t) => t.dispose());
  };
  return { mats, dispose };
}
