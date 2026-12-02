/// <reference lib="webworker" />

type OrtModule = typeof import('onnxruntime-web');
type OrtSession = import('onnxruntime-web').InferenceSession;
type WebSRWebGLInstance = import('@websr/webgl').default;

export type AIBackend = 'webgpu' | 'webgl2' | 'wasm';

export interface AIWorkerRequest {
  type: 'enhance';
  jobId: number;
  /** Source photo RGBA (capped at <=2048px on longest edge for face cropping) */
  srcRgba: Uint8ClampedArray;
  srcW: number;
  srcH: number;
  /** Original un-capped source longest edge so target resolution calculation stays exact */
  origMaxEdge: number;
  /** Pre-letterboxed 640x640 RGBA for YuNet face detection (omitted if faceRestore=false) */
  detectRgba?: Uint8ClampedArray;
  detectScale?: number;
  upscale: 2 | 4;
  fidelity: number;
  faceRestore: boolean;
}

export interface AIWorkerCancelRequest {
  type: 'cancel';
  jobId: number;
}

export interface AIWorkerPrewarmRequest {
  type: 'prewarm';
}

export interface AIWorkerDetectFacesRequest {
  type: 'detectFaces';
  jobId: number;
  detectRgba: Uint8ClampedArray;
  detectScale: number;
  srcW: number;
  srcH: number;
}

export interface DetectedFaceBox {
  score: number;
  /** [x, y, width, height] in source pixel coordinates */
  bbox: [number, number, number, number];
  /** 5 facial landmarks [x, y] in source pixel coordinates */
  landmarks: [number, number][];
}

export type AIWorkerMessage =
  | AIWorkerRequest
  | AIWorkerCancelRequest
  | AIWorkerPrewarmRequest
  | AIWorkerDetectFacesRequest;

export type AIWorkerResponse =
  | { type: 'status'; jobId: number; message: string }
  | { type: 'faces'; jobId: number; faces: DetectedFaceBox[] }
  | {
      type: 'result';
      jobId: number;
      rgba: Uint8ClampedArray;
      width: number;
      height: number;
      facesRestored: number;
      backend: AIBackend;
      durationMs: number;
    }
  | { type: 'error'; jobId: number; message: string; aborted?: boolean };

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
  realesrWebgl:
    'https://cdn.jsdelivr.net/gh/sb2702/websr@v0.1.0/weights/realesrgan/x4v3.bin',
  gfpgan:
    'https://huggingface.co/openpixels-app/browser-models/resolve/main/gfpgan_1.4_w16.onnx',
} as const;

type ModelId = keyof typeof MODEL_URLS;

const MODEL_LABELS: Record<ModelId, string> = {
  yunet: 'Face Detector (0.2 MB)',
  realesr: 'Real-ESRGAN v3 (4.8 MB)',
  realesrWebgl: 'Real-ESRGAN v3 GPU (4.9 MB)',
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

const MASK_CX = 256.0;
const MASK_CY = 300.0;
const MASK_RX = 152.0;
const MASK_RY = 204.0;

let ortPromise: Promise<{ ort: OrtModule; webgpu: boolean }> | null = null;
const sessionCache = new Map<string, { session: OrtSession; provider: 'webgpu' | 'wasm' }>();
const inflightDownloads = new Map<
  ModelId,
  { promise: Promise<Uint8Array>; state: { reportProgress: boolean; jobId: number } }
>();
const inflightSessions = new Map<
  string,
  Promise<{ ort: OrtModule; session: OrtSession; provider: 'webgpu' | 'wasm' }>
>();

const abortedJobs = new Set<number>();
const activeControllers = new Map<number, AbortController>();

// Persistent WebGL2 Real-ESRGAN x4v3 GPU runner (used when WebGPU is unavailable: 5x-15x faster than WASM)
let webglSrChecked = false;
let webglSrSupported = false;
let webglSrCanvas: OffscreenCanvas | null = null;
let webglSrGl: WebGL2RenderingContext | null = null;
let webglSrRunner: WebSRWebGLInstance | null = null;
let webglSrWeights: unknown = null;
let inflightWebglSr: Promise<{ canvas: OffscreenCanvas; runner: WebSRWebGLInstance } | null> | null =
  null;
let prewarmStarted = false;

function checkAborted(jobId: number) {
  if (jobId > 0 && abortedJobs.has(jobId)) {
    const err = new Error('Enhancement cancelled');
    err.name = 'AbortError';
    throw err;
  }
}

function postStatus(jobId: number, message: string) {
  if (jobId > 0 && !abortedJobs.has(jobId)) {
    self.postMessage({ type: 'status', jobId, message } satisfies AIWorkerResponse);
  }
}

async function isModelCached(id: ModelId): Promise<boolean> {
  if (typeof self.caches === 'undefined') return false;
  try {
    const cache = await self.caches.open(CACHE_NAME);
    const match = await cache.match(MODEL_URLS[id]);
    return Boolean(match);
  } catch {
    return false;
  }
}

function ensureWebGLRealESRGAN(
  jobId: number,
  reportProgress: boolean,
  signal?: AbortSignal
): Promise<{ canvas: OffscreenCanvas; runner: WebSRWebGLInstance } | null> {
  if (webglSrChecked && !webglSrSupported) return Promise.resolve(null);
  if (webglSrRunner && webglSrCanvas && webglSrGl && !webglSrGl.isContextLost()) {
    return Promise.resolve({ canvas: webglSrCanvas, runner: webglSrRunner });
  }
  if (inflightWebglSr) return inflightWebglSr;

  if (typeof OffscreenCanvas === 'undefined') {
    webglSrChecked = true;
    webglSrSupported = false;
    return Promise.resolve(null);
  }

  inflightWebglSr = (async () => {
    try {
      const { default: WebSRWebGL } = await import('@websr/webgl');

      const canvas = new OffscreenCanvas(64, 64);
      const gl = WebSRWebGL.initWebGL(canvas);
      webglSrChecked = true;
      if (!gl || !WebSRWebGL.supportsNetwork('realesrgan/x4v3', gl)) {
        webglSrSupported = false;
        return null;
      }

      if (!webglSrWeights) {
        const bytes = await fetchModelBytes('realesrWebgl', jobId, reportProgress, signal);
        checkAborted(jobId);
        const ab =
          bytes.byteOffset === 0 && bytes.byteLength === bytes.buffer.byteLength
            ? (bytes.buffer as ArrayBuffer)
            : bytes.slice().buffer;
        webglSrWeights = WebSRWebGL.parseBinaryWeights(ab);
      }

      if (reportProgress) {
        postStatus(jobId, `Initializing ${MODEL_LABELS.realesrWebgl}…`);
      }

      const runner = new WebSRWebGL({
        canvas,
        gl,
        network_name: 'realesrgan/x4v3',
        weights: webglSrWeights,
        flipY: true, // GPU-flips output so readPixels() is already top-row-first
      });

      webglSrCanvas = canvas;
      webglSrGl = gl;
      webglSrRunner = runner;
      webglSrSupported = true;
      return { canvas, runner };
    } catch (err) {
      console.warn('[ImageUP] WebGL2 Real-ESRGAN unavailable, using ONNX fallback:', err);
      webglSrChecked = true;
      webglSrSupported = false;
      return null;
    }
  })().finally(() => {
    inflightWebglSr = null;
  });

  return inflightWebglSr;
}

async function detectRealWebGPU(): Promise<boolean> {
  try {
    const nav = self.navigator as Navigator & {
      gpu?: {
        requestAdapter: (opts?: { powerPreference?: string }) => Promise<unknown | null>;
      };
    };
    if (!nav?.gpu) return false;
    const adapter =
      (await nav.gpu.requestAdapter({ powerPreference: 'high-performance' })) ??
      (await nav.gpu.requestAdapter());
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
      // Enable multi-threaded WASM automatically when COOP/COEP is present;
      // otherwise single-threaded WASM inside this dedicated worker still keeps UI 60fps.
      ort.env.wasm.numThreads =
        self.crossOriginIsolated
          ? Math.min(4, Math.max(1, self.navigator?.hardwareConcurrency || 4))
          : 1;
      ort.env.logLevel = 'error';
      return { ort, webgpu };
    })();
  }
  return ortPromise;
}

