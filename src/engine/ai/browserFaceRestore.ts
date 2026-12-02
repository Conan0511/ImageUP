import { applyWaveletColorFix } from '../gpu/webglEnhancer';
import type {
  AIBackend,
  AIWorkerDetectFacesRequest,
  AIWorkerMessage,
  AIWorkerRequest,
  AIWorkerResponse,
  DetectedFaceBox,
} from './aiWorker';

export type { DetectedFaceBox };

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
  backend: AIBackend;
  durationMs: number;
}

let sharedWorker: Worker | null = null;
let nextJobId = 1;

function getWorker(): Worker {
  if (!sharedWorker) {
    sharedWorker = new Worker(new URL('./aiWorker.ts', import.meta.url), {
      type: 'module',
    });
  }
  return sharedWorker;
}

/**
 * Silently warms up the off-main-thread AI worker (YuNet + Real-ESRGAN, plus GFPGAN
 * only if already present in Cache Storage) when the user opens a photo so clicking
 * Enhance starts immediately with minimal cold-start latency.
 */
export function prewarmBrowserAI(): void {
  try {
    getWorker().postMessage({ type: 'prewarm' } satisfies AIWorkerMessage);
  } catch {
    // Best-effort prewarm
  }
}

/**
 * Lightweight YuNet face detection (~20ms in the off-main-thread AI worker, 0.2 MB model).
 * Used by Flagship Camera Smart HDR for semantic face-priority metering & skin protection.
 */
export async function detectPhotoFaces(
  sourceCanvas: HTMLCanvasElement,
  signal?: AbortSignal
): Promise<DetectedFaceBox[]> {
  checkAborted(signal);
  const DETECT_SIZE = 640;
  const srcW = sourceCanvas.width;
  const srcH = sourceCanvas.height;
  const detectScale = DETECT_SIZE / Math.max(srcW, srcH, 1);
  const nw = Math.max(1, Math.min(DETECT_SIZE, Math.round(srcW * detectScale)));
  const nh = Math.max(1, Math.min(DETECT_SIZE, Math.round(srcH * detectScale)));

  const letterbox = document.createElement('canvas');
  letterbox.width = DETECT_SIZE;
  letterbox.height = DETECT_SIZE;
  const lctx = letterbox.getContext('2d', { willReadFrequently: true })!;
  lctx.fillStyle = '#000';
  lctx.fillRect(0, 0, DETECT_SIZE, DETECT_SIZE);
  lctx.drawImage(sourceCanvas, 0, 0, nw, nh);
  const detectRgba = lctx.getImageData(0, 0, DETECT_SIZE, DETECT_SIZE).data;

  const worker = getWorker();
  const jobId = nextJobId++;

  return new Promise((resolve, reject) => {
    const cleanup = () => {
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
      signal?.removeEventListener('abort', onAbort);
    };

    const onAbort = () => {
      cleanup();
      worker.postMessage({ type: 'cancel', jobId } satisfies AIWorkerMessage);
      reject(new DOMException('Face detection cancelled', 'AbortError'));
    };

    const onError = () => {
      cleanup();
      resolve([]);
    };

    const onMessage = (ev: MessageEvent<AIWorkerResponse>) => {
      const data = ev.data;
      if (data.jobId !== jobId) return;
      if (data.type === 'status') return;
      cleanup();
      if (data.type === 'faces') {
        resolve(data.faces);
      } else if (data.type === 'error' && data.aborted) {
        reject(new DOMException('Face detection cancelled', 'AbortError'));
      } else {
        resolve([]);
      }
    };

    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    signal?.addEventListener('abort', onAbort, { once: true });

    worker.postMessage(
      {
        type: 'detectFaces',
        jobId,
        detectRgba,
        detectScale,
        srcW,
        srcH,
      } satisfies AIWorkerDetectFacesRequest,
      [detectRgba.buffer]
    );
  });
}

function resetWorker() {
  if (sharedWorker) {
    sharedWorker.terminate();
    sharedWorker = null;
  }
}

