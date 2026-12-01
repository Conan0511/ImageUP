import {
  AutoEnhanceAnalysis,
  DEFAULT_SETTINGS,
  EnhancementSettings,
  HistogramData,
} from '../types';
import { GPUEnhanceParams } from './webglEnhancer';

export type InstantModeId =
  | 'citrus-hd'
  | 'unblur-crisp'
  | 'portrait-natural'
  | 'lowlight-clean'
  | 'vivid-pop'
  | 'original';

export interface InstantModeDef {
  id: InstantModeId;
  name: string;
  tagline: string;
  badge?: string;
  accent: string;
  denoise: number;
  unblur: number;
  clarity: number;
  defaultScale: 1 | 2 | 4;
  /** Builds adaptive tone settings using the image's own AutoEnhanceAnalysis */
  buildTone: (analysis: AutoEnhanceAnalysis | null) => EnhancementSettings;
}

function clamp(v: number, min: number, max: number): number {
  return Math.round(Math.max(min, Math.min(max, v)));
}

export const INSTANT_MODES: InstantModeDef[] = [
  {
    id: 'citrus-hd',
    name: '1-Tap HD',
    tagline: 'Natural unblur, denoise, lighting & 2× HD clarity',
    badge: 'Citrus Style',
    accent: '#fb923c',
    denoise: 0.14,
    unblur: 0.78,
    clarity: 0.34,
    defaultScale: 2,
    buildTone: (a) => {
      if (!a) return { ...DEFAULT_SETTINGS, contrast: 12, vibrance: 14 };
      // Natural, balanced enhancement — never over-filtered
      return {
        ...DEFAULT_SETTINGS,
        exposure: clamp(a.settings.exposure * 0.85, -24, 30),
        contrast: clamp(a.settings.contrast * 0.85 + 4, 0, 26),
        highlights: clamp(a.settings.highlights * 0.9, -36, 0),
        shadows: clamp(a.settings.shadows * 0.9, 0, 38),
        whites: clamp(a.settings.whites * 0.85, 0, 28),
        blacks: clamp(a.settings.blacks * 0.8, -24, 0),
        temperature: clamp(a.settings.temperature * 0.75, -18, 18),
        tint: clamp(a.settings.tint * 0.7, -10, 10),
        vibrance: clamp(a.settings.vibrance * 0.85 + 4, 6, 28),
      };
    },
  },
  {
    id: 'unblur-crisp',
    name: 'Unblur & Crisp',
    tagline: 'Recovers soft focus, edges & compressed details',
    badge: 'Sharpest',
    accent: '#22d3ee',
    denoise: 0.24,
    unblur: 0.92,
    clarity: 0.42,
    defaultScale: 2,
    buildTone: (a) => ({
      ...DEFAULT_SETTINGS,
      exposure: a ? clamp(a.settings.exposure * 0.7, -20, 24) : 4,
      contrast: a ? clamp(a.settings.contrast + 8, 10, 32) : 18,
      highlights: a ? clamp(a.settings.highlights, -30, 0) : -10,
      shadows: a ? clamp(a.settings.shadows * 0.8, 0, 28) : 10,
      whites: 10,
      blacks: -10,
      vibrance: a ? clamp(a.settings.vibrance * 0.7 + 4, 4, 22) : 12,
    }),
  },
  {
    id: 'portrait-natural',
    name: 'Portrait Natural',
    tagline: 'Clean skin, crisp eyes & flattering warm light',
    accent: '#f472b6',
    denoise: 0.52,
    unblur: 0.44,
    clarity: 0.14,
    defaultScale: 2,
    buildTone: (a) => ({
      ...DEFAULT_SETTINGS,
      exposure: a ? clamp(a.settings.exposure * 0.75 + 6, -12, 28) : 8,
      contrast: 8,
      highlights: -18,
      shadows: a ? clamp(a.settings.shadows + 14, 16, 42) : 22,
      temperature: a ? clamp(a.settings.temperature * 0.5 + 8, -6, 18) : 8,
      tint: 3,
      vibrance: 14,
      saturation: -3,
      vignette: 10,
    }),
  },
  {
    id: 'lowlight-clean',
    name: 'Low-Light Clean',
    tagline: 'Strips heavy night grain & lifts dark shadows',
    accent: '#a78bfa',
    denoise: 0.78,
    unblur: 0.46,
    clarity: 0.22,
    defaultScale: 2,
    buildTone: (a) => ({
      ...DEFAULT_SETTINGS,
      exposure: a ? clamp(a.settings.exposure + 18, 12, 42) : 28,
      contrast: 10,
      highlights: -26,
      shadows: 52,
      whites: 10,
      blacks: -4,
      temperature: a ? clamp(a.settings.temperature * 0.6, -14, 14) : 0,
      vibrance: 18,
    }),
  },
  {
    id: 'vivid-pop',
    name: 'Vivid Social',
    tagline: 'Rich colors & punchy contrast for feeds',
    accent: '#facc15',
    denoise: 0.30,
    unblur: 0.70,
    clarity: 0.38,
    defaultScale: 2,
    buildTone: (a) => ({
      ...DEFAULT_SETTINGS,
      exposure: a ? clamp(a.settings.exposure * 0.8 + 4, -14, 24) : 6,
      contrast: 22,
      highlights: -16,
      shadows: 18,
      whites: 12,
      blacks: -10,
      temperature: a ? clamp(a.settings.temperature * 0.7 + 4, -12, 18) : 4,
      vibrance: 32,
      saturation: 8,
    }),
  },
  {
    id: 'original',
    name: 'Original',
    tagline: 'Unedited source photo',
    accent: '#71717a',
    denoise: 0,
    unblur: 0,
    clarity: 0,
    defaultScale: 1,
    buildTone: () => ({ ...DEFAULT_SETTINGS }),
  },
];

