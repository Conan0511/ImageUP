import { applyWaveletColorFix } from '../gpu/webglEnhancer';

type OrtModule = typeof import('onnxruntime-web');
type OrtSession = import('onnxruntime-web').InferenceSession;

export interface BrowserAIOptions {
  upscale: 2 | 4;
  /** 0.2..1.0 — higher keeps more original face texture, lower gives stronger GFPGAN restoration */
  fidelity?: number;
  /** Run YuNet + GFPGAN v1.4 face restoration on detected faces (default true) */
  faceRestore?: boolean;
  /** Lock final brightness & color to original photo via StableSR 5-level Wavelet Fix (default true) */
  preserveBrightness?: boolean;
  signal?: AbortSignal;
  onStatus?: (message: string) => void;
}

export interface BrowserAIResult {
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
  facesRestored: number;
  backend: 'webgpu' | 'wasm';
  durationMs: number;
}

interface DetectedFace {
  score: number;
  bbox: [number, number, number, number];
  landmarks: [number, number][];
}

interface Similarity {
  a: number;
  b: number;
  tx: number;
  ty: number;
}

const ORT_VERSION = '1.21.0';
const ORT_WASM_CDN = `https://cdn.jsdelivr.net/npm/onnxruntime-web@${ORT_VERSION}/dist/`;
const CACHE_NAME = 'imageup-ai-models-v1';

const MODEL_URLS = {
  yunet:
    'https://huggingface.co/openpixels-app/browser-models/resolve/main/face_detection_yunet_2023mar.onnx',
  realesr:
    'https://huggingface.co/openpixels-app/browser-models/resolve/main/realesr_general_x4v3_dn50.onnx',
  gfpgan:
    'https://huggingface.co/openpixels-app/browser-models/resolve/main/gfpgan_1.4_w16.onnx',
} as const;

type ModelId = keyof typeof MODEL_URLS;

const MODEL_LABELS: Record<ModelId, string> = {
  yunet: 'Face Detector (0.2 MB)',
  realesr: 'Real-ESRGAN v3 (4.8 MB)',
  gfpgan: 'GFPGAN v1.4 Face AI (162 MB)',
};

// FFHQ 512x512 canonical 5-point landmarks expected by GFPGAN v1.4
const FFHQ_TEMPLATE: [number, number][] = [
  [192.98138, 239.94708],
  [318.90277, 240.1936],
  [256.63416, 314.01935],
  [201.26117, 371.41043],
  [313.08905, 371.15118],
];

// Elliptical paste-back mask in 512x512 crop coordinates (prevents square paste seams)
const MASK_CX = 256.0;
const MASK_CY = 300.0;
const MASK_RX = 152.0;
const MASK_RY = 204.0;

let ortPromise: Promise<{ ort: OrtModule; webgpu: boolean }> | null = null;
const sessionCache = new Map<string, { session: OrtSession; provider: 'webgpu' | 'wasm' }>();

function checkAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('Enhancement cancelled', 'AbortError');
  }
}

