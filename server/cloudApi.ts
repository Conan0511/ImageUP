import fs from 'node:fs';
import type { IncomingMessage, ServerResponse } from 'node:http';
import path from 'node:path';

export type CloudProvider = 'replicate' | 'fal';
export type CloudModelPreset = 'codeformer' | 'face-rescue' | 'ultra-upscale';

export interface CloudEnhanceRequest {
  provider: CloudProvider;
  model: CloudModelPreset;
  imageDataUri: string;
  fidelity: number; // 0..1 (higher = closer to original identity)
  upscale: 2 | 4;
  backgroundEnhance: boolean;
  faceUpsample: boolean;
}

export interface CloudEnhanceResponse {
  imageDataUri: string;
  provider: CloudProvider;
  modelName: string;
  durationMs: number;
}

const REPLICATE_VERSIONS: Record<CloudModelPreset, { version: string; label: string }> = {
  codeformer: {
    version: 'cc4956dd26fa5a7185d5660cc9100fab1b8070a1d1654a8bb5eb6d443b020bb2',
    label: 'CodeFormer (Face + Background HD)',
  },
  'face-rescue': {
    version: '0fbacf7afc6c144e5be9767cff80f25aff23e52b0708f17e20f9879b2f21516c',
    label: 'GFPGAN v1.4 (Portrait Restore)',
  },
  'ultra-upscale': {
    version: 'b3ef194191d13140337468c916c2c5b96dd0cb06dffc032a022a31807f6a5ea8',
    label: 'Real-ESRGAN + Face Enhance',
  },
};

const FAL_ENDPOINTS: Record<CloudModelPreset, { url: string; label: string }> = {
  codeformer: {
    url: 'https://fal.run/fal-ai/codeformer',
    label: 'CodeFormer (fal.ai GPU)',
  },
  'face-rescue': {
    url: 'https://fal.run/fal-ai/image-editing/face-enhancement',
    label: 'Face Enhancement (fal.ai GPU)',
  },
  'ultra-upscale': {
    url: 'https://fal.run/fal-ai/aura-sr',
    label: 'AuraSR v2 (fal.ai GPU)',
  },
};

/**
 * Loads .env variables from project root without requiring extra dependencies.
 */
function readLocalEnvFile(rootDir: string): Record<string, string> {
  const envPath = path.join(rootDir, '.env');
  const out: Record<string, string> = {};
  if (!fs.existsSync(envPath)) return out;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (val) out[key] = val;
  }
  return out;
}

function getEnvKey(rootDir: string, name: 'REPLICATE_API_TOKEN' | 'FAL_KEY'): string {
  if (process.env[name]) return process.env[name]!.trim();
  const fileEnv = readLocalEnvFile(rootDir);
  return (fileEnv[name] || '').trim();
}

function sendJson(res: ServerResponse, status: number, body: unknown): void {
  const payload = JSON.stringify(body);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(payload);
}

async function readJsonBody<T>(req: IncomingMessage, maxBytes = 24 * 1024 * 1024): Promise<T> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('Image payload too large (max 24 MB).'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(JSON.parse(raw) as T);
      } catch {
        reject(new Error('Invalid JSON request body.'));
      }
    });
    req.on('error', reject);
  });
}

async function fetchImageAsDataUri(imageUrl: string): Promise<string> {
  if (imageUrl.startsWith('data:image/')) return imageUrl;
  const resp = await fetch(imageUrl);
  if (!resp.ok) {
    throw new Error(`Failed to fetch restored image from cloud GPU (HTTP ${resp.status}).`);
  }
  const contentType = resp.headers.get('content-type') || 'image/png';
  const arrayBuf = await resp.arrayBuffer();
  const base64 = Buffer.from(arrayBuf).toString('base64');
  return `data:${contentType.split(';')[0]};base64,${base64}`;
}

async function runReplicate(
  payload: CloudEnhanceRequest,
  apiToken: string
): Promise<CloudEnhanceResponse> {
  const t0 = Date.now();
  const spec = REPLICATE_VERSIONS[payload.model];

  let input: Record<string, unknown>;
  if (payload.model === 'codeformer') {
    input = {
      image: payload.imageDataUri,
      codeformer_fidelity: Number(Math.max(0, Math.min(1, payload.fidelity)).toFixed(2)),
      background_enhance: payload.backgroundEnhance,
      face_upsample: payload.faceUpsample,
      upscale: payload.upscale,
    };
  } else if (payload.model === 'face-rescue') {
    input = {
      img: payload.imageDataUri,
      version: 'v1.4',
      scale: payload.upscale,
    };
  } else {
    input = {
      image: payload.imageDataUri,
      scale: payload.upscale,
      face_enhance: true,
    };
  }

  const createRes = await fetch('https://api.replicate.com/v1/predictions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiToken}`,
      'Content-Type': 'application/json',
      Prefer: 'wait=60',
    },
    body: JSON.stringify({
      version: spec.version,
      input,
    }),
  });

  const data = (await createRes.json().catch(() => ({}))) as {
    id?: string;
    status?: string;
    output?: string | string[];
    error?: string;
    detail?: string;
    urls?: { get?: string };
  };

  if (!createRes.ok) {
    throw new Error(
      data.detail || data.error || `Replicate API error (HTTP ${createRes.status}).`
    );
  }

  let prediction = data;
  let attempts = 0;
  while (
    prediction.status &&
    prediction.status !== 'succeeded' &&
    prediction.status !== 'failed' &&
    prediction.status !== 'canceled' &&
    attempts < 45
  ) {
    attempts++;
    await new Promise((r) => setTimeout(r, 1200));
    const pollUrl =
      prediction.urls?.get || `https://api.replicate.com/v1/predictions/${prediction.id}`;
    const pollRes = await fetch(pollUrl, {
      headers: { Authorization: `Bearer ${apiToken}` },
    });
    prediction = (await pollRes.json()) as typeof data;
  }

  if (prediction.status !== 'succeeded' || !prediction.output) {
    throw new Error(prediction.error || 'Replicate restoration did not complete.');
  }

  const outputUrl = Array.isArray(prediction.output)
    ? prediction.output[0]
    : prediction.output;

  const imageDataUri = await fetchImageAsDataUri(outputUrl);
  return {
    imageDataUri,
    provider: 'replicate',
    modelName: spec.label,
    durationMs: Date.now() - t0,
  };
}

