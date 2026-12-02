import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  AlertCircle,
  Aperture,
  Check,
  Cloud,
  Cpu,
  Download,
  Focus,
  FolderArchive,
  ImagePlus,
  Loader2,
  Moon,
  Plus,
  RotateCw,
  Settings,
  Sun,
  X,
} from 'lucide-react';
import { DropZone, UploadMode } from './components/DropZone';
import { MinimalStage } from './components/MinimalStage';
import { EnginePreference, SettingsDrawer } from './components/SettingsDrawer';
import { runBrowserCitrusRestore } from './engine/ai/browserFaceRestore';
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
import {
  applyWaveletColorFix,
  runInstantGPUEnhance,
} from './engine/gpu/webglEnhancer';
import { SamplePhoto } from './engine/sampleImages';
import { DEFAULT_SETTINGS, ExportFormat } from './engine/types';

interface PhotoJob {
  id: string;
  name: string;
  sourceCanvas: HTMLCanvasElement;
  thumbUrl: string;
  enhancedCanvas: HTMLCanvasElement | null;
  status: 'pending' | 'enhancing' | 'done' | 'error';
  meta: string | null;
  error: string | null;
}

function createThumbUrl(canvas: HTMLCanvasElement): string {
  const tw = 112;
  const th = Math.max(56, Math.min(92, Math.round((tw * canvas.height) / canvas.width)));
  const t = document.createElement('canvas');
  t.width = tw;
  t.height = th;
  const ctx = t.getContext('2d');
  if (ctx) {
    ctx.drawImage(canvas, 0, 0, tw, th);
    return t.toDataURL('image/jpeg', 0.8);
  }
  return '';
}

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

function canvasToBlob(canvas: HTMLCanvasElement, format: ExportFormat): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Failed to encode image.'));
      },
      format,
      format === 'image/png' ? undefined : 0.94
    );
  });
}

