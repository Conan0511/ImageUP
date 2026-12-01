import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  Download,
  ImagePlus,
  RotateCw,
  Settings,
  Sparkles,
  X,
} from 'lucide-react';
import { DropZone } from './components/DropZone';
import { MinimalStage } from './components/MinimalStage';
import { EnginePreference, SettingsDrawer } from './components/SettingsDrawer';
import { analyzeAutoEnhance } from './engine/autoEnhance';
import {
  CloudModelPreset,
  CloudProvider,
  CloudStatus,
  fetchCloudStatus,
  getSavedProviderKey,
  runCloudReminiEnhance,
} from './engine/cloud/cloudClient';
import { getExtensionForFormat } from './engine/exportImage';
import {
  buildGPUParams,
  getInstantMode,
  InstantModeId,
} from './engine/gpu/instantModes';
import { runNeuralWebGL2x } from './engine/gpu/neuralWebGLSR';
import { runInstantGPUEnhance } from './engine/gpu/webglEnhancer';
import { SamplePhoto } from './engine/sampleImages';
import { DEFAULT_SETTINGS, ExportFormat } from './engine/types';

function analyzeCanvasFast(canvas: HTMLCanvasElement) {
  const maxDim = 480;
  const scale = Math.min(1, maxDim / Math.max(canvas.width, canvas.height));
  const w = Math.max(1, Math.round(canvas.width * scale));
  const h = Math.max(1, Math.round(canvas.height * scale));
  const tmp = document.createElement('canvas');
  tmp.width = w;
  tmp.height = h;
  const ctx = tmp.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(canvas, 0, 0, w, h);
  return analyzeAutoEnhance(ctx.getImageData(0, 0, w, h));
}