function nextTick(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

async function detectRealWebGPU(): Promise<boolean> {
  try {
    const nav = navigator as Navigator & {
      gpu?: { requestAdapter: () => Promise<unknown | null> };
    };
    if (!nav.gpu) return false;
    const adapter = await nav.gpu.requestAdapter();
    return Boolean(adapter);
  } catch {
    return false;
  }
}

async function loadOrt(): Promise<{ ort: OrtModule; webgpu: boolean }> {
  if (!ortPromise) {
    ortPromise = (async () => {
      const webgpu = await detectRealWebGPU();
      const ort = (webgpu
        ? await import('onnxruntime-web/webgpu')
        : await import('onnxruntime-web/wasm')) as unknown as OrtModule;

      ort.env.wasm.wasmPaths = ORT_WASM_CDN;
      // Single-threaded WASM works everywhere including GitHub Pages without COOP/COEP headers
      ort.env.wasm.numThreads = 1;
      ort.env.logLevel = 'error';
      return { ort, webgpu };
    })();
  }
  return ortPromise;
}

async function fetchModelBytes(
  id: ModelId,
  onStatus?: (msg: string) => void,
  signal?: AbortSignal
): Promise<Uint8Array> {
  checkAborted(signal);
  const url = MODEL_URLS[id];

  // Check browser Cache Storage first (zero network on repeat visits!)
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(url);
      if (cached) {
        const buf = await cached.arrayBuffer();
        if (buf.byteLength > 10_000) {
          return new Uint8Array(buf);
        }
      }
    } catch {
      // Cache Storage unavailable (e.g. private browsing) — continue with fetch
    }
  }

  onStatus?.(`Downloading ${MODEL_LABELS[id]} (cached once)…`);
  const resp = await fetch(url, { signal });
  if (!resp.ok) {
    throw new Error(`Failed to download ${MODEL_LABELS[id]} (HTTP ${resp.status})`);
  }

  const total = Number(resp.headers.get('content-length') || 0);
  let bytes: Uint8Array;

  if (resp.body && total > 1_000_000) {
    const reader = resp.body.getReader();
    const chunks: Uint8Array[] = [];
    let received = 0;
    let lastPct = -1;

    while (true) {
      checkAborted(signal);
      const { done, value } = await reader.read();
      if (done) break;
      if (value) {
        chunks.push(value);
        received += value.byteLength;
        const pct = Math.min(99, Math.round((received / total) * 100));
        if (pct !== lastPct && pct % 2 === 0) {
          lastPct = pct;
          onStatus?.(`Downloading ${MODEL_LABELS[id]} — ${pct}% (cached once)…`);
        }
      }
    }

    bytes = new Uint8Array(received);
    let offset = 0;
    for (const c of chunks) {
      bytes.set(c, offset);
      offset += c.byteLength;
    }
  } else {
    bytes = new Uint8Array(await resp.arrayBuffer());
  }

  // Persist in Cache Storage for instant offline reuse
  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(CACHE_NAME);
      const cacheBytes = new Uint8Array(bytes.byteLength);
      cacheBytes.set(bytes);
      await cache.put(
        url,
        new Response(cacheBytes.buffer, {
          headers: { 'Content-Type': 'application/octet-stream' },
        })
      );
    } catch {
      // Ignore quota errors gracefully
    }
  }

  return bytes;
}

async function getSession(
  id: ModelId,
  preferCpu = false,
  onStatus?: (msg: string) => void,
  signal?: AbortSignal
): Promise<{ ort: OrtModule; session: OrtSession; provider: 'webgpu' | 'wasm' }> {
  const { ort, webgpu } = await loadOrt();
  const key = `${id}:${preferCpu ? 'wasm' : 'auto'}`;
  const existing = sessionCache.get(key);
  if (existing) {
    return { ort, ...existing };
  }

  const bytes = await fetchModelBytes(id, onStatus, signal);
  checkAborted(signal);
  onStatus?.(`Initializing ${MODEL_LABELS[id]}…`);
  await nextTick();

  const tryWebGPU = webgpu && !preferCpu;
  if (tryWebGPU) {
    try {
      const session = await ort.InferenceSession.create(bytes, {
        executionProviders: ['webgpu'],
        graphOptimizationLevel: 'all',
      });
      sessionCache.set(key, { session, provider: 'webgpu' });
      return { ort, session, provider: 'webgpu' };
    } catch (err) {
      console.warn(`[ImageUP] WebGPU init failed for ${id}, falling back to WASM:`, err);
    }
  }

  const session = await ort.InferenceSession.create(bytes, {
    executionProviders: ['wasm'],
    graphOptimizationLevel: 'all',
  });
  sessionCache.set(key, { session, provider: 'wasm' });
  return { ort, session, provider: 'wasm' };
}

function resizeCanvas(source: HTMLCanvasElement, w: number, h: number): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(source, 0, 0, w, h);
  return c;
}

// ============================================================================
// 1. OpenCV YuNet 5-Point Face Detection (face_detection_yunet_2023mar.onnx)
// ============================================================================