function checkAborted(signal?: AbortSignal) {
  if (signal?.aborted) {
    throw new DOMException('Enhancement cancelled', 'AbortError');
  }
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

/**
 * Prepares compact, GPU-resized pixel buffers for the off-main-thread AI worker:
 * - Source buffer capped at <=2048px (plenty for 512x512 GFPGAN face alignment without 50MB copies)
 * - 640x640 letterboxed buffer for YuNet face detection
 */
function prepareWorkerInputs(sourceCanvas: HTMLCanvasElement, faceRestore: boolean) {
  const MAX_SRC_EDGE = 2048;
  const origMaxEdge = Math.max(sourceCanvas.width, sourceCanvas.height, 1);
  const srcScale = origMaxEdge > MAX_SRC_EDGE ? MAX_SRC_EDGE / origMaxEdge : 1;
  const srcW = Math.max(1, Math.round(sourceCanvas.width * srcScale));
  const srcH = Math.max(1, Math.round(sourceCanvas.height * srcScale));

  let srcRgba: Uint8ClampedArray;
  if (srcScale < 0.999) {
    const scaled = resizeCanvas(sourceCanvas, srcW, srcH);
    srcRgba = scaled
      .getContext('2d', { willReadFrequently: true })!
      .getImageData(0, 0, srcW, srcH).data;
  } else {
    // Always copy into an independent ImageData buffer so transferring it to the worker
    // never detaches any buffer owned by the source canvas.
    const tmp = document.createElement('canvas');
    tmp.width = srcW;
    tmp.height = srcH;
    const tctx = tmp.getContext('2d', { willReadFrequently: true })!;
    tctx.drawImage(sourceCanvas, 0, 0);
    srcRgba = tctx.getImageData(0, 0, srcW, srcH).data;
  }

  let detectRgba: Uint8ClampedArray | undefined;
  let detectScale: number | undefined;
  if (faceRestore) {
    const DETECT_SIZE = 640;
    detectScale = DETECT_SIZE / Math.max(srcW, srcH, 1);
    const nw = Math.max(1, Math.min(DETECT_SIZE, Math.round(srcW * detectScale)));
    const nh = Math.max(1, Math.min(DETECT_SIZE, Math.round(srcH * detectScale)));

    const letterbox = document.createElement('canvas');
    letterbox.width = DETECT_SIZE;
    letterbox.height = DETECT_SIZE;
    const lctx = letterbox.getContext('2d', { willReadFrequently: true })!;
    lctx.fillStyle = '#000';
    lctx.fillRect(0, 0, DETECT_SIZE, DETECT_SIZE);
    lctx.drawImage(sourceCanvas, 0, 0, nw, nh);
    detectRgba = lctx.getImageData(0, 0, DETECT_SIZE, DETECT_SIZE).data;
  }

  return { srcRgba, srcW, srcH, origMaxEdge, detectRgba, detectScale };
}

function runWorkerEnhance(
  payload: Omit<AIWorkerRequest, 'type' | 'jobId'>,
  signal?: AbortSignal,
  onStatus?: (msg: string) => void
): Promise<{
  rgba: Uint8ClampedArray;
  width: number;
  height: number;
  facesRestored: number;
  backend: AIBackend;
  durationMs: number;
}> {
  checkAborted(signal);
  const worker = getWorker();
  const jobId = nextJobId++;

  return new Promise((resolve, reject) => {
    const cleanup = () => {
      worker.removeEventListener('message', onMessage);
      worker.removeEventListener('error', onError);
      signal?.removeEventListener('abort', onAbort);
    };

    const onAbort = () => {
      cleanup();
      worker.postMessage({ type: 'cancel', jobId } satisfies AIWorkerMessage);
      reject(new DOMException('Enhancement cancelled', 'AbortError'));
    };

    const onError = (ev: ErrorEvent) => {
      cleanup();
      resetWorker();
      reject(new Error(ev.message || 'AI worker crashed unexpectedly.'));
    };

    const onMessage = (ev: MessageEvent<AIWorkerResponse>) => {
      const data = ev.data;
      if (data.jobId !== jobId) return;

      if (data.type === 'status') {
        onStatus?.(data.message);
        return;
      }

      cleanup();
      if (data.type === 'error') {
        if (data.aborted) {
          reject(new DOMException('Enhancement cancelled', 'AbortError'));
        } else {
          reject(new Error(data.message));
        }
        return;
      }

      if (data.type !== 'result') return;

      resolve({
        rgba: data.rgba,
        width: data.width,
        height: data.height,
        facesRestored: data.facesRestored,
        backend: data.backend,
        durationMs: data.durationMs,
      });
    };

    worker.addEventListener('message', onMessage);
    worker.addEventListener('error', onError);
    signal?.addEventListener('abort', onAbort, { once: true });

    const transfer: Transferable[] = [payload.srcRgba.buffer];
    if (payload.detectRgba) {
      transfer.push(payload.detectRgba.buffer);
    }

    worker.postMessage(
      {
        type: 'enhance',
        jobId,
        ...payload,
      } satisfies AIWorkerRequest,
      transfer
    );
  });
}

// ============================================================================
// Public Entry Point: Complete Off-Main-Thread Citrus-Grade In-Browser AI Restore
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
  const prepared = prepareWorkerInputs(sourceCanvas, faceRestore);

  // Run YuNet + Real-ESRGAN v3 + GFPGAN v1.4 entirely off the main UI thread
  const workerRes = await runWorkerEnhance(
    {
      ...prepared,
      upscale,
      fidelity,
      faceRestore,
    },
    signal,
    onStatus
  );

  checkAborted(signal);

  // Paint returned RGBA buffer into an HTMLCanvasElement
  const rawCanvas = document.createElement('canvas');
  rawCanvas.width = workerRes.width;
  rawCanvas.height = workerRes.height;
  const rctx = rawCanvas.getContext('2d')!;
  rctx.putImageData(
    new ImageData(
      new Uint8ClampedArray(workerRes.rgba.buffer as ArrayBuffer, workerRes.rgba.byteOffset, workerRes.rgba.byteLength),
      workerRes.width,
      workerRes.height
    ),
    0,
    0
  );

  // Land cleanly on target resolution (cap at 3072px so memory stays snappy on all devices)
  const capDim = 3072;
  const srcMax = Math.max(sourceCanvas.width, sourceCanvas.height, 1);
  const desiredMax = Math.min(capDim, srcMax * upscale);
  const desiredScale = desiredMax / srcMax;
  const finalW = Math.max(1, Math.round(sourceCanvas.width * desiredScale));
  const finalH = Math.max(1, Math.round(sourceCanvas.height * desiredScale));

  let resultCanvas =
    finalW === workerRes.width && finalH === workerRes.height
      ? rawCanvas
      : resizeCanvas(rawCanvas, finalW, finalH);

  // StableSR Wavelet Brightness & Color Lock on WebGL2 GPU (preserves exact original lighting!)
  if (preserveBrightness) {
    checkAborted(signal);
    onStatus?.('Locking original brightness & skin tone…');
    resultCanvas = applyWaveletColorFix(resultCanvas, sourceCanvas, 0.92);
  }

  const durationMs = Math.max(1, Math.round(performance.now() - t0));
  return {
    canvas: resultCanvas,
    width: resultCanvas.width,
    height: resultCanvas.height,
    facesRestored: workerRes.facesRestored,
    backend: workerRes.backend,
    durationMs,
  };
}
