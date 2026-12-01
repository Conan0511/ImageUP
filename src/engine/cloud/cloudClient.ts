export type CloudProvider = 'replicate' | 'fal';
export type CloudModelPreset = 'codeformer' | 'face-rescue' | 'ultra-upscale';

export interface CloudStatus {
  replicateConfigured: boolean;
  falConfigured: boolean;
}

export interface CloudModelOption {
  id: CloudModelPreset;
  name: string;
  badge: string;
  tagline: string;
  details: string;
  supportsFidelity: boolean;
  supportsBackgroundToggle: boolean;
}

export const CLOUD_MODELS: CloudModelOption[] = [
  {
    id: 'codeformer',
    name: 'Remini Face + HD',
    badge: 'Flagship',
    tagline: 'CodeFormer face restoration + Real-ESRGAN background HD',
    details: 'Restores blurry eyes, skin texture, hair & entire scene in ~2–5s.',
    supportsFidelity: true,
    supportsBackgroundToggle: true,
  },
  {
    id: 'face-rescue',
    name: 'Portrait Rescue',
    badge: 'Natural',
    tagline: 'GFPGAN v1.4 / Face Enhancer for soft portraits & old selfies',
    details: 'Fast natural facial recovery while keeping authentic expression.',
    supportsFidelity: false,
    supportsBackgroundToggle: false,
  },
  {
    id: 'ultra-upscale',
    name: 'Ultra HD + Faces',
    badge: 'Max Detail',
    tagline: 'Real-ESRGAN / AuraSR v2 full-photo super-resolution',
    details: 'Crisp scenery, text, architecture & clothing with face cleanup.',
    supportsFidelity: false,
    supportsBackgroundToggle: false,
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
    // Ignore storage quota / private mode errors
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
      backgroundEnhance: params.backgroundEnhance,
      faceUpsample: true,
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