export const App: React.FC = () => {
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    try {
      const saved = localStorage.getItem('imageup-theme');
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });
  const [uploadMode, setUploadMode] = useState<UploadMode>('single');
  const [jobs, setJobs] = useState<PhotoJob[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('imageup-theme', theme);
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [theme]);

  // Enhance execution state
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhanceStatus, setEnhanceStatus] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadedTag, setDownloadedTag] = useState<'single' | 'zip' | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const [isDraggingGlobal, setIsDraggingGlobal] = useState(false);

  // Hidden Power Settings Drawer state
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

  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const addMoreInputRef = useRef<HTMLInputElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    fetchCloudStatus().then((status) => {
      setCloudStatus(status);
      if (!status.replicateConfigured && status.falConfigured) {
        setProvider('fal');
      }
    });
  }, []);

  const activeJob = useMemo(
    () => jobs.find((j) => j.id === activeId) ?? jobs[0] ?? null,
    [jobs, activeId]
  );

  const isBatchSession = uploadMode === 'batch' || jobs.length > 1;
  const doneCount = useMemo(
    () => jobs.filter((j) => j.status === 'done' && j.enhancedCanvas).length,
    [jobs]
  );
  const pendingCount = useMemo(
    () => jobs.filter((j) => j.status !== 'done' || !j.enhancedCanvas).length,
    [jobs]
  );

  const hasCloudKey = Boolean(
    keyTick >= 0 &&
      ((provider === 'replicate'
        ? cloudStatus.replicateConfigured
        : cloudStatus.falConfigured) ||
        getSavedProviderKey(provider))
  );

  const willUseCloud =
    enginePref === 'cloud' || (enginePref === 'auto' && hasCloudKey);

  const buildJobsFromCanvases = (
    entries: { canvas: HTMLCanvasElement; name: string }[]
  ): PhotoJob[] =>
    entries.map((entry, idx) => ({
      id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
      name: entry.name,
      sourceCanvas: entry.canvas,
      thumbUrl: createThumbUrl(entry.canvas),
      enhancedCanvas: null,
      status: 'pending',
      meta: null,
      error: null,
    }));

  const openCanvases = useCallback(
    (
      entries: { canvas: HTMLCanvasElement; name: string }[],
      mode: UploadMode,
      append = false
    ) => {
      if (entries.length === 0) return;
      if (!append) {
        abortRef.current?.abort();
        abortRef.current = null;
        setIsEnhancing(false);
        setEnhanceStatus(null);
      }
      setErrorMsg(null);
      setDownloadedTag(null);

      const newJobs = buildJobsFromCanvases(entries);
      setUploadMode(append || entries.length > 1 ? 'batch' : mode);

      if (append) {
        setJobs((prev) => [...prev, ...newJobs]);
        setActiveId((cur) => cur ?? newJobs[0].id);
      } else {
        setJobs(newJobs);
        setActiveId(newJobs[0].id);
      }
    },
    []
  );

  const handleFilesSelected = useCallback(
    async (files: File[], mode: UploadMode, append = false) => {
      const loaded: { canvas: HTMLCanvasElement; name: string }[] = [];
      for (const f of files) {
        try {
          loaded.push(await loadFileToCanvas(f));
        } catch {
          // Skip unreadable files
        }
      }
      if (loaded.length > 0) {
        openCanvases(loaded, mode, append);
      } else {
        setErrorMsg('Could not decode the selected image file(s).');
      }
    },
    [openCanvases]
  );

  const handleSampleSelected = useCallback(
    (sample: SamplePhoto) => {
      openCanvases([{ canvas: sample.generate(), name: `${sample.id}.jpg` }], 'single', false);
    },
    [openCanvases]
  );

  const handleSampleBatchSelected = useCallback(
    (samples: SamplePhoto[]) => {
      const entries = samples.map((s) => ({
        canvas: s.generate(),
        name: `${s.id}.jpg`,
      }));
      openCanvases(entries, 'batch', false);
    },
    [openCanvases]
  );

  const handleRemoveJob = useCallback(
    (id: string) => {
      if (isEnhancing) return;
      setJobs((prev) => {
        const next = prev.filter((j) => j.id !== id);
        if (id === activeId) {
          setActiveId(next[0]?.id ?? null);
        }
        return next;
      });
    },
    [activeId, isEnhancing]
  );

  // Paste photo(s) anywhere with Ctrl+V
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      const files: File[] = [];
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const f = item.getAsFile();
          if (f) files.push(f);
        }
      }
      if (files.length > 0) {
        e.preventDefault();
        const shouldAppend = jobs.length > 0 && isBatchSession;
        handleFilesSelected(
          files,
          files.length > 1 || shouldAppend ? 'batch' : uploadMode,
          shouldAppend
        );
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFilesSelected, jobs.length, isBatchSession, uploadMode]);

  // Enhance a single photo (Cloud Pro AI OR Browser GFPGAN v1.4 + Real-ESRGAN v3 OR Fast WebGL2)
  const enhanceSingleCanvas = useCallback(
    async (
      sourceCanvas: HTMLCanvasElement,
      signal: AbortSignal,
      onProgress?: (msg: string) => void
    ): Promise<{ canvas: HTMLCanvasElement; meta: string }> => {
      if (willUseCloud) {
        const res = await runCloudReminiEnhance({
          sourceCanvas,
          provider,
          model: cloudModel,
          fidelity,
          upscale,
          faceEnhance: true,
          backgroundEnhance: true,
          signal,
        });
        // Lock Cloud Pro AI output brightness & color back to original photo via StableSR Wavelet Color Fix
        const colorLocked = applyWaveletColorFix(res.canvas, sourceCanvas, 1.0);
        return {
          canvas: colorLocked,
          meta: `${res.width}×${res.height} · ${res.modelName.replace(/ \(.*\)/, '')} · ${(res.durationMs / 1000).toFixed(1)}s`,
        };
      }

      const modeDef = getInstantMode(localMode);
      const useBrowserAI = enginePref === 'auto' || enginePref === 'ai';

      // Default Citrus-grade Browser AI: Real-ESRGAN General v3 + YuNet + GFPGAN v1.4 Face Restore + Wavelet Lock
      if (useBrowserAI) {
        try {
          const aiRes = await runBrowserCitrusRestore(sourceCanvas, {
            upscale,
            fidelity,
            faceRestore: true,
            preserveBrightness: modeDef.preserveBrightness,
            signal,
            onStatus: onProgress,
          });
          const faceTag =
            aiRes.facesRestored > 0
              ? `GFPGAN v1.4 (${aiRes.facesRestored} ${aiRes.facesRestored === 1 ? 'face' : 'faces'}) + Real-ESRGAN`
              : 'Real-ESRGAN v3';
          return {
            canvas: aiRes.canvas,
            meta: `${aiRes.width}×${aiRes.height} HD · ${faceTag} · ${(aiRes.durationMs / 1000).toFixed(1)}s`,
          };
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') throw err;
          console.warn('[ImageUP] Browser AI unavailable, falling back to Fast WebGL2:', err);
          onProgress?.('Falling back to Fast WebGL2…');
        }
      }

      const t0 = performance.now();
      const analysis = analyzeCanvasFast(sourceCanvas);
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
        const denoised = runInstantGPUEnhance(sourceCanvas, {
          scale: 1,
          denoise: fullParams.denoise,
          unblur: 0,
          clarity: 0,
          strength: 1,
          tone: { ...DEFAULT_SETTINGS },
        });

        const neural = await runNeuralWebGL2x(denoised.canvas);
        if (signal.aborted) {
          throw new DOMException('Aborted', 'AbortError');
        }

        if (neural) {
          const post = runInstantGPUEnhance(neural.canvas, {
            scale: effectiveScale === 4 ? 2 : 1,
            denoise: 0,
            unblur: fullParams.unblur * 0.92,
            clarity: fullParams.clarity,
            strength: 1,
            tone,
            preserveBrightness: modeDef.preserveBrightness,
            colorReference: sourceCanvas,
          });
          finalCanvas = post.canvas;
          engineTag = 'Neural CNN';
        } else {
          finalCanvas = runInstantGPUEnhance(sourceCanvas, fullParams).canvas;
        }
      } else {
        finalCanvas = runInstantGPUEnhance(sourceCanvas, fullParams).canvas;
      }

      const elapsed = Math.max(1, Math.round(performance.now() - t0));
      return {
        canvas: finalCanvas,
        meta: `${finalCanvas.width}×${finalCanvas.height} HD · ${engineTag} · ${elapsed}ms`,
      };
    },
    [willUseCloud, enginePref, provider, cloudModel, fidelity, upscale, localMode]
  );

  // 1-Click Enhance (handles BOTH Single Photo & Batch Photos!)
  const handleOneClickEnhance = useCallback(
    async (reprocessAll = false) => {
      if (jobs.length === 0 || isEnhancing) return;

      if (willUseCloud && !hasCloudKey) {
        setSettingsOpen(true);
        setErrorMsg(
          'Add a Replicate or fal.ai key in Settings to use Cloud Pro AI, or switch Engine to Auto.'
        );
        return;
      }

      const targets = reprocessAll
        ? jobs
        : jobs.filter((j) => j.status !== 'done' || !j.enhancedCanvas);

      if (targets.length === 0) return;

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsEnhancing(true);
      setErrorMsg(null);
      setDownloadedTag(null);

      try {
        for (let i = 0; i < targets.length; i++) {
          if (controller.signal.aborted) break;
          const job = targets[i];

          // Focus active stage on the photo currently being enhanced
          setActiveId(job.id);
          setEnhanceStatus(
            targets.length > 1
              ? `Enhancing photo ${i + 1} of ${targets.length}…`
              : willUseCloud
                ? 'Restoring faces & HD clarity…'
                : 'Enhancing with Neural WebGL2…'
          );

          setJobs((prev) =>
            prev.map((j) =>
              j.id === job.id ? { ...j, status: 'enhancing', error: null } : j
            )
          );

          // Let UI paint scan state smoothly before heavy GPU frame
          await new Promise((r) => setTimeout(r, 30));

          try {
            const tStart = performance.now();
            const prefix =
              targets.length > 1 ? `Photo ${i + 1}/${targets.length} · ` : '';
            const result = await enhanceSingleCanvas(
              job.sourceCanvas,
              controller.signal,
              (msg) => setEnhanceStatus(`${prefix}${msg}`)
            );

            // Brief smooth scan beat on single local photos so reveal feels crisp
            const dt = performance.now() - tStart;
            if (targets.length === 1 && !willUseCloud && dt < 300) {
              await new Promise((r) => setTimeout(r, 300 - dt));
            }

            if (controller.signal.aborted) break;

            setJobs((prev) =>
              prev.map((j) =>
                j.id === job.id
                  ? {
                      ...j,
                      enhancedCanvas: result.canvas,
                      status: 'done',
                      meta: result.meta,
                      error: null,
                    }
                  : j
              )
            );
          } catch (err) {
            if (err instanceof DOMException && err.name === 'AbortError') break;
            const msg = err instanceof Error ? err.message : 'Enhancement failed.';
            setJobs((prev) =>
              prev.map((j) =>
                j.id === job.id ? { ...j, status: 'error', error: msg } : j
              )
            );
            setErrorMsg(msg);
          }
        }
      } finally {
        setIsEnhancing(false);
        setEnhanceStatus(null);
        abortRef.current = null;
      }
    },
    [jobs, isEnhancing, willUseCloud, hasCloudKey, enhanceSingleCanvas]
  );

  // 1-Click Direct Download (Current Photo)
  const handleDownloadCurrent = useCallback(async () => {
    if (!activeJob?.enhancedCanvas) return;
    const blob = await canvasToBlob(activeJob.enhancedCanvas, exportFormat);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const base = activeJob.name.replace(/\.[^/.]+$/, '') || 'photo';
    a.href = url;
    a.download = `${base}-enhanced.${getExtensionForFormat(exportFormat)}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloadedTag('single');
    setTimeout(() => setDownloadedTag(null), 2000);
  }, [activeJob, exportFormat]);

  // 1-Click Batch ZIP Download (All Enhanced Photos!)
  const handleDownloadBatchZip = useCallback(async () => {
    const completed = jobs.filter((j) => j.status === 'done' && j.enhancedCanvas);
    if (completed.length === 0 || isZipping) return;

    setIsZipping(true);
    try {
      const zip = new JSZip();
      const ext = getExtensionForFormat(exportFormat);
      const usedNames = new Set<string>();

      for (const job of completed) {
        if (!job.enhancedCanvas) continue;
        const blob = await canvasToBlob(job.enhancedCanvas, exportFormat);
        const rawBase = job.name.replace(/\.[^/.]+$/, '') || 'photo';
        let fileEntry = `${rawBase}-enhanced.${ext}`;
        let counter = 2;
        while (usedNames.has(fileEntry)) {
          fileEntry = `${rawBase}-enhanced-${counter++}.${ext}`;
        }
        usedNames.add(fileEntry);
        zip.file(fileEntry, blob);
      }

      const zipBlob = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ImageUP-batch-${completed.length}-HD.zip`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
      setDownloadedTag('zip');
      setTimeout(() => setDownloadedTag(null), 2200);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to build batch ZIP.');
    } finally {
      setIsZipping(false);
    }
  }, [jobs, exportFormat, isZipping]);

  return (
    <div
      className="minimal-app"
      onDragOver={(e) => {
        e.preventDefault();
        if (jobs.length > 0) setIsDraggingGlobal(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget === e.target) setIsDraggingGlobal(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setIsDraggingGlobal(false);
        const files = Array.from(e.dataTransfer.files).filter((f) =>
          f.type.startsWith('image/')
        );
        if (files.length > 0) {
          const shouldAppend = jobs.length > 0 && (isBatchSession || files.length > 1);
          handleFilesSelected(
            files,
            files.length > 1 || shouldAppend ? 'batch' : 'single',
            shouldAppend
          );
        }
      }}
    >
      {/* Hidden File Pickers */}
      <input
        ref={replaceInputRef}
        type="file"
        multiple={isBatchSession}
        accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []).filter((f) =>
            f.type.startsWith('image/')
          );
          if (files.length > 0) {
            handleFilesSelected(
              files,
              files.length > 1 ? 'batch' : uploadMode,
              false
            );
          }
          e.target.value = '';
        }}
      />
      <input
        ref={addMoreInputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []).filter((f) =>
            f.type.startsWith('image/')
          );
          if (files.length > 0) {
            handleFilesSelected(files, 'batch', true);
          }
          e.target.value = '';
        }}
      />

      {/* Quiet Darkroom Top Bar */}
      <header className="minimal-topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand-home-btn"
            onClick={() => {
              abortRef.current?.abort();
              setJobs([]);
              setActiveId(null);
              setIsEnhancing(false);
              setErrorMsg(null);
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              <Aperture size={17} strokeWidth={2.1} />
            </span>
            <span className="brand-name">ImageUP</span>
          </button>

          <div className="topbar-right">
            <button
              type="button"
              className={`engine-chip ${willUseCloud && hasCloudKey ? 'cloud' : ''}`}
              onClick={() => setSettingsOpen(true)}
              title="Configure enhancement engine or Cloud Pro AI key"
            >
              {willUseCloud && hasCloudKey ? (
                <Cloud size={13} aria-hidden="true" />
              ) : (
                <Cpu size={13} aria-hidden="true" />
              )}
              <span>
                {willUseCloud && hasCloudKey
                  ? 'Cloud Pro AI'
                  : enginePref === 'local'
                    ? 'Fast WebGL2'
                    : 'GFPGAN + ESRGAN'}
              </span>
            </button>

            {jobs.length > 0 && (
              <>
                {!isBatchSession && (
                  <button
                    type="button"
                    className="topbar-pill-btn"
                    onClick={() => addMoreInputRef.current?.click()}
                    disabled={isEnhancing}
                    title="Add more photos to turn into a batch"
                  >
                    <Plus size={14} aria-hidden="true" />
                    <span>Add Batch</span>
                  </button>
                )}
                <button
                  type="button"
                  className="topbar-pill-btn"
                  onClick={() => replaceInputRef.current?.click()}
                  disabled={isEnhancing}
                >
                  <ImagePlus size={14} aria-hidden="true" />
                  <span>{isBatchSession ? 'New Batch' : 'New Photo'}</span>
                </button>
              </>
            )}

            <button
              type="button"
              className="topbar-gear-btn"
              onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-pressed={theme === 'light'}
            >
              {theme === 'dark' ? (
                <Sun size={16} aria-hidden="true" />
              ) : (
                <Moon size={16} aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              className="topbar-gear-btn"
              onClick={() => setSettingsOpen(true)}
              title="Enhancement Settings & Cloud Pro AI"
              aria-label="Settings"
            >
              <Settings size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Centered Experience */}
      {!activeJob ? (
        <DropZone
          uploadMode={uploadMode}
          onUploadModeChange={setUploadMode}
          onFilesSelected={(files, mode) => handleFilesSelected(files, mode, false)}
          onSampleSelected={handleSampleSelected}
          onSampleBatchSelected={handleSampleBatchSelected}
        />
      ) : (
        <main className="minimal-workspace">
          <MinimalStage
            originalCanvas={activeJob.sourceCanvas}
            enhancedCanvas={activeJob.enhancedCanvas}
            isEnhancing={isEnhancing && activeJob.status === 'enhancing'}
            enhanceStatus={enhanceStatus}
          />

          {/* Quiet Bottom Action Dock */}
          <div className="minimal-dock">
            {errorMsg && (
              <div className="dock-error" role="alert">
                <span>{errorMsg}</span>
                <button
                  type="button"
                  className="dock-error-close"
                  onClick={() => setErrorMsg(null)}
                  aria-label="Dismiss error"
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </div>
            )}

            {/* Batch Filmstrip (only shown in Batch mode) */}
            {isBatchSession && (
              <div className="batch-rail" aria-label="Batch photo queue">
                <div className="batch-rail-scroll">
                  {jobs.map((job) => (
                    <div
                      key={job.id}
                      className={`batch-tile ${job.id === activeJob.id ? 'active' : ''}`}
                    >
                      <button
                        type="button"
                        className="batch-tile-select"
                        onClick={() => setActiveId(job.id)}
                        aria-label={`Select ${job.name}`}
                        aria-current={job.id === activeJob.id ? 'true' : undefined}
                        title={job.name}
                      >
                        <img src={job.thumbUrl} alt="" draggable={false} />

                        {job.status === 'enhancing' && (
                          <span className="tile-badge tile-badge-busy" aria-label="Enhancing">
                            <Loader2 size={11} className="spin-icon" aria-hidden="true" />
                          </span>
                        )}
                        {job.status === 'done' && (
                          <span className="tile-badge tile-badge-done" aria-label="Enhanced">
                            <Check size={10} strokeWidth={3} aria-hidden="true" />
                          </span>
                        )}
                        {job.status === 'error' && (
                          <span className="tile-badge tile-badge-err" aria-label="Error">
                            <AlertCircle size={10} aria-hidden="true" />
                          </span>
                        )}
                      </button>

                      {!isEnhancing && jobs.length > 1 && (
                        <button
                          type="button"
                          className="tile-remove-btn"
                          onClick={() => handleRemoveJob(job.id)}
                          aria-label={`Remove ${job.name}`}
                        >
                          <X size={10} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  ))}

                  <button
                    type="button"
                    className="batch-tile-add"
                    onClick={() => addMoreInputRef.current?.click()}
                    disabled={isEnhancing}
                    title="Add more photos to batch"
                  >
                    <Plus size={15} aria-hidden="true" />
                    <span>Add</span>
                  </button>
                </div>
              </div>
            )}

            {/* Quiet Status Meta Line */}
            {activeJob.meta && !isEnhancing && (
              <div className="dock-meta">
                {isBatchSession
                  ? `${doneCount}/${jobs.length} Enhanced · ${activeJob.meta}`
                  : activeJob.meta}
              </div>
            )}

            {/* 1-Click Primary Controls */}
            <div className="dock-actions">
              {isEnhancing ? (
                <button
                  type="button"
                  className="btn-dock-secondary"
                  onClick={() => abortRef.current?.abort()}
                >
                  <X size={16} aria-hidden="true" />
                  <span>Cancel ({enhanceStatus ?? 'Enhancing…'})</span>
                </button>
              ) : pendingCount > 0 ? (
                <>
                  {doneCount > 0 && isBatchSession && (
                    <button
                      type="button"
                      className="btn-dock-secondary"
                      onClick={handleDownloadBatchZip}
                      disabled={isZipping}
                    >
                      <FolderArchive size={16} aria-hidden="true" />
                      <span>Download {doneCount} ZIP</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="btn-hero-enhance"
                    onClick={() => handleOneClickEnhance(false)}
                  >
                    <Focus size={17} aria-hidden="true" />
                    <span>
                      {isBatchSession
                        ? doneCount > 0
                          ? `Enhance ${pendingCount} Remaining`
                          : `Enhance All (${jobs.length})`
                        : 'Enhance'}
                    </span>
                  </button>
                </>
              ) : isBatchSession ? (
                <>
                  <button
                    type="button"
                    className="btn-dock-secondary"
                    onClick={() => handleOneClickEnhance(true)}
                    title="Re-enhance all photos with current settings"
                  >
                    <RotateCw size={15} />
                    <span>Re-Enhance</span>
                  </button>
                  <button
                    type="button"
                    className="btn-dock-secondary"
                    onClick={handleDownloadCurrent}
                  >
                    {downloadedTag === 'single' ? (
                      <Check size={16} />
                    ) : (
                      <Download size={16} />
                    )}
                    <span>
                      {downloadedTag === 'single' ? 'Saved!' : 'Download This'}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="btn-hero-enhance"
                    onClick={handleDownloadBatchZip}
                    disabled={isZipping}
                  >
                    {downloadedTag === 'zip' ? (
                      <Check size={18} />
                    ) : (
                      <FolderArchive size={18} />
                    )}
                    <span>
                      {isZipping
                        ? 'Packing ZIP…'
                        : downloadedTag === 'zip'
                          ? 'Saved ZIP!'
                          : `Download All (${doneCount} ZIP)`}
                    </span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="btn-dock-secondary"
                    onClick={() => handleOneClickEnhance(true)}
                    title="Re-run enhancement with current settings"
                  >
                    <RotateCw size={15} />
                    <span>Enhance Again</span>
                  </button>
                  <button
                    type="button"
                    className="btn-hero-enhance"
                    onClick={handleDownloadCurrent}
                  >
                    {downloadedTag === 'single' ? (
                      <Check size={18} />
                    ) : (
                      <Download size={18} />
                    )}
                    <span>
                      {downloadedTag === 'single' ? 'Saved HD!' : 'Download HD'}
                    </span>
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
            <span>
              {isBatchSession ? 'Drop photos to add to batch' : 'Drop photo(s) to enhance'}
            </span>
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