async function detectFaces(
  source: HTMLCanvasElement,
  onStatus?: (msg: string) => void,
  signal?: AbortSignal
): Promise<DetectedFace[]> {
  const { ort, session } = await getSession('yunet', false, onStatus, signal);
  const DETECT_SIZE = 640;
  const scale = DETECT_SIZE / Math.max(source.width, source.height, 1);
  const nw = Math.max(1, Math.min(DETECT_SIZE, Math.round(source.width * scale)));
  const nh = Math.max(1, Math.min(DETECT_SIZE, Math.round(source.height * scale)));

  const letterbox = document.createElement('canvas');
  letterbox.width = DETECT_SIZE;
  letterbox.height = DETECT_SIZE;
  const lctx = letterbox.getContext('2d', { willReadFrequently: true })!;
  lctx.fillStyle = '#000';
  lctx.fillRect(0, 0, DETECT_SIZE, DETECT_SIZE);
  lctx.drawImage(source, 0, 0, nw, nh);
  const rgba = lctx.getImageData(0, 0, DETECT_SIZE, DETECT_SIZE).data;

  // YuNet expects NCHW BGR float32 in [0, 255]
  const plane = DETECT_SIZE * DETECT_SIZE;
  const input = new Float32Array(3 * plane);
  for (let i = 0; i < plane; i++) {
    const p = i * 4;
    input[i] = rgba[p + 2]; // B
    input[plane + i] = rgba[p + 1]; // G
    input[2 * plane + i] = rgba[p]; // R
  }

  const inputName = session.inputNames[0] || 'input';
  const outputs = await session.run({
    [inputName]: new ort.Tensor('float32', input, [1, 3, DETECT_SIZE, DETECT_SIZE]),
  });

  const faces: DetectedFace[] = [];
  const strides = [8, 16, 32] as const;

  for (const stride of strides) {
    const cls = outputs[`cls_${stride}`]?.data as Float32Array | undefined;
    const obj = outputs[`obj_${stride}`]?.data as Float32Array | undefined;
    const bbox = outputs[`bbox_${stride}`]?.data as Float32Array | undefined;
    const kps = outputs[`kps_${stride}`]?.data as Float32Array | undefined;
    if (!cls || !obj || !bbox || !kps) continue;

    const cols = DETECT_SIZE / stride;
    for (let r = 0; r < cols; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        const cVal = Math.max(0, Math.min(1, cls[i]));
        const oVal = Math.max(0, Math.min(1, obj[i]));
        const score = Math.sqrt(cVal * oVal);
        if (score < 0.55) continue;

        const cx = (c + bbox[i * 4]) * stride;
        const cy = (r + bbox[i * 4 + 1]) * stride;
        const bw = Math.exp(bbox[i * 4 + 2]) * stride;
        const bh = Math.exp(bbox[i * 4 + 3]) * stride;

        const landmarks: [number, number][] = [];
        for (let k = 0; k < 5; k++) {
          landmarks.push([
            ((c + kps[i * 10 + k * 2]) * stride) / scale,
            ((r + kps[i * 10 + k * 2 + 1]) * stride) / scale,
          ]);
        }

        faces.push({
          score,
          bbox: [(cx - bw / 2) / scale, (cy - bh / 2) / scale, bw / scale, bh / scale],
          landmarks,
        });
      }
    }
  }

  for (const t of Object.values(outputs)) {
    (t as { dispose?: () => void }).dispose?.();
  }

  faces.sort((a, b) => b.score - a.score);

  // Non-Maximum Suppression (IOU 0.3)
  const keep: DetectedFace[] = [];
  for (const f of faces) {
    let overlap = false;
    for (const k of keep) {
      const x1 = Math.max(f.bbox[0], k.bbox[0]);
      const y1 = Math.max(f.bbox[1], k.bbox[1]);
      const x2 = Math.min(f.bbox[0] + f.bbox[2], k.bbox[0] + k.bbox[2]);
      const y2 = Math.min(f.bbox[1] + f.bbox[3], k.bbox[1] + k.bbox[3]);
      const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
      const union = f.bbox[2] * f.bbox[3] + k.bbox[2] * k.bbox[3] - inter;
      if (union > 0 && inter / union >= 0.3) {
        overlap = true;
        break;
      }
    }
    if (!overlap) keep.push(f);
  }

  return keep;
}

