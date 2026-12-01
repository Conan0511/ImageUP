export interface SamplePhoto {
  id: string;
  name: string;
  description: string;
  generate: () => HTMLCanvasElement;
}

/**
 * Generates crisp, photographic-grade procedural sample images offline
 * designed to showcase Auto-Enhance, shadow recovery, white balance, and presets.
 */
function createDuskMountainSample(): HTMLCanvasElement {
  const w = 1280;
  const h = 854;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Intentionally slightly flat & cool underexposed dusk sky so Auto-Enhance shines!
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.65);
  sky.addColorStop(0, '#1e2b42');
  sky.addColorStop(0.45, '#3b4e6b');
  sky.addColorStop(0.78, '#7a7580');
  sky.addColorStop(1, '#a98a78');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft setting sun glow
  const sun = ctx.createRadialGradient(w * 0.64, h * 0.44, 12, w * 0.64, h * 0.44, 340);
  sun.addColorStop(0, 'rgba(235, 200, 165, 0.85)');
  sun.addColorStop(0.35, 'rgba(195, 145, 120, 0.42)');
  sun.addColorStop(1, 'rgba(120, 100, 120, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Soft clouds
  for (let i = 0; i < 18; i++) {
    const cx = ((i * 197 + 80) % (w + 200)) - 100;
    const cy = 90 + ((i * 53) % 240);
    const rx = 110 + (i % 5) * 45;
    const ry = 22 + (i % 3) * 14;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    g.addColorStop(0, 'rgba(198, 180, 176, 0.22)');
    g.addColorStop(1, 'rgba(198, 180, 176, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mountain ridges (3 atmospheric depth layers)
  const drawRidge = (
    baseY: number,
    amp: number,
    seed: number,
    colorTop: string,
    colorBot: string
  ) => {
    const grad = ctx.createLinearGradient(0, baseY - amp, 0, h);
    grad.addColorStop(0, colorTop);
    grad.addColorStop(1, colorBot);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, h);
    for (let x = 0; x <= w; x += 12) {
      const t = x / w;
      const y =
        baseY -
        Math.sin(t * 5.2 + seed) * amp * 0.55 -
        Math.cos(t * 11.7 + seed * 2) * amp * 0.28 -
        Math.sin(t * 27.3 + seed) * amp * 0.12 -
        Math.cos(t * 59 + seed) * amp * 0.05;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  };

  drawRidge(h * 0.56, 130, 1.1, '#4c576e', '#2e384b');
  drawRidge(h * 0.65, 110, 3.7, '#343e52', '#1d2433');
  drawRidge(h * 0.74, 80, 6.2, '#202736', '#111621');

  // Alpine lake reflection
  const lakeTop = h * 0.72;
  const lakeGrad = ctx.createLinearGradient(0, lakeTop, 0, h);
  lakeGrad.addColorStop(0, '#3a4659');
  lakeGrad.addColorStop(0.5, '#253042');
  lakeGrad.addColorStop(1, '#141a26');
  ctx.fillStyle = lakeGrad;
  ctx.fillRect(0, lakeTop, w, h - lakeTop);

  // Shimmering reflection streaks
  const refSun = ctx.createRadialGradient(w * 0.64, lakeTop + 40, 10, w * 0.64, lakeTop + 80, 260);
  refSun.addColorStop(0, 'rgba(215, 175, 145, 0.36)');
  refSun.addColorStop(1, 'rgba(180, 140, 120, 0)');
  ctx.fillStyle = refSun;
  ctx.fillRect(0, lakeTop, w, h - lakeTop);

  for (let i = 0; i < 65; i++) {
    const ry = lakeTop + 8 + ((i * 31) % (h - lakeTop - 16));
    const rx = w * 0.64 + Math.sin(i * 4.1) * 190;
    const rw = 24 + (i % 7) * 14;
    ctx.fillStyle = `rgba(225, 195, 170, ${0.06 + (i % 4) * 0.03})`;
    ctx.fillRect(rx - rw / 2, ry, rw, 2);
  }

  // Foreground silhouettes (pine trees on left bank)
  ctx.fillStyle = '#0e131d';
  for (let i = 0; i < 14; i++) {
    const tx = 20 + i * 28 + (i % 3) * 8;
    const th = 90 + (i % 4) * 35;
    const ty = h - 30 - (i % 3) * 12;
    ctx.beginPath();
    ctx.moveTo(tx, ty - th);
    ctx.lineTo(tx - 18 - (i % 3) * 5, ty + 40);
    ctx.lineTo(tx + 18 + (i % 3) * 5, ty + 40);
    ctx.closePath();
    ctx.fill();
  }

  // Slight atmospheric haze veil to make dehaze / Auto-Enhance visibly rewarding
  ctx.fillStyle = 'rgba(135, 148, 168, 0.14)';
  ctx.fillRect(0, 0, w, h);

  return canvas;
}

function createStudioStillLifeSample(): HTMLCanvasElement {
  const w = 1280;
  const h = 854;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Warm studio backdrop
  const bg = ctx.createRadialGradient(w * 0.35, h * 0.3, 60, w * 0.5, h * 0.5, w * 0.8);
  bg.addColorStop(0, '#d7cfc2');
  bg.addColorStop(0.6, '#9c9388');
  bg.addColorStop(1, '#55504a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Tabletop surface
  const tableY = h * 0.66;
  const table = ctx.createLinearGradient(0, tableY, 0, h);
  table.addColorStop(0, '#6e6359');
  table.addColorStop(1, '#36302b');
  ctx.fillStyle = table;
  ctx.fillRect(0, tableY, w, h - tableY);

  // Soft cast shadows
  ctx.fillStyle = 'rgba(20, 16, 14, 0.32)';
  ctx.beginPath();
  ctx.ellipse(w * 0.44, tableY + 54, 210, 38, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(w * 0.67, tableY + 72, 130, 26, 0, 0, Math.PI * 2);
  ctx.fill();

  // Ceramic terracotta vase
  const vaseGrad = ctx.createLinearGradient(w * 0.32, 0, w * 0.52, 0);
  vaseGrad.addColorStop(0, '#783c2c');
  vaseGrad.addColorStop(0.32, '#c86b4b');
  vaseGrad.addColorStop(0.55, '#db8964');
  vaseGrad.addColorStop(1, '#4c231a');
  ctx.fillStyle = vaseGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.38, tableY + 46);
  ctx.bezierCurveTo(w * 0.28, tableY - 40, w * 0.32, h * 0.36, w * 0.39, h * 0.31);
  ctx.lineTo(w * 0.39, h * 0.23);
  ctx.lineTo(w * 0.46, h * 0.23);
  ctx.lineTo(w * 0.46, h * 0.31);
  ctx.bezierCurveTo(w * 0.53, h * 0.36, w * 0.56, tableY - 40, w * 0.47, tableY + 46);
  ctx.closePath();
  ctx.fill();

  // Botanical leaves emerging from vase
  const leaves = [
    { angle: -0.55, len: 210, col: '#3a5f49' },
    { angle: -0.22, len: 250, col: '#4a7558' },
    { angle: 0.16, len: 230, col: '#2f503c' },
    { angle: 0.48, len: 185, col: '#588263' },
  ];
  for (const lf of leaves) {
    ctx.save();
    ctx.translate(w * 0.425, h * 0.235);
    ctx.rotate(lf.angle);
    ctx.strokeStyle = '#294232';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(18, -lf.len * 0.5, 6, -lf.len);
    ctx.stroke();

    ctx.fillStyle = lf.col;
    for (let k = 1; k <= 5; k++) {
      const py = -lf.len * (k / 5.4);
      ctx.beginPath();
      ctx.ellipse(-20, py, 24, 11, -0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(22, py - 10, 24, 11, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // Cobalt glass sphere
  const sphereX = w * 0.65;
  const sphereY = tableY - 22;
  const sphereR = 92;
  const sphereGrad = ctx.createRadialGradient(
    sphereX - 30,
    sphereY - 32,
    8,
    sphereX,
    sphereY,
    sphereR
  );
  sphereGrad.addColorStop(0, '#a8d5f2');
  sphereGrad.addColorStop(0.28, '#3876a8');
  sphereGrad.addColorStop(0.75, '#17385c');
  sphereGrad.addColorStop(1, '#0b192b');
  ctx.fillStyle = sphereGrad;
  ctx.beginPath();
  ctx.arc(sphereX, sphereY, sphereR, 0, Math.PI * 2);
  ctx.fill();

  // Specular highlight on sphere
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.ellipse(sphereX - 32, sphereY - 34, 18, 10, -0.6, 0, Math.PI * 2);
  ctx.fill();

  // Golden citrus orb
  const orbX = w * 0.55;
  const orbY = tableY + 26;
  const orbR = 54;
  const orbGrad = ctx.createRadialGradient(orbX - 16, orbY - 18, 5, orbX, orbY, orbR);
  orbGrad.addColorStop(0, '#f5ce73');
  orbGrad.addColorStop(0.45, '#d68c29');
  orbGrad.addColorStop(1, '#703d0c');
  ctx.fillStyle = orbGrad;
  ctx.beginPath();
  ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2);
  ctx.fill();

  return canvas;
}

function createNeonCitySample(): HTMLCanvasElement {
  const w = 1280;
  const h = 854;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Low-light rainy night street
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#090d1a');
  bg.addColorStop(0.55, '#12182b');
  bg.addColorStop(1, '#0a0d14');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Distant skyline blocks
  const buildings = [
    { x: 40, w: 140, h: 420 },
    { x: 200, w: 110, h: 520 },
    { x: 330, w: 170, h: 380 },
    { x: 520, w: 130, h: 560 },
    { x: 680, w: 160, h: 460 },
    { x: 860, w: 150, h: 510 },
    { x: 1030, w: 200, h: 430 },
  ];

  const horizon = h * 0.68;
  for (const b of buildings) {
    ctx.fillStyle = '#151c30';
    ctx.fillRect(b.x, horizon - b.h, b.w, b.h);

    // Lit apartment windows
    for (let wy = horizon - b.h + 24; wy < horizon - 30; wy += 28) {
      for (let wx = b.x + 16; wx < b.x + b.w - 20; wx += 24) {
        const hash = Math.sin(wx * 12.9898 + wy * 78.233) * 43758.5453;
        const r = hash - Math.floor(hash);
        if (r > 0.58) {
          ctx.fillStyle =
            r > 0.86
              ? 'rgba(94, 212, 240, 0.72)'
              : r > 0.72
                ? 'rgba(244, 174, 108, 0.68)'
                : 'rgba(225, 110, 175, 0.55)';
          ctx.fillRect(wx, wy, 12, 16);
        }
      }
    }
  }

  // Neon signs + ambient glow
  const signs = [
    { x: 240, y: 360, w: 130, h: 44, col: '#f43f8e' },
    { x: 620, y: 310, w: 160, h: 50, col: '#22d3ee' },
    { x: 910, y: 380, w: 140, h: 42, col: '#f59e0b' },
  ];
  for (const s of signs) {
    const glow = ctx.createRadialGradient(
      s.x + s.w / 2,
      s.y + s.h / 2,
      10,
      s.x + s.w / 2,
      s.y + s.h / 2,
      190
    );
    glow.addColorStop(0, `${s.col}66`);
    glow.addColorStop(1, `${s.col}00`);
    ctx.fillStyle = glow;
    ctx.fillRect(s.x - 160, s.y - 160, s.w + 320, s.h + 320);

    ctx.strokeStyle = s.col;
    ctx.lineWidth = 4;
    ctx.strokeRect(s.x, s.y, s.w, s.h);
  }

  // Wet asphalt road with vertical neon reflections
  const road = ctx.createLinearGradient(0, horizon, 0, h);
  road.addColorStop(0, '#0f1320');
  road.addColorStop(1, '#070910');
  ctx.fillStyle = road;
  ctx.fillRect(0, horizon, w, h - horizon);

  for (const s of signs) {
    const rg = ctx.createLinearGradient(0, horizon, 0, h);
    rg.addColorStop(0, `${s.col}55`);
    rg.addColorStop(1, `${s.col}00`);
    ctx.fillStyle = rg;
    ctx.fillRect(s.x + 12, horizon, s.w - 24, h - horizon);
  }

  return canvas;
}

/**
 * Creates a deliberately low-resolution (360×240), slightly soft photographic scene
 * so users can test Real-ESRGAN 2x / 4x neural super-resolution in just a couple seconds!
 */
function createLowResDetailSample(): HTMLCanvasElement {
  const w = 360;
  const h = 240;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Warm sunset harbor sky
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  sky.addColorStop(0, '#2a385c');
  sky.addColorStop(0.52, '#7d5b76');
  sky.addColorStop(1, '#e09a6c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Sun disk
  const sun = ctx.createRadialGradient(w * 0.72, h * 0.44, 4, w * 0.72, h * 0.44, 72);
  sun.addColorStop(0, '#fff2cf');
  sun.addColorStop(0.28, 'rgba(255, 198, 128, 0.75)');
  sun.addColorStop(1, 'rgba(255, 160, 100, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h);

  // Lighthouse cliff & tower
  ctx.fillStyle = '#252634';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.65);
  ctx.lineTo(w * 0.34, h * 0.56);
  ctx.lineTo(w * 0.44, h * 0.66);
  ctx.lineTo(0, h * 0.66);
  ctx.closePath();
  ctx.fill();

  // Lighthouse striped body
  const lx = w * 0.28;
  const ly = h * 0.58;
  ctx.fillStyle = '#e8dfd5';
  ctx.beginPath();
  ctx.moveTo(lx - 11, ly);
  ctx.lineTo(lx - 7, ly - 58);
  ctx.lineTo(lx + 7, ly - 58);
  ctx.lineTo(lx + 11, ly);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#b93c36';
  ctx.fillRect(lx - 9, ly - 22, 18, 10);
  ctx.fillRect(lx - 8, ly - 44, 16, 10);

  // Lantern room & beacon glow
  ctx.fillStyle = '#222634';
  ctx.fillRect(lx - 8, ly - 68, 16, 10);
  const beam = ctx.createRadialGradient(lx, ly - 63, 2, lx, ly - 63, 26);
  beam.addColorStop(0, '#fffbe0');
  beam.addColorStop(1, 'rgba(255, 235, 150, 0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.arc(lx, ly - 63, 26, 0, Math.PI * 2);
  ctx.fill();

  // Ocean waves
  const sea = ctx.createLinearGradient(0, h * 0.64, 0, h);
  sea.addColorStop(0, '#444666');
  sea.addColorStop(0.5, '#27314a');
  sea.addColorStop(1, '#141a2b');
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.64, w, h * 0.36);

  // Water shimmer
  for (let i = 0; i < 36; i++) {
    const ry = h * 0.66 + (i * 2.4);
    const rx = w * 0.72 + Math.sin(i * 1.9) * 34;
    const rw = 10 + (i % 6) * 7;
    ctx.fillStyle = `rgba(255, 206, 150, ${0.28 - (i / 180)})`;
    ctx.fillRect(rx - rw / 2, ry, rw, 1.5);
  }

  // Subtle natural ISO film grain (xorshift32 PRNG — no periodic banding)
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  let seed = 0x9e3779b9;
  for (let i = 0; i < d.length; i += 4) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const rand = ((seed >>> 0) / 0xffffffff) - 0.5;
    const grain = rand * 12;
    d[i] = Math.min(255, Math.max(0, d[i] + grain));
    d[i + 1] = Math.min(255, Math.max(0, d[i + 1] + grain));
    d[i + 2] = Math.min(255, Math.max(0, d[i + 2] + grain));
  }
  ctx.putImageData(img, 0, 0);

  return canvas;
}

export const SAMPLE_PHOTOS: SamplePhoto[] = [
  {
    id: 'harbor-lighthouse-lowres',
    name: 'Harbor Lighthouse (Low-Res)',
    description: 'Grainy 360×240 photo — ideal for Real-ESRGAN 2× / 4× AI Upscale',
    generate: createLowResDetailSample,
  },
  {
    id: 'dusk-mountains',
    name: 'Alpine Dusk',
    description: 'Hazy, cool twilight landscape — great for Auto Enhance',
    generate: createDuskMountainSample,
  },
  {
    id: 'still-life',
    name: 'Studio Still Life',
    description: 'Rich textures & tones — great for Vivid, Crisp & B&W',
    generate: createStudioStillLifeSample,
  },
  {
    id: 'neon-night',
    name: 'Rainy Neon',
    description: 'Dark low-light scene — great for Low-Light Rescue',
    generate: createNeonCitySample,
  },
];
