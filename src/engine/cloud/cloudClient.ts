export type CloudProvider = 'replicate' | 'fal';
export type CloudModelPreset =
  | 'topaz-pro'
  | 'crystal-seedvr'
  | 'recraft-crisp'
  | 'codeformer';

export interface CloudStatus {
  replicateConfigured: boolean;
  falConfigured: boolean;
}

export interface CloudModelOption {
  id: CloudModelPreset;
  nameByProvider: Record<CloudProvider, string>;
  badge: string;
  detailsByProvider: Record<CloudProvider, string>;
  supportsFidelity: boolean;
  supportsFaceToggle: boolean;
  supportsBackgroundToggle: boolean;
  supportsUpscale: boolean;
}

export const CLOUD_MODELS: CloudModelOption[] = [
  {
    id: 'topaz-pro',
    nameByProvider: {
      replicate: 'Topaz Photo AI',
      fal: 'Topaz Photo AI',
    },
    badge: 'Best Overall',
    detailsByProvider: {
      replicate:
        'Commercial industry standard — natural face recovery + Low-Res V2 photo restoration (beats Remini on face realism).',
      fal: 'Topaz Labs Low-Res V2 restoration with dedicated face enhancement — razor-sharp & faithful to identity.',
    },
    supportsFidelity: true,
    supportsFaceToggle: true,
    supportsBackgroundToggle: false,
    supportsUpscale: true,
  },
  {
    id: 'crystal-seedvr',
    nameByProvider: {
      replicate: 'Crystal Portrait HD',
      fal: 'SeedVR2 Diffusion',
    },
    badge: 'Next-Gen AI',
    detailsByProvider: {
      replicate:
        'Next-gen portrait & skin texture upscaler — preserves real skin pores & eyelashes with zero plastic look.',
      fal: 'ByteDance SeedVR2 Diffusion Transformer — SOTA 2025/2026 micro-texture, hair & compression artifact restoration.',
    },
    supportsFidelity: true,
    supportsFaceToggle: false,
    supportsBackgroundToggle: false,
    supportsUpscale: true,
  },
  {
    id: 'recraft-crisp',
    nameByProvider: {
      replicate: 'Recraft Crisp HD',
      fal: 'Recraft Crisp HD',
    },
    badge: 'Citrus Speed',
    detailsByProvider: {
      replicate:
        'Ultra-fast, flat ~$0.004/photo — clean, true-to-source sharpness without AI hallucination.',
      fal: 'Ultra-fast, flat ~$0.004/photo — clean Citrus-style sharpness for everyday photos & text.',
    },
    supportsFidelity: false,
    supportsFaceToggle: false,
    supportsBackgroundToggle: false,
    supportsUpscale: false,
  },
  {
    id: 'codeformer',
    nameByProvider: {
      replicate: 'CodeFormer Face Rescue',
      fal: 'CodeFormer Face Rescue',
    },
    badge: 'Extreme Blur',
    detailsByProvider: {
      replicate:
        'Classic Remini-style blind face reconstruction + Real-ESRGAN background for heavily blurred or old family photos.',
      fal: 'Classic Remini-style blind face reconstruction + Real-ESRGAN background for severely degraded portraits.',
    },
    supportsFidelity: true,
    supportsFaceToggle: false,
    supportsBackgroundToggle: true,
    supportsUpscale: true,
  },
];

export interface CloudEnhanceOutput {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  provider: CloudProvider;
  modelName: string;
  durationMs: number;
}

const STORAGE_KEY_PREFIX = 'imageup_cloud_key_';

export function getSavedProviderKey(provider: CloudProvider): string {
  try {
    return localStorage.getItem(`${STORAGE_KEY_PREFIX}${provider}`) || '';
  } catch {
    return '';
  }
}

export function saveProviderKey(provider: CloudProvider, key: string): void {
  try {
    const trimmed = key.trim();
    if (trimmed) {
      localStorage.setItem(`${STORAGE_KEY_PREFIX}${provider}`, trimmed);
    } else {
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}${provider}`);
    }
  } catch {
    // Ignore storage errors
  }
}

export async function fetchCloudStatus(): Promise<CloudStatus> {
  try {
    const res = await fetch('/api/status');
    if (!res.ok) return { replicateConfigured: false, falConfigured: false };
    return (await res.json()) as CloudStatus;
  } catch {
    return { replicateConfigured: false, falConfigured: false };
  }
}

function canvasToUploadDataUri(source: HTMLCanvasElement, maxDim = 1536): string {
  const scale = Math.min(1, maxDim / Math.max(source.width, source.height));
  const w = Math.max(1, Math.round(source.width * scale));
  const h = Math.max(1, Math.round(source.height * scale));
  const tmp = document.createElement('canvas');
  tmp.width = w;
  tmp.height = h;
  const ctx = tmp.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, w, h);
  return tmp.toDataURL('image/jpeg', 0.92);
}

function dataUriToCanvas(dataUri: string): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const ctx = c.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      resolve(c);
    };
    img.onerror = () => reject(new Error('Could not decode restored cloud image.'));
    img.src = dataUri;
  });
}

export async function runCloudReminiEnhance(params: {
  sourceCanvas: HTMLCanvasElement;
  provider: CloudProvider;
  model: CloudModelPreset;
  fidelity: number;
  upscale: 2 | 4;
  faceEnhance: boolean;
  backgroundEnhance: boolean;
  apiKeyOverride?: string;
  signal?: AbortSignal;
}): Promise<CloudEnhanceOutput> {
  const imageDataUri = canvasToUploadDataUri(params.sourceCanvas);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  const key = (params.apiKeyOverride ?? getSavedProviderKey(params.provider)).trim();
  if (key) {
    headers['X-Provider-Key'] = key;
  }

  const res = await fetch('/api/enhance', {
    method: 'POST',
    headers,
    signal: params.signal,
    body: JSON.stringify({
      provider: params.provider,
      model: params.model,
      imageDataUri,
      fidelity: params.fidelity,
      upscale: params.upscale,
      faceEnhance: params.faceEnhance,
      backgroundEnhance: params.backgroundEnhance,
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    imageDataUri?: string;
    provider?: CloudProvider;
    modelName?: string;
    durationMs?: number;
    error?: string;
  };

  if (!res.ok || !data.imageDataUri) {
    if (res.status === 404 || res.status === 405) {
      throw new Error(
        'Cloud Pro AI needs the ImageUP server (npm run dev). This hosted version runs the local GPU engine only — set Engine to Auto or Local GPU in Settings.'
      );
    }
    throw new Error(data.error || `Cloud enhancement failed (HTTP ${res.status}).`);
  }

  const canvas = await dataUriToCanvas(data.imageDataUri);
  return {
    canvas,
    width: canvas.width,
    height: canvas.height,
    provider: data.provider || params.provider,
    modelName: data.modelName || 'Cloud GPU AI',
    durationMs: data.durationMs || 0,
  };
}