// ============================================================================
// 2. Real-ESRGAN General v3 Tiled De-JPEG & 4x Upscale (4.8 MB)
// ============================================================================

async function runRealESRGAN(
  source: HTMLCanvasElement,
  targetScale: 2 | 4,
  onStatus?: (msg: string) => void,
  signal?: AbortSignal
): Promise<{ canvas: HTMLCanvasElement; provider: 'webgpu' | 'wasm' }> {
  const { ort, session, provider } = await getSession('realesr', false, onStatus, signal);
  const MODEL_SCALE = 4;

  // Smart working resolution: compressed social photos (>512px) clean up BOTH faster AND better
  // when pre-scaled to ~512px so 4x Real-ESRGAN rebuilds ~2048px crisp HD without blocky 8x8 DCT ghosts.
  const maxWorkEdge = provider === 'webgpu' ? 640 : 480;
  const srcMax = Math.max(source.width, source.height);
  const workScale = srcMax > maxWorkEdge ? maxWorkEdge / srcMax : 1;
  const workW = Math.max(32, Math.round(source.width * workScale));
  const workH = Math.max(32, Math.round(source.height * workScale));

  const workCanvas = workScale < 0.999 ? resizeCanvas(source, workW, workH) : source;
  const workRgba = workCanvas
    .getContext('2d', { willReadFrequently: true })!
    .getImageData(0, 0, workW, workH).data;

  const TILE = provider === 'webgpu' ? 256 : 192;
  const OVERLAP = 16;
  const PAD = TILE + 2 * OVERLAP;

  // Plan tiles covering workW x workH with edge shift so no tiny slivers exist
  const xs: number[] = [];
  for (let x = 0; x < workW; x += TILE) {
    xs.push(workW > TILE ? Math.min(x, workW - TILE) : 0);
    if (x + TILE >= workW) break;
  }
  const ys: number[] = [];
  for (let y = 0; y < workH; y += TILE) {
    ys.push(workH > TILE ? Math.min(y, workH - TILE) : 0);
    if (y + TILE >= workH) break;
  }

  const outW = workW * MODEL_SCALE;
  const outH = workH * MODEL_SCALE;
  const accumR = new Float32Array(outW * outH);
  const accumG = new Float32Array(outW * outH);
  const accumB = new Float32Array(outW * outH);
  const accumW = new Float32Array(outW * outH);

  const totalTiles = xs.length * ys.length;
  let tileIdx = 0;
  const inputName = session.inputNames[0] || 'input';
  const outputName = session.outputNames[0] || 'output';
  const tileInput = new Float32Array(3 * PAD * PAD);
  const planeIn = PAD * PAD;

  for (const ty of ys) {
    for (const tx of xs) {
      checkAborted(signal);
      const tw = Math.min(TILE, workW - tx);
      const th = Math.min(TILE, workH - ty);

      // Extract padded square tile [1, 3, PAD, PAD] RGB [0, 1] with edge replication
      const xStart = tx - OVERLAP;
      const yStart = ty - OVERLAP;
      for (let py = 0; py < PAD; py++) {
        const sy = Math.max(0, Math.min(workH - 1, yStart + py));
        const rowOff = sy * workW;
        const dstRow = py * PAD;
        for (let px = 0; px < PAD; px++) {
          const sx = Math.max(0, Math.min(workW - 1, xStart + px));
          const sp = (rowOff + sx) * 4;
          const di = dstRow + px;
          tileInput[di] = workRgba[sp] / 255;
          tileInput[planeIn + di] = workRgba[sp + 1] / 255;
          tileInput[2 * planeIn + di] = workRgba[sp + 2] / 255;
        }
      }

      onStatus?.(
        `Cleaning compression & upscaling (${tileIdx + 1}/${totalTiles})…`
      );
      await nextTick();

      const feeds = { [inputName]: new ort.Tensor('float32', tileInput, [1, 3, PAD, PAD]) };
      const results = await session.run(feeds);
      const outTensor = results[outputName];
      const outData = outTensor.data as Float32Array;

      const outPad = PAD * MODEL_SCALE;
      const planeOut = outPad * outPad;
      const validW = (tw + 2 * OVERLAP) * MODEL_SCALE;
      const validH = (th + 2 * OVERLAP) * MODEL_SCALE;
      const ramp = OVERLAP * MODEL_SCALE;

      const hasLeft = tx > 0;
      const hasRight = tx + tw < workW;
      const hasTop = ty > 0;
      const hasBottom = ty + th < workH;

      for (let oy = 0; oy < validH; oy++) {
        const gy = (yStart * MODEL_SCALE) + oy;
        if (gy < 0 || gy >= outH) continue;

        let wy = 1.0;
        if (hasTop && oy < ramp) wy = Math.min(wy, (oy + 0.5) / ramp);
        if (hasBottom && oy >= validH - ramp) wy = Math.min(wy, (validH - oy - 0.5) / ramp);

        const srcRow = oy * outPad;
        const dstRow = gy * outW;
        for (let ox = 0; ox < validW; ox++) {
          const gx = (xStart * MODEL_SCALE) + ox;
          if (gx < 0 || gx >= outW) continue;

          let wx = 1.0;
          if (hasLeft && ox < ramp) wx = Math.min(wx, (ox + 0.5) / ramp);
          if (hasRight && ox >= validW - ramp) wx = Math.min(wx, (validW - ox - 0.5) / ramp);

          const w = Math.max(1e-4, wx * wy);
          const si = srcRow + ox;
          const di = dstRow + gx;
          accumR[di] += Math.max(0, Math.min(1, outData[si])) * w;
          accumG[di] += Math.max(0, Math.min(1, outData[planeOut + si])) * w;
          accumB[di] += Math.max(0, Math.min(1, outData[2 * planeOut + si])) * w;
          accumW[di] += w;
        }
      }

      (outTensor as { dispose?: () => void }).dispose?.();
      tileIdx++;
    }
  }

  // Write merged Real-ESRGAN output canvas
  const fullOut = document.createElement('canvas');
  fullOut.width = outW;
  fullOut.height = outH;
  const fctx = fullOut.getContext('2d')!;
  const imgData = fctx.createImageData(outW, outH);
  const dst = imgData.data;

  for (let i = 0; i < outW * outH; i++) {
    const inv = accumW[i] > 0 ? 255 / accumW[i] : 0;
    const p = i * 4;
    dst[p] = Math.round(accumR[i] * inv);
    dst[p + 1] = Math.round(accumG[i] * inv);
    dst[p + 2] = Math.round(accumB[i] * inv);
    dst[p + 3] = 255;
  }
  fctx.putImageData(imgData, 0, 0);

  // Land cleanly on target resolution (cap at 3072px so memory stays snappy on all devices)
  const capDim = 3072;
  const desiredMax = Math.min(capDim, Math.max(source.width, source.height) * targetScale);
  const desiredScale = desiredMax / Math.max(source.width, source.height);
  const finalW = Math.max(1, Math.round(source.width * desiredScale));
  const finalH = Math.max(1, Math.round(source.height * desiredScale));

  const finalCanvas =
    finalW === outW && finalH === outH ? fullOut : resizeCanvas(fullOut, finalW, finalH);

  return { canvas: finalCanvas, provider };
}