export function getInstantMode(id: InstantModeId): InstantModeDef {
  return INSTANT_MODES.find((m) => m.id === id) ?? INSTANT_MODES[0];
}

export function buildGPUParams(
  mode: InstantModeDef,
  scale: 1 | 2 | 4,
  strength: number, // 0..1
  tone: EnhancementSettings,
  detectedNoise = 0, // 0..1 auto-detected grain level
  extraSharpen = 0,
  extraDenoise = 0,
  extraClarity = 0
): GPUEnhanceParams {
  if (mode.id === 'original' && extraSharpen === 0 && extraDenoise === 0 && extraClarity === 0) {
    return {
      scale,
      denoise: 0,
      unblur: 0,
      clarity: 0,
      strength,
      tone,
    };
  }
  // Adaptive NLM denoise: stays gentle on clean sharp photos, ramps smoothly only where real grain exists
  const adaptiveDenoise = Math.min(
    1,
    Math.max(mode.denoise, 0.12 + detectedNoise * 0.82) * strength + extraDenoise / 100
  );
  return {
    scale,
    denoise: adaptiveDenoise,
    unblur: Math.min(1, mode.unblur * strength + extraSharpen / 100),
    clarity: Math.min(1, mode.clarity * strength + extraClarity / 100),
    strength,
    tone,
  };
}

export function computeHistogramFromCanvas(canvas: HTMLCanvasElement): HistogramData {
  // Sample on a tiny 320px canvas for <1ms histogram calculation
  const sampleW = Math.min(320, canvas.width);
  const sampleH = Math.max(1, Math.round((sampleW * canvas.height) / canvas.width));
  const tmp = document.createElement('canvas');
  tmp.width = sampleW;
  tmp.height = sampleH;
  const ctx = tmp.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(canvas, 0, 0, sampleW, sampleH);
  const data = ctx.getImageData(0, 0, sampleW, sampleH).data;

  const r = new Uint32Array(256);
  const g = new Uint32Array(256);
  const b = new Uint32Array(256);
  const luma = new Uint32Array(256);
  let maxVal = 1;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 20) continue;
    const rv = data[i];
    const gv = data[i + 1];
    const bv = data[i + 2];
    const lv = Math.round(0.2126 * rv + 0.7152 * gv + 0.0722 * bv);
    r[rv]++;
    g[gv]++;
    b[bv]++;
    luma[lv]++;
  }

  for (let i = 3; i < 253; i++) {
    if (r[i] > maxVal) maxVal = r[i];
    if (g[i] > maxVal) maxVal = g[i];
    if (b[i] > maxVal) maxVal = b[i];
    if (luma[i] > maxVal) maxVal = luma[i];
  }

  return { r, g, b, luma, maxVal };
}
