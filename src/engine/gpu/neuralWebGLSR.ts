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

/**
 * Runs real pre-trained 2x CNN super-resolution directly on the WebGL2 GPU
 * using @websr/webgl (sb2702/websr-webgl + Anime4K/WebSR trained weights).
 * Returns null gracefully if the device lacks WebGL2 float render targets.
 */
export async function runNeuralWebGL2x(
  sourceCanvas: HTMLCanvasElement
): Promise<NeuralWebGLResult | null> {
  const loaded = await ensureWeights();
  if (!loaded) return null;

  const t0 = performance.now();
  const glCanvas = document.createElement('canvas');
  glCanvas.width = sourceCanvas.width * 2;
  glCanvas.height = sourceCanvas.height * 2;

  const gl = WebSRWebGL.initWebGL(glCanvas);
  if (!gl) return null;

  const websr = new WebSRWebGL({
    canvas: glCanvas,
    gl,
    network_name: loaded.name,
    weights: loaded.weights,
    resolution: { width: sourceCanvas.width, height: sourceCanvas.height },
  });

  const bitmap = await createImageBitmap(sourceCanvas);
  try {
    await websr.render(bitmap);
    const outW = glCanvas.width;
    const outH = glCanvas.height;
    const rawBottomUp = websr.readPixels();

    // Flip bottom-up WebGL readPixels into standard top-down 2D Canvas ImageData
    const topDown = new Uint8ClampedArray(outW * outH * 4);
    const rowBytes = outW * 4;
    for (let y = 0; y < outH; y++) {
      const srcOffset = (outH - 1 - y) * rowBytes;
      const dstOffset = y * rowBytes;
      topDown.set(rawBottomUp.subarray(srcOffset, srcOffset + rowBytes), dstOffset);
    }

    const outCanvas = document.createElement('canvas');
    outCanvas.width = outW;
    outCanvas.height = outH;
    const ctx = outCanvas.getContext('2d')!;
    ctx.putImageData(new ImageData(topDown, outW, outH), 0, 0);

    return {
      canvas: outCanvas,
      networkName: loaded.name,
      durationMs: Math.max(1, Math.round(performance.now() - t0)),
    };
  } catch (err) {
    console.warn('[ImageUP] WebSR neural pass fell back to FSR:', err);
    return null;
  } finally {
    bitmap.close();
    await websr.destroy();
  }
}