// ============================================================================
// 3. GFPGAN v1.4 Aligned Face Restoration (gfpgan_1.4_w16.onnx)
// ============================================================================

function canonicalLandmarks(lm: [number, number][]): [number, number][] {
  const out = lm.map(([x, y]) => [x, y] as [number, number]);
  if (out[0][0] > out[1][0]) [out[0], out[1]] = [out[1], out[0]];
  if (out[3][0] > out[4][0]) [out[3], out[4]] = [out[4], out[3]];
  return out;
}

function fitSimilarity(src: [number, number][], dst: [number, number][]): Similarity {
  const n = src.length;
  let sx = 0,
    sy = 0,
    ux = 0,
    uy = 0;
  for (let i = 0; i < n; i++) {
    sx += src[i][0];
    sy += src[i][1];
    ux += dst[i][0];
    uy += dst[i][1];
  }
  sx /= n;
  sy /= n;
  ux /= n;
  uy /= n;

  let numA = 0,
    numB = 0,
    den = 0;
  for (let i = 0; i < n; i++) {
    const x = src[i][0] - sx;
    const y = src[i][1] - sy;
    const u = dst[i][0] - ux;
    const v = dst[i][1] - uy;
    numA += x * u + y * v;
    numB += x * v - y * u;
    den += x * x + y * y;
  }
  if (Math.abs(den) < 1e-9) den = 1e-9;
  const a = numA / den;
  const b = numB / den;
  return {
    a,
    b,
    tx: ux - a * sx + b * sy,
    ty: uy - b * sx - a * sy,
  };
}

