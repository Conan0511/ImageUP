export interface SamplePhoto {
  id: string;
  name: string;
  label: string;
  description: string;
  /** High-resolution studio photograph URL in public/samples/ */
  url: string;
  /** Loads a realistically degraded/low-res older-phone input canvas for live enhancement testing */
  loadCanvas: () => Promise<HTMLCanvasElement>;
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Could not load sample image: ${src}`));
    img.src = src;
  });
}

/**
 * Simulates an older/compressed low-res smartphone photo (soft focus, slight shadow flatness,
 * and subtle sensor grain) from a high-res photograph so the user can test real restoration
 * and Flagship Smart HDR directly on authentic photography.
 */
async function buildDegradedSampleCanvas(
  url: string,
  targetW = 540,
  noiseAmp = 7,
  flatness = 0.08
): Promise<HTMLCanvasElement> {
  const img = await loadImageElement(url);
  const ratio = img.naturalHeight / Math.max(1, img.naturalWidth);
  const w = targetW;
  const h = Math.max(1, Math.round(targetW * ratio));

  // Slight optical softness via intermediate downscale
  const softW = Math.round(w * 0.72);
  const softH = Math.round(h * 0.72);
  const soft = document.createElement('canvas');
  soft.width = softW;
  soft.height = softH;
  const sctx = soft.getContext('2d')!;
  sctx.imageSmoothingEnabled = true;
  sctx.imageSmoothingQuality = 'medium';
  sctx.drawImage(img, 0, 0, softW, softH);

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(soft, 0, 0, w, h);

  // Subtle deterministic sensor grain & slight flat older-phone contrast
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  let seed = (w * 73856093) ^ (h * 19349663);
  for (let i = 0; i < d.length; i += 4) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const n1 = ((seed & 0xff) / 255 - 0.5) * 2 * noiseAmp;
    const n2 = (((seed >> 8) & 0xff) / 255 - 0.5) * 2 * noiseAmp;
    const r = d[i] * (1 - flatness) + 124 * flatness + n1;
    const g = d[i + 1] * (1 - flatness) + 122 * flatness + n1 * 0.7 + n2 * 0.3;
    const b = d[i + 2] * (1 - flatness) + 120 * flatness + n2;
    d[i] = r < 0 ? 0 : r > 255 ? 255 : r;
    d[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
    d[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas;
}

const base = import.meta.env.BASE_URL;

export const SAMPLE_PHOTOS: SamplePhoto[] = [
  {
    id: 'portrait-golden',
    name: 'Natural Light Portrait',
    label: 'Portrait',
    description: 'Outdoor portrait (Unsplash) — tests face restoration & Smart HDR face relight',
    url: `${base}samples/portrait-golden.jpg`,
    loadCanvas: () => buildDegradedSampleCanvas(`${base}samples/portrait-golden.jpg`, 540, 7, 0.11),
  },
  {
    id: 'coastal-dusk',
    name: 'Capri Lighthouse Sunset',
    label: 'Lighthouse',
    description: 'Backlit sunset lighthouse (Unsplash) — tests Smart HDR shadow & highlight fusion',
    url: `${base}samples/coastal-dusk.jpg`,
    loadCanvas: () => buildDegradedSampleCanvas(`${base}samples/coastal-dusk.jpg`, 540, 8, 0.12),
  },
  {
    id: 'tokyo-rain',
    name: 'Rainy Tokyo Street',
    label: 'Night Street',
    description: 'Wet neon street reflections (Unsplash) — tests low-light denoise & Rich Contrast',
    url: `${base}samples/tokyo-rain.jpg`,
    loadCanvas: () => buildDegradedSampleCanvas(`${base}samples/tokyo-rain.jpg`, 540, 10, 0.10),
  },
  {
    id: 'cafe-morning',
    name: 'Morning Coffee Table',
    label: 'Coffee',
    description: 'Warm cafe espresso & latte art (Unsplash) — tests Photonic micro-texture',
    url: `${base}samples/cafe-morning.jpg`,
    loadCanvas: () => buildDegradedSampleCanvas(`${base}samples/cafe-morning.jpg`, 540, 6, 0.10),
  },
];