async function runFal(
  payload: CloudEnhanceRequest,
  falKey: string
): Promise<CloudEnhanceResponse> {
  const t0 = Date.now();
  const spec = FAL_ENDPOINTS[payload.model];

  let body: Record<string, unknown>;
  if (payload.model === 'codeformer') {
    body = {
      image_url: payload.imageDataUri,
      codeformer_fidelity: Number(Math.max(0, Math.min(1, payload.fidelity)).toFixed(2)),
      background_enhance: payload.backgroundEnhance,
      face_upsample: payload.faceUpsample,
      upscale: payload.upscale,
    };
  } else if (payload.model === 'face-rescue') {
    body = {
      image_url: payload.imageDataUri,
    };
  } else {
    body = {
      image_url: payload.imageDataUri,
      checkpoint: 'v2',
      overlapping_tiles: true,
    };
  }

  const res = await fetch(spec.url, {
    method: 'POST',
    headers: {
      Authorization: `Key ${falKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  const data = (await res.json().catch(() => ({}))) as {
    image?: { url?: string };
    images?: { url?: string }[];
    detail?: string | { msg?: string }[];
    message?: string;
  };

  if (!res.ok) {
    const detailMsg = Array.isArray(data.detail)
      ? data.detail.map((d) => d.msg).join(', ')
      : data.detail;
    throw new Error(detailMsg || data.message || `fal.ai API error (HTTP ${res.status}).`);
  }

  const outputUrl = data.image?.url || data.images?.[0]?.url;
  if (!outputUrl) {
    throw new Error('fal.ai returned no output image URL.');
  }

  const imageDataUri = await fetchImageAsDataUri(outputUrl);
  return {
    imageDataUri,
    provider: 'fal',
    modelName: spec.label,
    durationMs: Date.now() - t0,
  };
}

export async function handleCloudApiRequest(
  req: IncomingMessage,
  res: ServerResponse,
  rootDir: string
): Promise<boolean> {
  const url = (req.url || '').split('?')[0];

  if (url === '/api/status' && req.method === 'GET') {
    sendJson(res, 200, {
      replicateConfigured: Boolean(getEnvKey(rootDir, 'REPLICATE_API_TOKEN')),
      falConfigured: Boolean(getEnvKey(rootDir, 'FAL_KEY')),
    });
    return true;
  }

  if (url === '/api/enhance' && req.method === 'POST') {
    try {
      const payload = await readJsonBody<CloudEnhanceRequest>(req);
      if (!payload.imageDataUri || !payload.imageDataUri.startsWith('data:image/')) {
        sendJson(res, 400, { error: 'Missing valid imageDataUri.' });
        return true;
      }

      const headerKey =
        typeof req.headers['x-provider-key'] === 'string'
          ? req.headers['x-provider-key'].trim()
          : '';

      if (payload.provider === 'replicate') {
        const token = headerKey || getEnvKey(rootDir, 'REPLICATE_API_TOKEN');
        if (!token) {
          sendJson(res, 401, {
            error:
              'Replicate API token not configured. Add REPLICATE_API_TOKEN to .env or paste it in Cloud Settings.',
          });
          return true;
        }
        const result = await runReplicate(payload, token);
        sendJson(res, 200, result);
        return true;
      }

      if (payload.provider === 'fal') {
        const falKey = headerKey || getEnvKey(rootDir, 'FAL_KEY');
        if (!falKey) {
          sendJson(res, 401, {
            error:
              'fal.ai API key not configured. Add FAL_KEY to .env or paste it in Cloud Settings.',
          });
          return true;
        }
        const result = await runFal(payload, falKey);
        sendJson(res, 200, result);
        return true;
      }

      sendJson(res, 400, { error: `Unsupported provider: ${payload.provider}` });
      return true;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Cloud GPU enhancement failed.';
      sendJson(res, 502, { error: message });
      return true;
    }
  }

  return false;
}