function invertSimilarity(t: Similarity, u: number, v: number): [number, number] {
  const du = u - t.tx;
  const dv = v - t.ty;
  const s2 = t.a * t.a + t.b * t.b;
  return [(t.a * du + t.b * dv) / s2, (t.a * dv - t.b * du) / s2];
}

function applySimilarity(t: Similarity, x: number, y: number): [number, number] {
  return [t.a * x - t.b * y + t.tx, t.b * x + t.a * y + t.ty];
}

function looksDegenerate(data: Float32Array): boolean {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < data.length; i += 4) {
    const v = data[i];
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  return hi - lo < 0.5;
}

function sampleBilinearRgba(
  rgba: Uint8ClampedArray,
  w: number,
  h: number,
  x: number,
  y: number
): [number, number, number] | null {
  if (x < -0.5 || y < -0.5 || x > w - 0.5 || y > h - 0.5) return null;
  const cx = Math.max(0, Math.min(w - 1, x));
  const cy = Math.max(0, Math.min(h - 1, y));
  const x0 = Math.floor(cx);
  const y0 = Math.floor(cy);
  const x1 = Math.min(w - 1, x0 + 1);
  const y1 = Math.min(h - 1, y0 + 1);
  const fx = cx - x0;
  const fy = cy - y0;

  const p00 = (y0 * w + x0) * 4;
  const p10 = (y0 * w + x1) * 4;
  const p01 = (y1 * w + x0) * 4;
  const p11 = (y1 * w + x1) * 4;

  const w00 = (1 - fx) * (1 - fy);
  const w10 = fx * (1 - fy);
  const w01 = (1 - fx) * fy;
  const w11 = fx * fy;

  return [
    rgba[p00] * w00 + rgba[p10] * w10 + rgba[p01] * w01 + rgba[p11] * w11,
    rgba[p00 + 1] * w00 + rgba[p10 + 1] * w10 + rgba[p01 + 1] * w01 + rgba[p11 + 1] * w11,
    rgba[p00 + 2] * w00 + rgba[p10 + 2] * w10 + rgba[p01 + 2] * w01 + rgba[p11 + 2] * w11,
  ];
}

function sampleBilinearChw(
  chw: Float32Array,
  size: number,
  u: number,
  v: number
): [number, number, number] {
  const cx = Math.max(0, Math.min(size - 1, u));
  const cy = Math.max(0, Math.min(size - 1, v));
  const x0 = Math.floor(cx);
  const y0 = Math.floor(cy);
  const x1 = Math.min(size - 1, x0 + 1);
  const y1 = Math.min(size - 1, y0 + 1);
  const fx = cx - x0;
  const fy = cy - y0;
  const plane = size * size;

  const i00 = y0 * size + x0;
  const i10 = y0 * size + x1;
  const i01 = y1 * size + x0;
  const i11 = y1 * size + x1;

  const w00 = (1 - fx) * (1 - fy);
  const w10 = fx * (1 - fy);
  const w01 = (1 - fx) * fy;
  const w11 = fx * fy;

  const read = (c: number) => {
    const off = c * plane;
    const val =
      chw[off + i00] * w00 +
      chw[off + i10] * w10 +
      chw[off + i01] * w01 +
      chw[off + i11] * w11;
    return Math.max(0, Math.min(255, (val + 1.0) * 127.5));
  };

  return [read(0), read(1), read(2)];
}

