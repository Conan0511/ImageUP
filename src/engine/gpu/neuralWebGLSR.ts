import WebSRWebGL, { NetworkName } from '@websr/webgl';

export interface NeuralWebGLResult {
  canvas: HTMLCanvasElement;
  networkName: NetworkName;
  durationMs: number;
}

let cachedNetwork: NetworkName | null = null;
let cachedWeights: unknown = null;
let supportChecked = false;
let isSupported = false;

let sharedCanvas: HTMLCanvasElement | null = null;
let sharedGl: WebGL2RenderingContext | null = null;
let sharedWebSR: WebSRWebGL | null = null;

async function ensureWeights(): Promise<{ name: NetworkName; weights: unknown } | null> {
  if (cachedNetwork && cachedWeights) {
    return { name: cachedNetwork, weights: cachedWeights };
  }

  if (supportChecked && !isSupported) return null;

  const scratchGl = WebSRWebGL.initWebGL();
  supportChecked = true;
  if (!scratchGl) {
    isSupported = false;
    return null;
  }

  let chosen: NetworkName | null = null;
  let weightUrl = '';

  if (WebSRWebGL.supportsNetwork('websr/cnn-m', scratchGl)) {
    chosen = 'websr/cnn-m';
    weightUrl = `${import.meta.env.BASE_URL}weights/cnn-m.bin`;
  } else if (WebSRWebGL.supportsNetwork('websr/cnn-s', scratchGl)) {
    chosen = 'websr/cnn-s';
    weightUrl = `${import.meta.env.BASE_URL}weights/cnn-s.bin`;
  }

  if (!chosen) {
    isSupported = false;
    return null;
  }

  try {
    const resp = await fetch(weightUrl);
    if (!resp.ok) return null;
    const buf = await resp.arrayBuffer();
    cachedWeights = WebSRWebGL.parseBinaryWeights(buf);
    cachedNetwork = chosen;
    isSupported = true;
    return { name: chosen, weights: cachedWeights };
  } catch (err) {
    console.warn('[ImageUP] Failed to load WebSR neural weights:', err);
    return null;
  }
}

function getOrCreateRunner(
  name: NetworkName,
  weights: unknown,
  width: number,
  height: number
): { canvas: HTMLCanvasElement; websr: WebSRWebGL } | null {
  if (sharedWebSR && sharedCanvas && sharedGl && !sharedGl.isContextLost()) {
    return { canvas: sharedCanvas, websr: sharedWebSR };
  }

  // Context lost or first run — create a persistent WebGL2 context & WebSR runner
  sharedCanvas = document.createElement('canvas');
  sharedCanvas.width = width * 2;
  sharedCanvas.height = height * 2;

  const gl = WebSRWebGL.initWebGL(sharedCanvas);
  if (!gl) {
    sharedCanvas = null;
    sharedGl = null;
    sharedWebSR = null;
    return null;
  }

  sharedGl = gl;
  sharedWebSR = new WebSRWebGL({
    canvas: sharedCanvas,
    gl,
    network_name: name,
    weights,
    resolution: { width, height },
  });

  return { canvas: sharedCanvas, websr: sharedWebSR };
}

/**
 * Runs real pre-trained 2x CNN super-resolution directly on the WebGL2 GPU
 * using @websr/webgl (reusing the WebGL2 context/shaders across photos and blitting
 * directly via GPU drawImage instead of synchronous readPixels + CPU row flip).
 */
export async function runNeuralWebGL2x(
  sourceCanvas: HTMLCanvasElement
): Promise<NeuralWebGLResult | null> {
  const loaded = await ensureWeights();
  if (!loaded) return null;

  const t0 = performance.now();
  const runner = getOrCreateRunner(
    loaded.name,
    loaded.weights,
    sourceCanvas.width,
    sourceCanvas.height
  );
  if (!runner) return null;

  const bitmap = await createImageBitmap(sourceCanvas);
  try {
    await runner.websr.render(bitmap);
    const outW = runner.canvas.width;
    const outH = runner.canvas.height;

    // Direct GPU-to-2D canvas blit (preserveDrawingBuffer: true in WebSRWebGL.initWebGL).
    // Avoids synchronous gl.readPixels() GPU->CPU stall + CPU row-flip + putImageData().
    const outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const ctx = outCanvas.getContext('2d')!;
    ctx.drawImage(runner.canvas, 0, 0);

    return {
      canvas: outCanvas,
      networkName: loaded.name,
      durationMs: Math.max(1, Math.round(performance.now() - t0)),
    };
  } catch (err) {
    console.warn('[ImageUP] WebSR neural pass fell back to FSR:', err);
    // Reset runner in case GL state became invalid
    await sharedWebSR?.destroy().catch(() => {});
    sharedWebSR = null;
    sharedGl = null;
    sharedCanvas = null;
    return null;
  } finally {
    bitmap.close();
  }
}