function fetchModelBytes(
  id: ModelId,
  jobId: number,
  reportProgress: boolean,
  signal?: AbortSignal
): Promise<Uint8Array> {
  // Reuse in-flight download (e.g. background GFPGAN prefetch started during Real-ESRGAN)
  const existing = inflightDownloads.get(id);
  if (existing) {
    if (reportProgress) {
      existing.state.reportProgress = true;
      existing.state.jobId = jobId;
    }
    return existing.promise;
  }

  const state = { reportProgress, jobId };

  const promise = (async (): Promise<Uint8Array> => {
    checkAborted(state.jobId);
    const url = MODEL_URLS[id];

    // Check browser Cache Storage first (zero network on repeat visits)
    if (typeof self.caches !== 'undefined') {
      try {
        const cache = await self.caches.open(CACHE_NAME);
        const cached = await cache.match(url);
        if (cached) {
          const buf = await cached.arrayBuffer();
          if (buf.byteLength > 10_000) {
            return new Uint8Array(buf);
          }
        }
      } catch {
        // Cache Storage unavailable — fall through to network
      }
    }

    if (state.reportProgress) {
      postStatus(state.jobId, `Downloading ${MODEL_LABELS[id]} (cached once)…`);
    }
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
        checkAborted(state.jobId);
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          chunks.push(value);
          received += value.byteLength;
          if (state.reportProgress) {
            const pct = Math.min(99, Math.round((received / total) * 100));
            if (pct !== lastPct && pct % 4 === 0) {
              lastPct = pct;
              postStatus(
                state.jobId,
                `Downloading ${MODEL_LABELS[id]} — ${pct}% (cached once)…`
              );
            }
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

    // Persist to Cache Storage asynchronously without blocking inference startup
    if (typeof self.caches !== 'undefined') {
      const bufferCopy = bytes.buffer as ArrayBuffer;
      self.caches
        .open(CACHE_NAME)
        .then((cache) =>
          cache.put(
            url,
            new Response(bufferCopy, {
              headers: { 'Content-Type': 'application/octet-stream' },
            })
          )
        )
        .catch(() => {
          // Ignore quota errors
        });
    }

    return bytes;
  })().finally(() => {
    inflightDownloads.delete(id);
  });

  inflightDownloads.set(id, { promise, state });
  return promise;
}

async function getSession(
  id: ModelId,
  preferCpu: boolean,
  jobId: number,
  reportProgress: boolean,
  signal?: AbortSignal
): Promise<{ ort: OrtModule; session: OrtSession; provider: 'webgpu' | 'wasm' }> {
  const { ort, webgpu } = await loadOrt();
  const key = `${id}:${preferCpu ? 'wasm' : 'auto'}`;
  const existing = sessionCache.get(key);
  if (existing) {
    return { ort, ...existing };
  }

  const inflight = inflightSessions.get(key);
  if (inflight) return inflight;

  const task = (async () => {
    const bytes = await fetchModelBytes(id, jobId, reportProgress, signal);
    checkAborted(jobId);
    if (reportProgress) {
      postStatus(jobId, `Initializing ${MODEL_LABELS[id]}…`);
    }

    const tryWebGPU = webgpu && !preferCpu;
    if (tryWebGPU) {
      try {
        const session = await ort.InferenceSession.create(bytes, {
          executionProviders: ['webgpu'],
          graphOptimizationLevel: 'all',
        });
        sessionCache.set(key, { session, provider: 'webgpu' });
        return { ort, session, provider: 'webgpu' as const };
      } catch (err) {
        console.warn(`[ImageUP] WebGPU init failed for ${id}, falling back to WASM:`, err);
      }
    }

    const session = await ort.InferenceSession.create(bytes, {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
    });
    sessionCache.set(key, { session, provider: 'wasm' });
    return { ort, session, provider: 'wasm' as const };
  })().finally(() => {
    inflightSessions.delete(key);
  });

  inflightSessions.set(key, task);
  return task;
}

// ============================================================================
// Fast Bilinear Downsample in Worker (for Real-ESRGAN working resolution)
// ============================================================================

function downsampleRgba(
  src: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  dstW: number,
  dstH: number
): Uint8ClampedArray {
  if (srcW === dstW && srcH === dstH) return src;
  const dst = new Uint8ClampedArray(dstW * dstH * 4);
  const scaleX = srcW / dstW;
  const scaleY = srcH / dstH;
  const maxX = srcW - 1;
  const maxY = srcH - 1;

  for (let y = 0; y < dstH; y++) {
    const fyFull = (y + 0.5) * scaleY - 0.5;
    const cy = fyFull < 0 ? 0 : fyFull > maxY ? maxY : fyFull;
    const y0 = cy | 0;
    const y1 = y0 < maxY ? y0 + 1 : maxY;
    const wy1 = cy - y0;
    const wy0 = 1 - wy1;
    const row0 = y0 * srcW;
    const row1 = y1 * srcW;
    const dstRow = y * dstW;

    for (let x = 0; x < dstW; x++) {
      const fxFull = (x + 0.5) * scaleX - 0.5;
      const cx = fxFull < 0 ? 0 : fxFull > maxX ? maxX : fxFull;
      const x0 = cx | 0;
      const x1 = x0 < maxX ? x0 + 1 : maxX;
      const wx1 = cx - x0;
      const wx0 = 1 - wx1;

      const w00 = wx0 * wy0;
      const w10 = wx1 * wy0;
      const w01 = wx0 * wy1;
      const w11 = wx1 * wy1;

      const p00 = (row0 + x0) * 4;
      const p10 = (row0 + x1) * 4;
      const p01 = (row1 + x0) * 4;
      const p11 = (row1 + x1) * 4;
      const dp = (dstRow + x) * 4;

      dst[dp] = (src[p00] * w00 + src[p10] * w10 + src[p01] * w01 + src[p11] * w11 + 0.5) | 0;
      dst[dp + 1] =
        (src[p00 + 1] * w00 + src[p10 + 1] * w10 + src[p01 + 1] * w01 + src[p11 + 1] * w11 + 0.5) |
        0;
      dst[dp + 2] =
        (src[p00 + 2] * w00 + src[p10 + 2] * w10 + src[p01 + 2] * w01 + src[p11 + 2] * w11 + 0.5) |
        0;
      dst[dp + 3] = 255;
    }
  }
  return dst;
}

// ============================================================================
// 1. OpenCV YuNet 5-Point Face Detection (0.2 MB)
// ============================================================================

async function detectFaces(
  detectRgba: Uint8ClampedArray,
  scale: number,
  srcW: number,
  srcH: number,
  jobId: number,
  signal?: AbortSignal
): Promise<DetectedFace[]> {
  const { ort, session } = await getSession('yunet', false, jobId, true, signal);
  const DETECT_SIZE = 640;
  const plane = DETECT_SIZE * DETECT_SIZE;
  const input = new Float32Array(3 * plane);
  const plane2 = 2 * plane;

  for (let i = 0; i < plane; i++) {
    const p = i * 4;
    input[i] = detectRgba[p + 2]; // B
    input[plane + i] = detectRgba[p + 1]; // G
    input[plane2 + i] = detectRgba[p]; // R
  }

  const inputName = session.inputNames[0] || 'input';
  const inputTensor = new ort.Tensor('float32', input, [1, 3, DETECT_SIZE, DETECT_SIZE]);
  const outputs = await session.run({ [inputName]: inputTensor });
  (inputTensor as { dispose?: () => void }).dispose?.();

  const faces: DetectedFace[] = [];
  const strides = [8, 16, 32] as const;
  const invScale = 1 / scale;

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
        const cVal = cls[i] < 0 ? 0 : cls[i] > 1 ? 1 : cls[i];
        const oVal = obj[i] < 0 ? 0 : obj[i] > 1 ? 1 : obj[i];
        const score = Math.sqrt(cVal * oVal);
        if (score < 0.55) continue;

        const bi = i * 4;
        const cx = (c + bbox[bi]) * stride;
        const cy = (r + bbox[bi + 1]) * stride;
        const bw = Math.exp(bbox[bi + 2]) * stride;
        const bh = Math.exp(bbox[bi + 3]) * stride;

        const ki = i * 10;
        const landmarks: [number, number][] = [
          [(c + kps[ki]) * stride * invScale, (r + kps[ki + 1]) * stride * invScale],
          [(c + kps[ki + 2]) * stride * invScale, (r + kps[ki + 3]) * stride * invScale],
          [(c + kps[ki + 4]) * stride * invScale, (r + kps[ki + 5]) * stride * invScale],
          [(c + kps[ki + 6]) * stride * invScale, (r + kps[ki + 7]) * stride * invScale],
          [(c + kps[ki + 8]) * stride * invScale, (r + kps[ki + 9]) * stride * invScale],
        ];

        faces.push({
          score,
          bbox: [
            (cx - bw * 0.5) * invScale,
            (cy - bh * 0.5) * invScale,
            bw * invScale,
            bh * invScale,
          ],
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

  // Filter out microscopic unreadable background crowd faces (<22px AND <3.5% of short edge)
  // and cap extreme crowd photos at the 8 most prominent faces to prevent wasted GFPGAN passes.
  const minEdgeFrac = Math.min(srcW, srcH) * 0.035;
  const prominent = keep.filter((f) => {
    const bw = f.bbox[2];
    const bh = f.bbox[3];
    return Math.min(bw, bh) >= 22 || Math.max(bw, bh) >= minEdgeFrac;
  });

  if (prominent.length > 8) {
    prominent.sort((a, b) => b.bbox[2] * b.bbox[3] * b.score - a.bbox[2] * a.bbox[3] * a.score);
    return prominent.slice(0, 8);
  }

  return prominent;
}

// ============================================================================
// 2. Real-ESRGAN General v3 Adaptive-Tiled 4x Upscale (4.8 MB)
// ============================================================================

function buildTileStarts(total: number, tileSize: number, count: number): number[] {
  if (count <= 1) return [0];
  const starts: number[] = [];
  const maxStart = Math.max(0, total - tileSize);
  for (let i = 0; i < count; i++) {
    starts.push(Math.round((maxStart * i) / (count - 1)));
  }
  return starts;
}

async function runRealESRGAN(
  srcRgba: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  origMaxEdge: number,
  targetScale: 2 | 4,
  jobId: number,
  signal?: AbortSignal
): Promise<{ rgba: Uint8ClampedArray; width: number; height: number; backend: AIBackend }> {
  const { webgpu } = await loadOrt();
  const MODEL_SCALE = 4;
  const srcMax = Math.max(srcW, srcH);
  const desiredMax = Math.min(3072, origMaxEdge * targetScale);

  // Fast GPU path on non-WebGPU browsers: run Real-ESRGAN x4v3 on WebGL2 GPU via @websr/webgl
  // (5x–15x faster than CPU WASM, using the exact same realesr-general-x4v3 architecture!)
  if (!webgpu) {
    const webglSr = await ensureWebGLRealESRGAN(jobId, true, signal);
    if (webglSr) {
      checkAborted(jobId);
      const maxWorkEdge = Math.min(512, Math.max(384, Math.ceil(desiredMax / MODEL_SCALE)));
      const workScale = srcMax > maxWorkEdge ? maxWorkEdge / srcMax : 1;
      const workW = Math.max(32, Math.round(srcW * workScale));
      const workH = Math.max(32, Math.round(srcH * workScale));
      const workRgba =
        workScale < 0.999 ? downsampleRgba(srcRgba, srcW, srcH, workW, workH) : srcRgba;

      const safePixels = new Uint8ClampedArray(workRgba.length);
      safePixels.set(workRgba);
      const bitmap = await createImageBitmap(new ImageData(safePixels, workW, workH));
      try {
        postStatus(jobId, 'Cleaning compression & upscaling (WebGL2 GPU)…');
        await webglSr.runner.render(bitmap, (done, total) => {
          postStatus(jobId, `Cleaning compression & upscaling (${done}/${total})…`);
        });
        checkAborted(jobId);
        const raw = webglSr.runner.readPixels();
        const rgba = new Uint8ClampedArray(raw.buffer, raw.byteOffset, raw.byteLength);
        return {
          rgba,
          width: webglSr.canvas.width,
          height: webglSr.canvas.height,
          backend: 'webgl2',
        };
      } catch (err) {
        console.warn('[ImageUP] WebGL2 Real-ESRGAN render failed, falling back to ONNX:', err);
        await webglSrRunner?.destroy().catch(() => {});
        webglSrRunner = null;
        webglSrGl = null;
        webglSrCanvas = null;
      } finally {
        bitmap.close();
      }
    }
  }

  const { ort, session, provider } = await getSession('realesr', false, jobId, true, signal);

  // Smart working resolution:
  // - Never downscale small photos (<384px) so native pixels stay intact.
  // - For 2x upscale, cap working edge to ceil(desiredMax / 4) so we don't compute 4x pixels
  //   only to discard 75% of them when downscaling to 2x!
  // - Align max work edge with 2x2 tile grid (512 on WebGPU, 384 on WASM) to eliminate
  //   redundant 3x3 = 9-tile overlap runs (2x-3.5x faster!).
  const maxWorkCap = provider === 'webgpu' ? 512 : 384;
  const maxWorkEdge = Math.min(maxWorkCap, Math.max(384, Math.ceil(desiredMax / MODEL_SCALE)));
  const workScale = srcMax > maxWorkEdge ? maxWorkEdge / srcMax : 1;
  const workW = Math.max(32, Math.round(srcW * workScale));
  const workH = Math.max(32, Math.round(srcH * workScale));

  const workRgba =
    workScale < 0.999 ? downsampleRgba(srcRgba, srcW, srcH, workW, workH) : srcRgba;

  // Compute balanced tile grid with uniform per-image tensor shape (zero shader recompiles,
  // zero wasted edge padding, and zero redundant 50%-overlap sliver tiles).
  const maxTile = provider === 'webgpu' ? 256 : 192;
  const cols = Math.max(1, Math.ceil(workW / maxTile));
  const rows = Math.max(1, Math.ceil(workH / maxTile));
  const tileW = Math.min(workW, Math.ceil(workW / cols));
  const tileH = Math.min(workH, Math.ceil(workH / rows));
  const padX = cols > 1 ? 12 : 0;
  const padY = rows > 1 ? 12 : 0;
  const inW = tileW + 2 * padX;
  const inH = tileH + 2 * padY;

  const xs = buildTileStarts(workW, tileW, cols);
  const ys = buildTileStarts(workH, tileH, rows);

  const outW = workW * MODEL_SCALE;
  const outH = workH * MODEL_SCALE;
  const totalTiles = xs.length * ys.length;
  const inputName = session.inputNames[0] || 'input';
  const outputName = session.outputNames[0] || 'output';
  const planeIn = inW * inH;
  const planeIn2 = 2 * planeIn;
  const tileInput = new Float32Array(3 * planeIn);
  const inv255 = 1 / 255;

  // Fast path: single-tile image needs zero overlap blending or Float32 accumulator buffers!
  if (totalTiles === 1) {
    checkAborted(jobId);
    postStatus(jobId, 'Cleaning compression & upscaling (1/1)…');

    for (let i = 0; i < planeIn; i++) {
      const sp = i * 4;
      tileInput[i] = workRgba[sp] * inv255;
      tileInput[planeIn + i] = workRgba[sp + 1] * inv255;
      tileInput[planeIn2 + i] = workRgba[sp + 2] * inv255;
    }

    const inputTensor = new ort.Tensor('float32', tileInput, [1, 3, inH, inW]);
    const results = await session.run({ [inputName]: inputTensor });
    (inputTensor as { dispose?: () => void }).dispose?.();
    const outTensor = results[outputName];
    const outData = outTensor.data as Float32Array;

    const totalOut = outW * outH;
    const planeOut2 = 2 * totalOut;
    const rgba = new Uint8ClampedArray(totalOut * 4);
    for (let i = 0; i < totalOut; i++) {
      const p = i * 4;
      const r = outData[i];
      const g = outData[totalOut + i];
      const b = outData[planeOut2 + i];
      rgba[p] = r <= 0 ? 0 : r >= 1 ? 255 : (r * 255 + 0.5) | 0;
      rgba[p + 1] = g <= 0 ? 0 : g >= 1 ? 255 : (g * 255 + 0.5) | 0;
      rgba[p + 2] = b <= 0 ? 0 : b >= 1 ? 255 : (b * 255 + 0.5) | 0;
      rgba[p + 3] = 255;
    }
    (outTensor as { dispose?: () => void }).dispose?.();
    return { rgba, width: outW, height: outH, backend: provider };
  }

  // Multi-tile path with smooth feather blending across overlap seams
  const totalOut = outW * outH;
  const accumR = new Float32Array(totalOut);
  const accumG = new Float32Array(totalOut);
  const accumB = new Float32Array(totalOut);
  const accumW = new Float32Array(totalOut);

  const outPadW = inW * MODEL_SCALE;
  const outPadH = inH * MODEL_SCALE;
  const planeOut = outPadW * outPadH;
  const planeOut2 = 2 * planeOut;
  const rampX = padX * MODEL_SCALE;
  const rampY = padY * MODEL_SCALE;
  const maxWorkX = workW - 1;
  const maxWorkY = workH - 1;

  // Precompute per-column X feather weights reused for every row
  const wxLut = new Float32Array(outPadW);

  let tileIdx = 0;
  for (let ri = 0; ri < ys.length; ri++) {
    const ty = ys[ri];
    const hasTop = ty > 0;
    const hasBottom = ty + tileH < workH;
    const yStart = ty - padY;

    for (let ci = 0; ci < xs.length; ci++) {
      checkAborted(jobId);
      const tx = xs[ci];
      const hasLeft = tx > 0;
      const hasRight = tx + tileW < workW;
      const xStart = tx - padX;

      // Pack [1, 3, inH, inW] RGB [0, 1] with edge replication
      for (let py = 0; py < inH; py++) {
        let sy = yStart + py;
        if (sy < 0) sy = 0;
        else if (sy > maxWorkY) sy = maxWorkY;
        const rowOff = sy * workW;
        const dstRow = py * inW;
        for (let px = 0; px < inW; px++) {
          let sx = xStart + px;
          if (sx < 0) sx = 0;
          else if (sx > maxWorkX) sx = maxWorkX;
          const sp = (rowOff + sx) * 4;
          const di = dstRow + px;
          tileInput[di] = workRgba[sp] * inv255;
          tileInput[planeIn + di] = workRgba[sp + 1] * inv255;
          tileInput[planeIn2 + di] = workRgba[sp + 2] * inv255;
        }
      }

      postStatus(jobId, `Cleaning compression & upscaling (${tileIdx + 1}/${totalTiles})…`);

      const inputTensor = new ort.Tensor('float32', tileInput, [1, 3, inH, inW]);
      const results = await session.run({ [inputName]: inputTensor });
      (inputTensor as { dispose?: () => void }).dispose?.();
      const outTensor = results[outputName];
      const outData = outTensor.data as Float32Array;

      // Fill X weight LUT for this tile
      for (let ox = 0; ox < outPadW; ox++) {
        let wx = 1.0;
        if (hasLeft && ox < rampX) wx = Math.min(wx, (ox + 0.5) / rampX);
        if (hasRight && ox >= outPadW - rampX) wx = Math.min(wx, (outPadW - ox - 0.5) / rampX);
        wxLut[ox] = wx;
      }

      const gxBase = xStart * MODEL_SCALE;
      const gyBase = yStart * MODEL_SCALE;
      const oxMin = Math.max(0, -gxBase);
      const oxMax = Math.min(outPadW, outW - gxBase);
      const oyMin = Math.max(0, -gyBase);
      const oyMax = Math.min(outPadH, outH - gyBase);

      for (let oy = oyMin; oy < oyMax; oy++) {
        let wy = 1.0;
        if (hasTop && oy < rampY) wy = Math.min(wy, (oy + 0.5) / rampY);
        if (hasBottom && oy >= outPadH - rampY) wy = Math.min(wy, (outPadH - oy - 0.5) / rampY);

        const srcRow = oy * outPadW;
        const dstRow = (gyBase + oy) * outW + gxBase;
        for (let ox = oxMin; ox < oxMax; ox++) {
          let w = wxLut[ox] * wy;
          if (w < 1e-4) w = 1e-4;
          const si = srcRow + ox;
          const di = dstRow + ox;
          const r = outData[si];
          const g = outData[planeOut + si];
          const b = outData[planeOut2 + si];
          accumR[di] += (r < 0 ? 0 : r > 1 ? 1 : r) * w;
          accumG[di] += (g < 0 ? 0 : g > 1 ? 1 : g) * w;
          accumB[di] += (b < 0 ? 0 : b > 1 ? 1 : b) * w;
          accumW[di] += w;
        }
      }

      (outTensor as { dispose?: () => void }).dispose?.();
      tileIdx++;
    }
  }

  const rgba = new Uint8ClampedArray(totalOut * 4);
  for (let i = 0; i < totalOut; i++) {
    const w = accumW[i];
    const inv = w > 0 ? 255 / w : 0;
    const p = i * 4;
    rgba[p] = (accumR[i] * inv + 0.5) | 0;
    rgba[p + 1] = (accumG[i] * inv + 0.5) | 0;
    rgba[p + 2] = (accumB[i] * inv + 0.5) | 0;
    rgba[p + 3] = 255;
  }

  return { rgba, width: outW, height: outH, backend: provider };
}

// ============================================================================
// 3. GFPGAN v1.4 Aligned Face Restoration (zero-allocation tight loops)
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

function looksDegenerate(data: Float32Array): boolean {
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < data.length; i += 16) {
    const v = data[i];
    if (v < lo) lo = v;
    if (v > hi) hi = v;
  }
  return hi - lo < 0.5;
}

async function restoreDetectedFaces(
  srcRgba: Uint8ClampedArray,
  srcW: number,
  srcH: number,
  targetRgba: Uint8ClampedArray,
  targetW: number,
  targetH: number,
  faces: DetectedFace[],
  strength: number,
  jobId: number,
  signal?: AbortSignal
): Promise<number> {
  if (faces.length === 0) return 0;

  let sessInfo = await getSession('gfpgan', false, jobId, true, signal);
  const ratioX = targetW / srcW;
  const ratioY = targetH / srcH;
  const invRatioX = 1 / ratioX;
  const invRatioY = 1 / ratioY;
  const FACE_SIZE = 512;
  const plane = FACE_SIZE * FACE_SIZE;
  const plane2 = 2 * plane;
  const inv1275 = 1 / 127.5;
  const maxSrcX = srcW - 1;
  const maxSrcY = srcH - 1;
  const maxFace = FACE_SIZE - 1;
  const invMaskRx = 1 / MASK_RX;
  const invMaskRy = 1 / MASK_RY;
  const featherNorm = 34 / MASK_RX;
  const invFeather = 1 / featherNorm;
  const featherStart = 1.0 - featherNorm;

  const crop = new Float32Array(3 * plane);
  let checkedWebGPU = false;

  for (let idx = 0; idx < faces.length; idx++) {
    checkAborted(jobId);
    postStatus(
      jobId,
      faces.length > 1
        ? `Restoring face ${idx + 1} of ${faces.length} (GFPGAN v1.4)…`
        : 'Restoring eyes, skin & facial detail (GFPGAN v1.4)…'
    );

    const lm = canonicalLandmarks(faces[idx].landmarks);
    const sim = fitSimilarity(lm, FFHQ_TEMPLATE);

    // Precompute inverse similarity coefficients for zero-allocation crop loop
    const invS2 = 1 / (sim.a * sim.a + sim.b * sim.b);
    const ia = sim.a * invS2;
    const ib = sim.b * invS2;
    const simTx = sim.tx;
    const simTy = sim.ty;

    // 1. Align face into 512x512 NCHW RGB [-1, 1] (fully inlined, zero heap allocations)
    for (let v = 0; v < FACE_SIZE; v++) {
      const dv = v - simTy;
      const rowOffset = v * FACE_SIZE;
      const sxBase = ib * dv;
      const syBase = ia * dv;

      for (let u = 0; u < FACE_SIZE; u++) {
        const du = u - simTx;
        const sx = ia * du + sxBase;
        const sy = syBase - ib * du;
        const i = rowOffset + u;

        if (sx < -0.5 || sy < -0.5 || sx > srcW - 0.5 || sy > srcH - 0.5) {
          crop[i] = 135 * inv1275 - 1.0;
          crop[plane + i] = 133 * inv1275 - 1.0;
          crop[plane2 + i] = 132 * inv1275 - 1.0;
          continue;
        }

        const cx = sx < 0 ? 0 : sx > maxSrcX ? maxSrcX : sx;
        const cy = sy < 0 ? 0 : sy > maxSrcY ? maxSrcY : sy;
        const x0 = cx | 0;
        const y0 = cy | 0;
        const x1 = x0 < maxSrcX ? x0 + 1 : maxSrcX;
        const y1 = y0 < maxSrcY ? y0 + 1 : maxSrcY;
        const fx = cx - x0;
        const fy = cy - y0;
        const fx0 = 1 - fx;
        const fy0 = 1 - fy;

        const w00 = fx0 * fy0;
        const w10 = fx * fy0;
        const w01 = fx0 * fy;
        const w11 = fx * fy;

        const p00 = (y0 * srcW + x0) * 4;
        const p10 = (y0 * srcW + x1) * 4;
        const p01 = (y1 * srcW + x0) * 4;
        const p11 = (y1 * srcW + x1) * 4;

        crop[i] =
          (srcRgba[p00] * w00 + srcRgba[p10] * w10 + srcRgba[p01] * w01 + srcRgba[p11] * w11) *
            inv1275 -
          1.0;
        crop[plane + i] =
          (srcRgba[p00 + 1] * w00 +
            srcRgba[p10 + 1] * w10 +
            srcRgba[p01 + 1] * w01 +
            srcRgba[p11 + 1] * w11) *
            inv1275 -
          1.0;
        crop[plane2 + i] =
          (srcRgba[p00 + 2] * w00 +
            srcRgba[p10 + 2] * w10 +
            srcRgba[p01 + 2] * w01 +
            srcRgba[p11 + 2] * w11) *
            inv1275 -
          1.0;
      }
    }

    const inputName = sessInfo.session.inputNames[0] || 'input';
    const outputName = sessInfo.session.outputNames[0] || 'output';
    const inTensor = new sessInfo.ort.Tensor('float32', crop, [1, 3, FACE_SIZE, FACE_SIZE]);
    let results = await sessInfo.session.run({ [inputName]: inTensor });
    (inTensor as { dispose?: () => void }).dispose?.();
    let outTensor = results[outputName];
    let outData = outTensor.data as Float32Array;

    // Sanity check WebGPU output (release broken GPU session cleanly to avoid 162MB VRAM leak)
    if (!checkedWebGPU) {
      checkedWebGPU = true;
      if (sessInfo.provider === 'webgpu' && looksDegenerate(outData)) {
        console.warn('[ImageUP] GFPGAN WebGPU output looked flat — retrying cleanly on WASM');
        (outTensor as { dispose?: () => void }).dispose?.();
        await (sessInfo.session as { release?: () => Promise<void> }).release?.().catch(() => {});
        sessionCache.delete('gfpgan:auto');
        sessInfo = await getSession('gfpgan', true, jobId, true, signal);
        const iName = sessInfo.session.inputNames[0] || 'input';
        const oName = sessInfo.session.outputNames[0] || 'output';
        const retryTensor = new sessInfo.ort.Tensor('float32', crop, [1, 3, FACE_SIZE, FACE_SIZE]);
        results = await sessInfo.session.run({ [iName]: retryTensor });
        (retryTensor as { dispose?: () => void }).dispose?.();
        outTensor = results[oName];
        outData = outTensor.data as Float32Array;
      }
    }

    // 2. Bounding box of aligned face in target image coordinates
    const corners: [number, number][] = [
      invertSimilarity(sim, 0, 0),
      invertSimilarity(sim, FACE_SIZE, 0),
      invertSimilarity(sim, 0, FACE_SIZE),
      invertSimilarity(sim, FACE_SIZE, FACE_SIZE),
    ];
    let minX = targetW;
    let minY = targetH;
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
    const x1 = Math.min(targetW - 1, Math.ceil(maxX));
    const y1 = Math.min(targetH - 1, Math.ceil(maxY));

    // 3. Smooth elliptical paste-back (inlined scalar math, zero per-pixel allocations)
    const simA = sim.a;
    const simB = sim.b;

    for (let ty = y0; ty <= y1; ty++) {
      const sy = ty * invRatioY;
      const uRowBase = -simB * sy + simTx;
      const vRowBase = simA * sy + simTy;
      const dstRow = ty * targetW;

      for (let tx = x0; tx <= x1; tx++) {
        const sx = tx * invRatioX;
        const u = simA * sx + uRowBase;
        const v = simB * sx + vRowBase;
        if (u < 0 || v < 0 || u >= FACE_SIZE || v >= FACE_SIZE) continue;

        const dx = (u - MASK_CX) * invMaskRx;
        const dy = (v - MASK_CY) * invMaskRy;
        const distSq = dx * dx + dy * dy;
        if (distSq >= 1.0) continue;

        let mask = 1.0;
        const dist = Math.sqrt(distSq);
        if (dist > featherStart) {
          const t = (1.0 - dist) * invFeather;
          mask = t * t * (3.0 - 2.0 * t);
        }

        const alpha = mask * strength;
        if (alpha <= 0.002) continue;

        const cu = u > maxFace ? maxFace : u;
        const cv = v > maxFace ? maxFace : v;
        const fx0Idx = cu | 0;
        const fy0Idx = cv | 0;
        const fx1Idx = fx0Idx < maxFace ? fx0Idx + 1 : maxFace;
        const fy1Idx = fy0Idx < maxFace ? fy0Idx + 1 : maxFace;
        const fx = cu - fx0Idx;
        const fy = cv - fy0Idx;
        const w00 = (1 - fx) * (1 - fy);
        const w10 = fx * (1 - fy);
        const w01 = (1 - fx) * fy;
        const w11 = fx * fy;

        const i00 = fy0Idx * FACE_SIZE + fx0Idx;
        const i10 = fy0Idx * FACE_SIZE + fx1Idx;
        const i01 = fy1Idx * FACE_SIZE + fx0Idx;
        const i11 = fy1Idx * FACE_SIZE + fx1Idx;

        let rr =
          (outData[i00] * w00 +
            outData[i10] * w10 +
            outData[i01] * w01 +
            outData[i11] * w11 +
            1.0) *
          127.5;
        let rg =
          (outData[plane + i00] * w00 +
            outData[plane + i10] * w10 +
            outData[plane + i01] * w01 +
            outData[plane + i11] * w11 +
            1.0) *
          127.5;
        let rb =
          (outData[plane2 + i00] * w00 +
            outData[plane2 + i10] * w10 +
            outData[plane2 + i01] * w01 +
            outData[plane2 + i11] * w11 +
            1.0) *
          127.5;

        if (rr < 0) rr = 0;
        else if (rr > 255) rr = 255;
        if (rg < 0) rg = 0;
        else if (rg > 255) rg = 255;
        if (rb < 0) rb = 0;
        else if (rb > 255) rb = 255;

        const invAlpha = 1 - alpha;
        const p = (dstRow + tx) * 4;
        targetRgba[p] = (targetRgba[p] * invAlpha + rr * alpha + 0.5) | 0;
        targetRgba[p + 1] = (targetRgba[p + 1] * invAlpha + rg * alpha + 0.5) | 0;
        targetRgba[p + 2] = (targetRgba[p + 2] * invAlpha + rb * alpha + 0.5) | 0;
      }
    }

    (outTensor as { dispose?: () => void }).dispose?.();
  }

  return faces.length;
}

// ============================================================================
// Worker Message Handler
// ============================================================================

self.onmessage = async (event: MessageEvent<AIWorkerMessage>) => {
  const msg = event.data;

  if (msg.type === 'prewarm') {
    if (prewarmStarted) return;
    prewarmStarted = true;
    try {
      const { webgpu } = await loadOrt();
      // Silently warm up small models (YuNet 0.2 MB + Real-ESRGAN 4.8 MB) in parallel
      const tasks: Promise<unknown>[] = [
        getSession('yunet', false, 0, false).catch(() => null),
        webgpu
          ? getSession('realesr', false, 0, false).catch(() => null)
          : ensureWebGLRealESRGAN(0, false)
              .then(async (res) => {
                if (!res) await getSession('realesr', false, 0, false);
              })
              .catch(() => null),
      ];
      // Only warm up GFPGAN (162 MB) if it's already cached locally — zero surprise network traffic
      if (await isModelCached('gfpgan')) {
        tasks.push(getSession('gfpgan', false, 0, false).catch(() => null));
      }
      await Promise.all(tasks);
    } catch {
      // Prewarm is best-effort
    }
    return;
  }

  if (msg.type === 'cancel') {
    abortedJobs.add(msg.jobId);
    activeControllers.get(msg.jobId)?.abort();
    activeControllers.delete(msg.jobId);
    return;
  }

  if (msg.type === 'detectFaces') {
    const controller = new AbortController();
    activeControllers.set(msg.jobId, controller);
    try {
      checkAborted(msg.jobId);
      const faces = await detectFaces(
        msg.detectRgba,
        msg.detectScale,
        msg.srcW,
        msg.srcH,
        msg.jobId,
        controller.signal
      );
      checkAborted(msg.jobId);
      self.postMessage({
        type: 'faces',
        jobId: msg.jobId,
        faces,
      } satisfies AIWorkerResponse);
    } catch (err) {
      const isAbort =
        abortedJobs.has(msg.jobId) ||
        (err instanceof Error && err.name === 'AbortError') ||
        (err instanceof DOMException && err.name === 'AbortError');
      self.postMessage({
        type: 'error',
        jobId: msg.jobId,
        message: err instanceof Error ? err.message : 'Face detection failed.',
        aborted: isAbort,
      } satisfies AIWorkerResponse);
    } finally {
      activeControllers.delete(msg.jobId);
      abortedJobs.delete(msg.jobId);
    }
    return;
  }

  const {
    jobId,
    srcRgba,
    srcW,
    srcH,
    origMaxEdge,
    detectRgba,
    detectScale,
    upscale,
    fidelity,
    faceRestore,
  } = msg;
  const controller = new AbortController();
  activeControllers.set(jobId, controller);
  const t0 = performance.now();

  try {
    checkAborted(jobId);

    // Step 1: Start loading Real-ESRGAN AND run fast YuNet face detection concurrently!
    // If faces are found, immediately begin downloading/caching GFPGAN (162 MB) in the background
    // so network latency overlaps with Real-ESRGAN inference!
    let faces: DetectedFace[] = [];

    if (faceRestore && detectRgba && detectScale) {
      postStatus(jobId, 'Preparing AI models & detecting faces…');
      const { webgpu } = await loadOrt();
      const realesrPrep = (
        webgpu
          ? getSession('realesr', false, jobId, false, controller.signal)
          : ensureWebGLRealESRGAN(jobId, false, controller.signal).then(async (res) => {
              if (!res) await getSession('realesr', false, jobId, false, controller.signal);
            })
      ).catch(() => null);

      faces = await detectFaces(
        detectRgba,
        detectScale,
        srcW,
        srcH,
        jobId,
        controller.signal
      );
      checkAborted(jobId);

      if (faces.length > 0 && !sessionCache.has('gfpgan:auto') && !sessionCache.has('gfpgan:wasm')) {
        // Prefetch GFPGAN model bytes silently in background while Real-ESRGAN runs
        fetchModelBytes('gfpgan', jobId, false, controller.signal).catch(() => null);
      }

      await realesrPrep;
    }

    checkAborted(jobId);

    // Step 2: Real-ESRGAN General v3 (WebGPU ONNX -> WebGL2 GPU -> Multi-threaded WASM)
    const sr = await runRealESRGAN(
      srcRgba,
      srcW,
      srcH,
      origMaxEdge,
      upscale,
      jobId,
      controller.signal
    );

    // Step 3: GFPGAN v1.4 aligned face restoration on detected faces
    let facesRestored = 0;
    if (faces.length > 0) {
      checkAborted(jobId);
      const faceStrength = Math.max(0.72, Math.min(0.98, 1.02 - fidelity * 0.16));
      facesRestored = await restoreDetectedFaces(
        srcRgba,
        srcW,
        srcH,
        sr.rgba,
        sr.width,
        sr.height,
        faces,
        faceStrength,
        jobId,
        controller.signal
      );
    }

    checkAborted(jobId);
    const durationMs = Math.max(1, Math.round(performance.now() - t0));

    self.postMessage(
      {
        type: 'result',
        jobId,
        rgba: sr.rgba,
        width: sr.width,
        height: sr.height,
        facesRestored,
        backend: sr.backend,
        durationMs,
      } satisfies AIWorkerResponse,
      [sr.rgba.buffer]
    );
  } catch (err) {
    const isAbort =
      abortedJobs.has(jobId) ||
      (err instanceof Error && err.name === 'AbortError') ||
      (err instanceof DOMException && err.name === 'AbortError');
    self.postMessage({
      type: 'error',
      jobId,
      message: err instanceof Error ? err.message : 'Browser AI enhancement failed.',
      aborted: isAbort,
    } satisfies AIWorkerResponse);
  } finally {
    activeControllers.delete(jobId);
    abortedJobs.delete(jobId);
  }
};