async function restoreDetectedFaces(
  sourceCanvas: HTMLCanvasElement,
  targetCanvas: HTMLCanvasElement,
  faces: DetectedFace[],
  strength: number,
  onStatus?: (msg: string) => void,
  signal?: AbortSignal
): Promise<number> {
  if (faces.length === 0) return 0;

  let sessInfo = await getSession('gfpgan', false, onStatus, signal);
  const srcRgba = sourceCanvas
    .getContext('2d', { willReadFrequently: true })!
    .getImageData(0, 0, sourceCanvas.width, sourceCanvas.height).data;
  const tctx = targetCanvas.getContext('2d', { willReadFrequently: true })!;
  const targetImg = tctx.getImageData(0, 0, targetCanvas.width, targetCanvas.height);
  const targetRgba = targetImg.data;

  const ratioX = targetCanvas.width / sourceCanvas.width;
  const ratioY = targetCanvas.height / sourceCanvas.height;
  const FACE_SIZE = 512;
  const plane = FACE_SIZE * FACE_SIZE;
  let checkedWebGPU = false;

  for (let idx = 0; idx < faces.length; idx++) {
    checkAborted(signal);
    onStatus?.(
      faces.length > 1
        ? `Restoring face ${idx + 1} of ${faces.length} (GFPGAN v1.4)…`
        : 'Restoring eyes, skin & facial detail (GFPGAN v1.4)…'
    );
    await nextTick();

    const lm = canonicalLandmarks(faces[idx].landmarks);
    const sim = fitSimilarity(lm, FFHQ_TEMPLATE);

    // 1. Align face into 512x512 NCHW RGB [-1, 1]
    const crop = new Float32Array(3 * plane);
    for (let v = 0; v < FACE_SIZE; v++) {
      for (let u = 0; u < FACE_SIZE; u++) {
        const [sx, sy] = invertSimilarity(sim, u, v);
        const px = sampleBilinearRgba(srcRgba, sourceCanvas.width, sourceCanvas.height, sx, sy) ?? [
          135, 133, 132,
        ];
        const i = v * FACE_SIZE + u;
        crop[i] = px[0] / 127.5 - 1.0;
        crop[plane + i] = px[1] / 127.5 - 1.0;
        crop[2 * plane + i] = px[2] / 127.5 - 1.0;
      }
    }

    const inputName = sessInfo.session.inputNames[0] || 'input';
    const outputName = sessInfo.session.outputNames[0] || 'output';
    let results = await sessInfo.session.run({
      [inputName]: new sessInfo.ort.Tensor('float32', crop, [1, 3, FACE_SIZE, FACE_SIZE]),
    });
    let outTensor = results[outputName];
    let outData = outTensor.data as Float32Array;

    // Sanity check WebGPU output (falls back cleanly to WASM if GPU driver emits flat wash)
    if (!checkedWebGPU) {
      checkedWebGPU = true;
      if (sessInfo.provider === 'webgpu' && looksDegenerate(outData)) {
        console.warn('[ImageUP] GFPGAN WebGPU output looked flat — retrying cleanly on WASM');
        (outTensor as { dispose?: () => void }).dispose?.();
        sessionCache.delete('gfpgan:auto');
        sessInfo = await getSession('gfpgan', true, onStatus, signal);
        const iName = sessInfo.session.inputNames[0] || 'input';
        const oName = sessInfo.session.outputNames[0] || 'output';
        results = await sessInfo.session.run({
          [iName]: new sessInfo.ort.Tensor('float32', crop, [1, 3, FACE_SIZE, FACE_SIZE]),
        });
        outTensor = results[oName];
        outData = outTensor.data as Float32Array;
      }
    }

    // 2. Compute bounding box of the aligned 512x512 face in target coordinates
    const corners: [number, number][] = [
      invertSimilarity(sim, 0, 0),
      invertSimilarity(sim, FACE_SIZE, 0),
      invertSimilarity(sim, 0, FACE_SIZE),
      invertSimilarity(sim, FACE_SIZE, FACE_SIZE),
    ];
    let minX = targetCanvas.width;
    let minY = targetCanvas.height;
    let maxX = 0;
    let maxY = 0;
    for (const [cx, cy] of corners) {
      const tx = cx * ratioX;
      const ty = cy * ratioY;
      if (tx < minX) minX = tx;
      if (ty < minY) minY = ty;
      if (tx > maxX) maxX = tx;
      if (ty > maxY) maxY = ty;
    }

    const x0 = Math.max(0, Math.floor(minX));
    const y0 = Math.max(0, Math.floor(minY));
    const x1 = Math.min(targetCanvas.width - 1, Math.ceil(maxX));
    const y1 = Math.min(targetCanvas.height - 1, Math.ceil(maxY));

    // Smooth elliptical feather mask in crop space (zero square cut lines!)
    const featherNorm = 34 / MASK_RX; // ~0.22 smooth ramp near edge of face ellipse
    for (let ty = y0; ty <= y1; ty++) {
      const sy = ty / ratioY;
      for (let tx = x0; tx <= x1; tx++) {
        const sx = tx / ratioX;
        const [u, v] = applySimilarity(sim, sx, sy);
        if (u < 0 || v < 0 || u >= FACE_SIZE || v >= FACE_SIZE) continue;

        const dx = (u - MASK_CX) / MASK_RX;
        const dy = (v - MASK_CY) / MASK_RY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist >= 1.0) continue;

        let mask = 1.0;
        if (dist > 1.0 - featherNorm) {
          const t = (1.0 - dist) / featherNorm;
          mask = t * t * (3.0 - 2.0 * t); // C1 smoothstep
        }

        const alpha = mask * strength;
        if (alpha <= 0.002) continue;

        const [rr, rg, rb] = sampleBilinearChw(outData, FACE_SIZE, u, v);
        const p = (ty * targetCanvas.width + tx) * 4;
        targetRgba[p] = Math.round(targetRgba[p] * (1 - alpha) + rr * alpha);
        targetRgba[p + 1] = Math.round(targetRgba[p + 1] * (1 - alpha) + rg * alpha);
        targetRgba[p + 2] = Math.round(targetRgba[p + 2] * (1 - alpha) + rb * alpha);
      }
    }

    (outTensor as { dispose?: () => void }).dispose?.();
  }

  tctx.putImageData(targetImg, 0, 0);
  return faces.length;
}