function loadFileToCanvas(file: File): Promise<{ canvas: HTMLCanvasElement; name: string }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0);
        URL.revokeObjectURL(url);
        resolve({ canvas, name: file.name });
      } else {
        URL.revokeObjectURL(url);
        reject(new Error('Canvas context unavailable'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Could not open ${file.name}`));
    };
    img.src = url;
  });
}

export const App: React.FC = () => {
  // Active photo & result
  const [sourceCanvas, setSourceCanvas] = useState<HTMLCanvasElement | null>(null);
  const [fileName, setFileName] = useState<string>('photo.jpg');
  const [enhancedCanvas, setEnhancedCanvas] = useState<HTMLCanvasElement | null>(null);
  const [resultMeta, setResultMeta] = useState<string | null>(null);

  // Enhance execution state
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhanceStatus, setEnhanceStatus] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloaded, setDownloaded] = useState(false);
  const [isDraggingGlobal, setIsDraggingGlobal] = useState(false);

  // Clean hidden Settings Drawer state
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<CloudStatus>({
    replicateConfigured: false,
    falConfigured: false,
  });
  const [keyTick, setKeyTick] = useState(0);
  const [enginePref, setEnginePref] = useState<EnginePreference>('auto');
  const [provider, setProvider] = useState<CloudProvider>('replicate');
  const [cloudModel, setCloudModel] = useState<CloudModelPreset>('topaz-pro');
  const [upscale, setUpscale] = useState<2 | 4>(2);
  const [fidelity, setFidelity] = useState<number>(0.75);
  const [localMode, setLocalMode] = useState<InstantModeId>('citrus-hd');
  const [exportFormat, setExportFormat] = useState<ExportFormat>('image/jpeg');

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    fetchCloudStatus().then((status) => {
      setCloudStatus(status);
      if (!status.replicateConfigured && status.falConfigured) {
        setProvider('fal');
      }
    });
  }, []);

  const hasCloudKey = Boolean(
    keyTick >= 0 &&
      ((provider === 'replicate'
        ? cloudStatus.replicateConfigured
        : cloudStatus.falConfigured) ||
        getSavedProviderKey(provider))
  );

  const willUseCloud =
    enginePref === 'cloud' || (enginePref === 'auto' && hasCloudKey);

  const openPhoto = useCallback((canvas: HTMLCanvasElement, name: string) => {
    abortRef.current?.abort();
    abortRef.current = null;
    setSourceCanvas(canvas);
    setFileName(name);
    setEnhancedCanvas(null);
    setResultMeta(null);
    setIsEnhancing(false);
    setEnhanceStatus(null);
    setErrorMsg(null);
    setDownloaded(false);
  }, []);

  const handleFileSelected = useCallback(
    async (file: File) => {
      try {
        const { canvas, name } = await loadFileToCanvas(file);
        openPhoto(canvas, name);
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to load image.');
      }
    },
    [openPhoto]
  );

  const handleSampleSelected = useCallback(
    (sample: SamplePhoto) => {
      const canvas = sample.generate();
      openPhoto(canvas, `${sample.id}.jpg`);
    },
    [openPhoto]
  );

  // Paste photo anywhere with Ctrl+V
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) {
            e.preventDefault();
            handleFileSelected(f);
            return;
          }
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFileSelected]);

  // THE SINGLE 1-CLICK ENHANCE ACTION (Remini & Citrus style!)
  const handleOneClickEnhance = useCallback(async () => {
    if (!sourceCanvas || isEnhancing) return;
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsEnhancing(true);
    setErrorMsg(null);
    setDownloaded(false);

    if (willUseCloud) {
      if (!hasCloudKey) {
        setIsEnhancing(false);
        setSettingsOpen(true);
        setErrorMsg('Add a Replicate or fal.ai key in Settings to use Cloud Pro AI, or switch to Auto.');
        return;
      }

      setEnhanceStatus('Restoring faces & HD clarity…');
      try {
        const res = await runCloudReminiEnhance({
          sourceCanvas,
          provider,
          model: cloudModel,
          fidelity,
          upscale,
          faceEnhance: true,
          backgroundEnhance: true,
          signal: controller.signal,
        });
        setEnhancedCanvas(res.canvas);
        setResultMeta(
          `${res.width} × ${res.height} · ${res.modelName.replace(/ \(.*\)/, '')} · ${(res.durationMs / 1000).toFixed(1)}s`
        );
      } catch (err) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          setErrorMsg(err instanceof Error ? err.message : 'Cloud enhancement failed.');
        }
      } finally {
        setIsEnhancing(false);
        setEnhanceStatus(null);
        abortRef.current = null;
      }
      return;
    }

    // Instant Local Neural WebGL2 Pipeline:
    // 1) Circular YCbCr SmartDeNoise + RL Deconvolution (BrutPitt/glslSmartDeNoise)
    // 2) Real Neural 2x CNN Super-Resolution on WebGL2 GPU (sb2702/websr-webgl)
    // 3) Edge-Gated AMD RCAS Sharpening + Retinex Local Contrast + Auto Tone
    setEnhanceStatus('Enhancing with Neural WebGL2…');
    try {
      const t0 = performance.now();
      const analysis = analyzeCanvasFast(sourceCanvas);
      const modeDef = getInstantMode(localMode);
      const tone = modeDef.buildTone(analysis);
      const effectiveScale: 1 | 2 | 4 =
        Math.max(sourceCanvas.width, sourceCanvas.height) > 2200 ? 1 : upscale;

      const fullParams = buildGPUParams(
        modeDef,
        effectiveScale,
        1,
        tone,
        analysis.metrics.noiseLevel
      );

      let finalCanvas: HTMLCanvasElement;
      let engineTag = 'WebGL2 HD';

      if (effectiveScale >= 2) {
        // Step 1: Clean grain cleanly at native resolution before neural CNN upscaling
        const denoised = runInstantGPUEnhance(sourceCanvas, {
          scale: 1,
          denoise: fullParams.denoise,
          unblur: 0,
          clarity: 0,
          strength: 1,
          tone: { ...DEFAULT_SETTINGS },
        });

        // Step 2: Run real pre-trained 2x CNN on WebGL2 GPU (@websr/webgl)
        const neural = await runNeuralWebGL2x(denoised.canvas);

        if (neural) {
          // Step 3: Optional extra 2x FSR for 4x Ultra + Edge-Gated RCAS & Fine Micro-Clarity
          const post = runInstantGPUEnhance(neural.canvas, {
            scale: effectiveScale === 4 ? 2 : 1,
            denoise: 0,
            unblur: fullParams.unblur * 0.92,
            clarity: fullParams.clarity,
            strength: 1,
            tone,
          });
          finalCanvas = post.canvas;
          engineTag = 'Neural CNN';
        } else {
          // Seamless fallback to full AMD FSR 1.0 EASU GPU pipeline
          finalCanvas = runInstantGPUEnhance(sourceCanvas, fullParams).canvas;
        }
      } else {
        finalCanvas = runInstantGPUEnhance(sourceCanvas, fullParams).canvas;
      }

      const elapsed = Math.max(1, Math.round(performance.now() - t0));
      if (elapsed < 320) {
        await new Promise((r) => setTimeout(r, 320 - elapsed));
      }

      if (controller.signal.aborted) return;

      setEnhancedCanvas(finalCanvas);
      setResultMeta(
        `${finalCanvas.width} × ${finalCanvas.height} HD · ${engineTag} · ${elapsed}ms`
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Enhancement failed.');
    } finally {
      setIsEnhancing(false);
      setEnhanceStatus(null);
      abortRef.current = null;
    }
  }, [
    sourceCanvas,
    isEnhancing,
    willUseCloud,
    hasCloudKey,
    provider,
    cloudModel,
    fidelity,
    upscale,
    localMode,
  ]);

  // 1-Click Direct Download (no modal friction!)
  const handleOneClickDownload = useCallback(() => {
    if (!enhancedCanvas) return;
    enhancedCanvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const base = fileName.replace(/\.[^/.]+$/, '') || 'photo';
        a.href = url;
        a.download = `${base}-enhanced.${getExtensionForFormat(exportFormat)}`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setDownloaded(true);
        setTimeout(() => setDownloaded(false), 2000);
      },
      exportFormat,
      exportFormat === 'image/png' ? undefined : 0.94
    );
  }, [enhancedCanvas, fileName, exportFormat]);

  return (
    <div
      className="minimal-app"
      onDragOver={(e) => {
        e.preventDefault();
        if (sourceCanvas) setIsDraggingGlobal(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDraggingGlobal(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingGlobal(false);
        const file = Array.from(e.dataTransfer.files).find((f) =>
          f.type.startsWith('image/')
        );
        if (file) handleFileSelected(file);
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
        className="sr-only"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFileSelected(file);
          e.target.value = '';
        }}
      />

      {/* Ultra-Clean Top Bar */}
      <header className="minimal-topbar">
        <button
          type="button"
          className="brand-home-btn"
          onClick={() => {
            abortRef.current?.abort();
            setSourceCanvas(null);
            setEnhancedCanvas(null);
            setErrorMsg(null);
          }}
        >
          <div className="brand-mark remini-mark">
            <Sparkles size={16} />
          </div>
          <span className="brand-name">ImageUP</span>
        </button>

        <div className="topbar-right">
          {sourceCanvas && (
            <button
              type="button"
              className="topbar-pill-btn"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus size={15} />
              <span>New Photo</span>
            </button>
          )}
          <button
            type="button"
            className="topbar-gear-btn"
            onClick={() => setSettingsOpen(true)}
            title="Enhancement Settings & Cloud Pro AI"
            aria-label="Settings"
          >
            <Settings size={17} />
            {hasCloudKey && <span className="gear-dot" />}
          </button>
        </div>
      </header>

      {/* Main Centered Experience */}
      {!sourceCanvas ? (
        <DropZone
          onFileSelected={handleFileSelected}
          onSampleSelected={handleSampleSelected}
        />
      ) : (
        <main className="minimal-workspace">
          <MinimalStage
            originalCanvas={sourceCanvas}
            enhancedCanvas={enhancedCanvas}
            isEnhancing={isEnhancing}
            enhanceStatus={enhanceStatus}
          />

          {/* Floating Clean Bottom Action Bar — 1 Click! */}
          <div className="minimal-dock">
            {errorMsg && (
              <div className="dock-error">
                <span>{errorMsg}</span>
                <button
                  type="button"
                  className="dock-error-close"
                  onClick={() => setErrorMsg(null)}
                  aria-label="Dismiss error"
                >
                  <X size={13} />
                </button>
              </div>
            )}

            {resultMeta && !isEnhancing && (
              <div className="dock-meta">{resultMeta}</div>
            )}

            <div className="dock-actions">
              {!enhancedCanvas ? (
                <button
                  type="button"
                  className="btn-hero-enhance"
                  onClick={handleOneClickEnhance}
                  disabled={isEnhancing}
                >
                  <Sparkles size={18} />
                  <span>{isEnhancing ? 'Enhancing…' : 'Enhance'}</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn-dock-secondary"
                    onClick={handleOneClickEnhance}
                    disabled={isEnhancing}
                    title="Re-run enhancement with current settings"
                  >
                    <RotateCw size={15} />
                    <span>Enhance Again</span>
                  </button>
                  <button
                    type="button"
                    className="btn-hero-enhance"
                    onClick={handleOneClickDownload}
                  >
                    {downloaded ? <Check size={18} /> : <Download size={18} />}
                    <span>{downloaded ? 'Saved HD!' : 'Download HD'}</span>
                  </button>
                </>
              )}
            </div>
          </div>
        </main>
      )}

      {/* Global Drag Overlay */}
      {isDraggingGlobal && (
        <div className="global-drop-overlay">
          <div className="global-drop-card">
            <ImagePlus size={36} />
            <span>Drop photo to enhance</span>
          </div>
        </div>
      )}

      {/* Hidden Power Settings Drawer */}
      <SettingsDrawer
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        cloudStatus={cloudStatus}
        enginePref={enginePref}
        onEnginePrefChange={setEnginePref}
        provider={provider}
        onProviderChange={setProvider}
        cloudModel={cloudModel}
        onCloudModelChange={setCloudModel}
        upscale={upscale}
        onUpscaleChange={setUpscale}
        fidelity={fidelity}
        onFidelityChange={setFidelity}
        localMode={localMode}
        onLocalModeChange={setLocalMode}
        exportFormat={exportFormat}
        onExportFormatChange={setExportFormat}
        onKeyChanged={() => setKeyTick((t) => t + 1)}
      />
    </div>
  );
};
