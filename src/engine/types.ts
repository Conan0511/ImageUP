export interface EnhancementSettings {
  exposure: number;    // -100 to 100
  contrast: number;    // -100 to 100
  highlights: number;  // -100 to 100
  shadows: number;     // -100 to 100
  whites: number;      // -100 to 100
  blacks: number;      // -100 to 100
  vibrance: number;    // -100 to 100
  saturation: number;  // -100 to 100
  temperature: number; // -100 to 100
  tint: number;        // -100 to 100
  clarity: number;     // 0 to 100
  sharpen: number;     // 0 to 100
  denoise: number;     // 0 to 100
  vignette: number;    // 0 to 100
  fade: number;        // 0 to 100
  monochrome: boolean;
}

export const DEFAULT_SETTINGS: EnhancementSettings = {
  exposure: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  whites: 0,
  blacks: 0,
  vibrance: 0,
  saturation: 0,
  temperature: 0,
  tint: 0,
  clarity: 0,
  sharpen: 0,
  denoise: 0,
  vignette: 0,
  fade: 0,
  monochrome: false,
};

export type PresetCategory = 'enhance' | 'portrait' | 'creative' | 'bw';

export interface PresetDefinition {
  id: string;
  name: string;
  tagline: string;
  category: PresetCategory;
  accent: string;
  isAuto?: boolean;
  settings: Partial<EnhancementSettings>;
}

export interface HistogramData {
  r: Uint32Array;
  g: Uint32Array;
  b: Uint32Array;
  luma: Uint32Array;
  maxVal: number;
}

export interface AutoEnhanceAnalysis {
  settings: EnhancementSettings;
  insights: string[];
  metrics: {
    meanLuma: number;
    dynamicRange: number;
    avgSaturation: number;
    tempBias: number;
    /** 0..1 estimated sensor / ISO noise level */
    noiseLevel: number;
  };
}

export type ExportFormat = 'image/jpeg' | 'image/png' | 'image/webp';

export interface ExportOptions {
  format: ExportFormat;
  quality: number; // 0.5 to 1.0
  scale: 1 | 2;
}