// ============================================================================
// Public Entry Point: Complete Citrus-Grade In-Browser AI Restore
// ============================================================================

export async function runBrowserCitrusRestore(
  sourceCanvas: HTMLCanvasElement,
  options: BrowserAIOptions
): Promise<BrowserAIResult> {
  const t0 = performance.now();
  const {
    upscale,
    fidelity = 0.75,
    faceRestore = true,
    preserveBrightness = true,
    signal,
    onStatus,
  } = options;

  checkAborted(signal);

  // Step 1: Real-ESRGAN General v3 removes heavy JPEG blocks & sharpens clothing/hair/background
  const sr = await runRealESRGAN(sourceCanvas, upscale, onStatus, signal);
  let resultCanvas = sr.canvas;
  let facesRestored = 0;

  // Step 2: OpenCV YuNet face detection + GFPGAN v1.4 generative face restoration
  if (faceRestore) {
    checkAborted(signal);
    onStatus?.('Detecting faces…');
    const faces = await detectFaces(sourceCanvas, onStatus, signal);

    if (faces.length > 0) {
      // Higher fidelity (1.0) = gentler blend (0.78); lower fidelity (0.2) = full GFPGAN (0.98)
      const faceStrength = Math.max(0.72, Math.min(0.98, 1.02 - fidelity * 0.16));
      facesRestored = await restoreDetectedFaces(
        sourceCanvas,
        resultCanvas,
        faces,
        faceStrength,
        onStatus,
        signal
      );
    }
  }

  // Step 3: StableSR 5-level Wavelet Brightness & Color Lock (preserves exact original lighting!)
  if (preserveBrightness) {
    checkAborted(signal);
    onStatus?.('Locking original brightness & skin tone…');
    await nextTick();
    resultCanvas = applyWaveletColorFix(resultCanvas, sourceCanvas, 0.92);
  }

  const durationMs = Math.max(1, Math.round(performance.now() - t0));
  return {
    canvas: resultCanvas,
    width: resultCanvas.width,
    height: resultCanvas.height,
    facesRestored,
    backend: sr.provider,
    durationMs,
  };
}
