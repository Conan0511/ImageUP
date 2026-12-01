import {
  AutoEnhanceAnalysis,
  DEFAULT_SETTINGS,
  EnhancementSettings,
} from './types';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Analyzes an image's luminance distribution, dynamic range, white balance cast,
 * and saturation to synthesize tailored one-click Auto-Enhance parameters.
 */
export function analyzeAutoEnhance(imageData: ImageData): AutoEnhanceAnalysis {
  const { data, width, height } = imageData;
  const totalPixels = width * height;
  // Subsample large images for instant analysis
  const stride = Math.max(1, Math.floor(totalPixels / 80_000));

  const lumaHist = new Uint32Array(256);
  let sampleCount = 0;
  let sumLuma = 0;
  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let wbCount = 0;
  let sumSat = 0;
  let darkPixels = 0;
  let brightPixels = 0;

  for (let i = 0; i < totalPixels; i += stride) {
    const idx = i * 4;
    const a = data[idx + 3];
    if (a < 20) continue;

    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];

    const luma = Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
    lumaHist[luma]++;
    sumLuma += luma;
    sampleCount++;

    if (luma < 52) darkPixels++;
    if (luma > 210) brightPixels++;

    // Trimmed pixels for white-balance estimation (ignore crushed blacks & blown highlights)
    if (luma > 25 && luma < 235) {
      sumR += r;
      sumG += g;
      sumB += b;
      wbCount++;
    }

    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    const sat = maxC > 0 ? (maxC - minC) / maxC : 0;
    sumSat += sat;
  }

  if (sampleCount === 0) {
    return {
      settings: { ...DEFAULT_SETTINGS },
      insights: ['Image has no visible pixels'],
      metrics: { meanLuma: 128, dynamicRange: 255, avgSaturation: 0, tempBias: 0 },
    };
  }

  const findPercentile = (p: number): number => {
    const target = sampleCount * p;
    let acc = 0;
    for (let i = 0; i < 256; i++) {
      acc += lumaHist[i];
      if (acc >= target) return i;
    }
    return 255;
  };

  const p01 = findPercentile(0.01);
  const p99 = findPercentile(0.99);
  const meanLuma = sumLuma / sampleCount;
  const dynamicRange = p99 - p01;
  const avgSat = sumSat / sampleCount;
  const darkRatio = darkPixels / sampleCount;
  const brightRatio = brightPixels / sampleCount;

  const settings: EnhancementSettings = { ...DEFAULT_SETTINGS };
  const insights: string[] = [];

  // 1. Exposure correction toward balanced midtone (~126)
  const targetMean = 126;
  const lumaDelta = targetMean - meanLuma;
  if (Math.abs(lumaDelta) > 10) {
    settings.exposure = Math.round(clamp(lumaDelta * 0.42, -32, 42));
    if (settings.exposure > 5) {
      insights.push(`Brightened underexposed exposure (+${settings.exposure})`);
    } else if (settings.exposure < -5) {
      insights.push(`Tamed bright exposure (${settings.exposure})`);
    }
  }

  // 2. Dynamic range expansion (whites, blacks, contrast)
  if (p01 > 16) {
    settings.blacks = Math.round(clamp(-(p01 - 8) * 0.75, -38, 0));
  }
  if (p99 < 238) {
    settings.whites = Math.round(clamp((244 - p99) * 0.65, 0, 38));
  }

  if (dynamicRange < 190) {
    const boost = clamp((210 - dynamicRange) * 0.25, 10, 32);
    settings.contrast = Math.round(boost);
    insights.push(`Expanded flat dynamic range (+${settings.contrast} contrast)`);
  } else {
    settings.contrast = 10;
  }

  // 3. Shadow & Highlight recovery
  if (darkRatio > 0.24) {
    settings.shadows = Math.round(clamp((darkRatio - 0.14) * 115, 12, 48));
    insights.push(`Recovered dark shadow detail (+${settings.shadows})`);
  } else if (darkRatio > 0.12) {
    settings.shadows = 12;
  }

  if (brightRatio > 0.16) {
    settings.highlights = Math.round(clamp(-(brightRatio - 0.08) * 110, -45, -10));
    insights.push(`Protected bright highlights (${settings.highlights})`);
  } else {
    settings.highlights = -10;
  }

  // 4. Gentle Gray-World White Balance correction
  let tempBias = 0;
  if (wbCount > 50) {
    const avgR = sumR / wbCount;
    const avgG = sumG / wbCount;
    const avgB = sumB / wbCount;
    const avgAll = (avgR + avgG + avgB) / 3;

    // Positive tempBias means image is currently warm (R > B); we gently counter it
    tempBias = (avgR - avgB) / Math.max(1, avgAll);
    const tintBias = (avgG - (avgR + avgB) * 0.5) / Math.max(1, avgAll);

    // Apply conservative correction (40% of cast) so intentional sunsets/moods aren't ruined
    const tempCorrection = Math.round(clamp(-tempBias * 65, -24, 24));
    const tintCorrection = Math.round(clamp(-tintBias * 45, -14, 14));

    if (Math.abs(tempCorrection) >= 4) {
      settings.temperature = tempCorrection;
      insights.push(
        tempCorrection > 0
          ? `Warmed cool color cast (+${tempCorrection})`
          : `Neutralized warm color cast (${tempCorrection})`
      );
    }
    if (Math.abs(tintCorrection) >= 4) {
      settings.tint = tintCorrection;
    }
  }

  // 5. Intelligent Vibrance (boost muted scenes, keep saturated ones natural)
  if (avgSat < 0.42) {
    settings.vibrance = Math.round(clamp((0.46 - avgSat) * 78, 12, 34));
    insights.push(`Enhanced natural color vibrance (+${settings.vibrance})`);
  } else if (avgSat > 0.65) {
    settings.vibrance = 4;
  } else {
    settings.vibrance = 12;
  }

  // 6. Micro-contrast (clarity) & subtle sharpening
  settings.clarity = dynamicRange < 175 ? 24 : 16;
  settings.sharpen = 20;
  if (darkRatio > 0.35 && meanLuma < 85) {
    settings.denoise = 18;
    insights.push('Applied light low-light noise smoothing');
  }

  if (insights.length === 0) {
    insights.push('Balanced tonal curve, clarity & subtle vibrance');
  }

  return {
    settings,
    insights,
    metrics: {
      meanLuma: Math.round(meanLuma),
      dynamicRange: Math.round(dynamicRange),
      avgSaturation: Math.round(avgSat * 100),
      tempBias: Math.round(tempBias * 100),
    },
  };
}
