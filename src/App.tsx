import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import JSZip from 'jszip';
import {
  AlertCircle,
  Aperture,
  Camera,
  Check,
  Cloud,
  Cpu,
  Download,
  Focus,
  FolderArchive,
  ImagePlus,
  Loader2,
  Maximize2,
  Moon,
  Plus,
  RotateCw,
  Settings,
  SlidersHorizontal,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { DropZone, StudioFeature, UploadMode } from './components/DropZone';
import { MinimalStage } from './components/MinimalStage';
import { EnginePreference, SettingsDrawer } from './components/SettingsDrawer';
import {
  DetectedFaceBox,
  prewarmBrowserAI,
  runBrowserCitrusRestore,
} from './engine/ai/browserFaceRestore';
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
  FLAGSHIP_STYLES,
  FlagshipStyleId,
  runFlagshipCameraEnhance,
} from './engine/gpu/flagshipCamera';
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

type JobStatus = 'pending' | 'enhancing' | 'done' | 'error';

interface PhotoJob {
  id: string;
  name: string;
  sourceCanvas: HTMLCanvasElement;
  thumbUrl: string;
  // Enhance HD mode outputs
  enhancedCanvas: HTMLCanvasElement | null;
  status: JobStatus;
  meta: string | null;
  error: string | null;
  // Flagship Camera (Smart HDR 5) mode outputs
  flagshipCanvas: HTMLCanvasElement | null;
  flagshipStatus: JobStatus;
  flagshipMeta: string | null;
  flagshipError: string | null;
  detectedFaces: DetectedFaceBox[] | null;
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

async function runConcurrentPool<T, R>(
  items: T[],
  concurrency: number,
  worker: (item: T, index: number) => Promise<R>
): Promise<R[]> {
  const results = new Array<R>(items.length);
  let nextIdx = 0;
  const count = Math.min(Math.max(1, concurrency), items.length);

  await Promise.all(
    Array.from({ length: count }, async () => {
      while (true) {
        const i = nextIdx++;
        if (i >= items.length) break;
        results[i] = await worker(items[i], i);
      }
    })
  );
  return results;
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
  const [studioFeature, setStudioFeature] = useState<StudioFeature>('enhance');
  const [uploadMode, setUploadMode] = useState<UploadMode>('single');
  const [jobs, setJobs] = useState<PhotoJob[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Flagship Camera (Smart HDR 5) state
  const [flagshipStyle, setFlagshipStyle] = useState<FlagshipStyleId>('standard-pro');
  const [flagshipStrength, setFlagshipStrength] = useState<number>(0.85);
  const [flagshipFaceRelight, setFlagshipFaceRelight] = useState<boolean>(true);
  const [flagshipUpscale24MP, setFlagshipUpscale24MP] = useState<boolean>(true);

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

  const isFlagshipMode = studioFeature === 'flagship';
  const getJobOutput = useCallback(
    (j: PhotoJob) => (isFlagshipMode ? j.flagshipCanvas : j.enhancedCanvas),
    [isFlagshipMode]
  );
  const getJobStatus = useCallback(
    (j: PhotoJob) => (isFlagshipMode ? j.flagshipStatus : j.status),
    [isFlagshipMode]
  );
  const getJobMeta = useCallback(
    (j: PhotoJob) => (isFlagshipMode ? j.flagshipMeta : j.meta),
    [isFlagshipMode]
  );

  const isBatchSession = uploadMode === 'batch' || jobs.length > 1;
  const doneCount = useMemo(
    () => jobs.filter((j) => getJobStatus(j) === 'done' && getJobOutput(j)).length,
    [jobs, getJobStatus, getJobOutput]
  );
  const pendingCount = useMemo(
    () => jobs.filter((j) => getJobStatus(j) !== 'done' || !getJobOutput(j)).length,
    [jobs, getJobStatus, getJobOutput]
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

  // Silently pre-warm the off-main-thread AI worker once a photo is loaded
  // so clicking Enhance starts with near-zero cold-start latency.
  useEffect(() => {
    if (jobs.length > 0 && !willUseCloud && (enginePref === 'auto' || enginePref === 'ai')) {
      prewarmBrowserAI();
    }
  }, [jobs.length, willUseCloud, enginePref]);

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
      flagshipCanvas: null,
      flagshipStatus: 'pending',
      flagshipMeta: null,
      flagshipError: null,
      detectedFaces: null,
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
      const decoded = await runConcurrentPool(files, 4, async (f) => {
        try {
          return await loadFileToCanvas(f);
        } catch {
          return null;
        }
      });
      const loaded = decoded.filter(
        (entry): entry is { canvas: HTMLCanvasElement; name: string } => entry !== null
      );
      if (loaded.length > 0) {
        openCanvases(loaded, mode, append);
      } else {
        setErrorMsg('Could not decode the selected image file(s).');
      }
    },
    [openCanvases]
  );

  const handleSampleSelected = useCallback(
    async (sample: SamplePhoto) => {
      try {
        const canvas = await sample.loadCanvas();
        openCanvases([{ canvas, name: `${sample.id}.jpg` }], 'single', false);
      } catch {
        setErrorMsg('Could not load sample photograph.');
      }
    },
    [openCanvases]
  );

  const handleSampleBatchSelected = useCallback(
    async (samples: SamplePhoto[]) => {
      try {
        const entries = await Promise.all(
          samples.map(async (s) => ({
            canvas: await s.loadCanvas(),
            name: `${s.id}.jpg`,
          }))
        );
        openCanvases(entries, 'batch', false);
      } catch {
        setErrorMsg('Could not load sample batch.');
      }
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
        const preInput =
          fullParams.denoise > 0.005
            ? runInstantGPUEnhance(sourceCanvas, {
                scale: 1,
                denoise: fullParams.denoise,
                unblur: 0,
                clarity: 0,
                strength: 1,
                tone: { ...DEFAULT_SETTINGS },
              }).canvas
            : sourceCanvas;

        const neural = await runNeuralWebGL2x(preInput);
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

  // Flagship Camera processing for a single photo (SOTA Guided Smart HDR + Semantic Face Relight + OKLab)
  const runFlagshipOnJob = useCallback(
    async (
      job: PhotoJob,
      signal: AbortSignal,
      onProgress?: (msg: string) => void
    ): Promise<{
      canvas: HTMLCanvasElement;
      meta: string;
      detectedFaces: DetectedFaceBox[];
    }> => {
      const styleDef = FLAGSHIP_STYLES.find((s) => s.id === flagshipStyle) ?? FLAGSHIP_STYLES[0];
      const res = await runFlagshipCameraEnhance(job.sourceCanvas, {
        style: flagshipStyle,
        strength: flagshipStrength,
        faceRelight: flagshipFaceRelight,
        upscale24MP: flagshipUpscale24MP,
        cachedFaces: job.detectedFaces,
        signal,
        onStatus: onProgress,
      });
      const faceTag =
        res.facesLit > 0
          ? ` · ${res.facesLit} ${res.facesLit === 1 ? 'face' : 'faces'} relit`
          : '';
      const resTag = res.upscaled ? '24MP+ ' : '';
      return {
        canvas: res.canvas,
        detectedFaces: res.detectedFaces,
        meta: `${res.width}×${res.height} · ${resTag}Smart HDR 5 (${styleDef.name})${faceTag} · ${res.durationMs}ms`,
      };
    },
    [flagshipStyle, flagshipStrength, flagshipFaceRelight, flagshipUpscale24MP]
  );

  // Live re-grade active photo when changing Photographic Style / toggles / HDR strength
  const flagshipLiveRef = useRef<AbortController | null>(null);
  const activeFlagshipDone = Boolean(
    isFlagshipMode && activeJob && activeJob.flagshipStatus === 'done' && activeJob.flagshipCanvas
  );
  const activeJobIdRef = useRef<string | null>(null);
  activeJobIdRef.current = activeJob?.id ?? null;

  useEffect(() => {
    if (!activeFlagshipDone || !activeJob || isEnhancing) return;
    const jobSnapshot = activeJob;
    const timer = window.setTimeout(() => {
      flagshipLiveRef.current?.abort();
      const ctrl = new AbortController();
      flagshipLiveRef.current = ctrl;
      runFlagshipOnJob(jobSnapshot, ctrl.signal)
        .then((res) => {
          if (ctrl.signal.aborted) return;
          setJobs((prev) =>
            prev.map((j) =>
              j.id === jobSnapshot.id
                ? {
                    ...j,
                    flagshipCanvas: res.canvas,
                    flagshipStatus: 'done',
                    flagshipMeta: res.meta,
                    flagshipError: null,
                    detectedFaces:
                      res.detectedFaces.length > 0 || j.detectedFaces === null
                        ? res.detectedFaces
                        : j.detectedFaces,
                  }
                : j
            )
          );
        })
        .catch(() => {
          // Ignore aborted live previews
        });
    }, 60);

    return () => {
      window.clearTimeout(timer);
      flagshipLiveRef.current?.abort();
    };
    // Re-run only when Flagship controls change while active photo is already processed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flagshipStyle, flagshipStrength, flagshipFaceRelight, flagshipUpscale24MP]);

  // 1-Click Enhance OR Apply Flagship Look (handles BOTH Single Photo & Batch Photos!)
  const handleOneClickEnhance = useCallback(
    async (reprocessAll = false) => {
      if (jobs.length === 0 || isEnhancing) return;

      if (!isFlagshipMode && willUseCloud && !hasCloudKey) {
        setSettingsOpen(true);
        setErrorMsg(
          'Add a Replicate or fal.ai key in Settings to use Cloud Pro AI, or switch Engine to Auto.'
        );
        return;
      }

      const targets = reprocessAll
        ? jobs
        : jobs.filter((j) => getJobStatus(j) !== 'done' || !getJobOutput(j));

      if (targets.length === 0) return;

      flagshipLiveRef.current?.abort();
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setIsEnhancing(true);
      setErrorMsg(null);
      setDownloadedTag(null);

      try {
        if (isFlagshipMode) {
          for (let i = 0; i < targets.length; i++) {
            if (controller.signal.aborted) break;
            const job = targets[i];

            setActiveId(job.id);
            setEnhanceStatus(
              targets.length > 1
                ? `Applying Flagship Smart HDR (${i + 1}/${targets.length})…`
                : 'Running Guided Smart HDR 5…'
            );

            setJobs((prev) =>
              prev.map((j) =>
                j.id === job.id ? { ...j, flagshipStatus: 'enhancing', flagshipError: null } : j
              )
            );

            await new Promise((r) => requestAnimationFrame(() => r(undefined)));

            try {
              const prefix =
                targets.length > 1 ? `Photo ${i + 1}/${targets.length} · ` : '';
              const result = await runFlagshipOnJob(job, controller.signal, (msg) =>
                setEnhanceStatus(`${prefix}${msg}`)
              );

              if (controller.signal.aborted) break;

              setJobs((prev) =>
                prev.map((j) =>
                  j.id === job.id
                    ? {
                        ...j,
                        flagshipCanvas: result.canvas,
                        flagshipStatus: 'done',
                        flagshipMeta: result.meta,
                        flagshipError: null,
                        detectedFaces:
                          result.detectedFaces.length > 0 || j.detectedFaces === null
                            ? result.detectedFaces
                            : j.detectedFaces,
                      }
                    : j
                )
              );
            } catch (err) {
              if (err instanceof DOMException && err.name === 'AbortError') break;
              const msg = err instanceof Error ? err.message : 'Flagship processing failed.';
              setJobs((prev) =>
                prev.map((j) =>
                  j.id === job.id ? { ...j, flagshipStatus: 'error', flagshipError: msg } : j
                )
              );
              setErrorMsg(msg);
            }
          }
        } else if (willUseCloud && targets.length > 1) {
          // Cloud Pro AI: process up to 3 photos concurrently for ~3x faster batch throughput
          let completedCount = 0;
          setEnhanceStatus(`Enhancing ${targets.length} photos in parallel (Cloud Pro AI)…`);
          const targetIds = new Set(targets.map((t) => t.id));
          setJobs((prev) =>
            prev.map((j) =>
              targetIds.has(j.id) ? { ...j, status: 'enhancing', error: null } : j
            )
          );

          await runConcurrentPool(targets, 3, async (job) => {
            if (controller.signal.aborted) return;
            try {
              const result = await enhanceSingleCanvas(job.sourceCanvas, controller.signal);
              if (controller.signal.aborted) return;
              completedCount++;
              setEnhanceStatus(
                `Enhanced ${completedCount} of ${targets.length} photos (Cloud Pro AI)…`
              );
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
              if (err instanceof DOMException && err.name === 'AbortError') return;
              const msg = err instanceof Error ? err.message : 'Enhancement failed.';
              setJobs((prev) =>
                prev.map((j) =>
                  j.id === job.id ? { ...j, status: 'error', error: msg } : j
                )
              );
              setErrorMsg(msg);
            }
          });
        } else {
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
                  : 'Enhancing…'
            );

            setJobs((prev) =>
              prev.map((j) =>
                j.id === job.id ? { ...j, status: 'enhancing', error: null } : j
              )
            );

            // Yield one animation frame so the UI paints the scanning state cleanly
            await new Promise((r) => requestAnimationFrame(() => r(undefined)));

            try {
              const prefix =
                targets.length > 1 ? `Photo ${i + 1}/${targets.length} · ` : '';
              const result = await enhanceSingleCanvas(
                job.sourceCanvas,
                controller.signal,
                (msg) => setEnhanceStatus(`${prefix}${msg}`)
              );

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
        }
      } finally {
        setIsEnhancing(false);
        setEnhanceStatus(null);
        abortRef.current = null;
      }
    },
    [
      jobs,
      isEnhancing,
      isFlagshipMode,
      willUseCloud,
      hasCloudKey,
      getJobStatus,
      getJobOutput,
      runFlagshipOnJob,
      enhanceSingleCanvas,
    ]
  );

  // 1-Click Direct Download (Current Photo)
  const handleDownloadCurrent = useCallback(async () => {
    const outputCanvas = activeJob ? getJobOutput(activeJob) : null;
    if (!activeJob || !outputCanvas) return;
    const blob = await canvasToBlob(outputCanvas, exportFormat);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const base = activeJob.name.replace(/\.[^/.]+$/, '') || 'photo';
    const suffix = isFlagshipMode ? `flagship-${flagshipStyle}` : 'enhanced';
    a.href = url;
    a.download = `${base}-${suffix}.${getExtensionForFormat(exportFormat)}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloadedTag('single');
    setTimeout(() => setDownloadedTag(null), 2000);
  }, [activeJob, getJobOutput, isFlagshipMode, flagshipStyle, exportFormat]);

  // 1-Click Batch ZIP Download (All Processed Photos!)
  const handleDownloadBatchZip = useCallback(async () => {
    const completed = jobs.filter((j) => getJobStatus(j) === 'done' && getJobOutput(j));
    if (completed.length === 0 || isZipping) return;

    setIsZipping(true);
    try {
      const zip = new JSZip();
      const ext = getExtensionForFormat(exportFormat);
      const usedNames = new Set<string>();
      const suffix = isFlagshipMode ? `flagship-${flagshipStyle}` : 'enhanced';

      const blobs = await runConcurrentPool(completed, 4, async (job) => {
        const outCanvas = getJobOutput(job);
        return outCanvas ? canvasToBlob(outCanvas, exportFormat) : null;
      });

      for (let i = 0; i < completed.length; i++) {
        const blob = blobs[i];
        if (!blob) continue;
        const rawBase = completed[i].name.replace(/\.[^/.]+$/, '') || 'photo';
        let fileEntry = `${rawBase}-${suffix}.${ext}`;
        let counter = 2;
        while (usedNames.has(fileEntry)) {
          fileEntry = `${rawBase}-${suffix}-${counter++}.${ext}`;
        }
        usedNames.add(fileEntry);
        zip.file(fileEntry, blob, { compression: 'STORE' });
      }

      // Images (JPG/PNG/WebP) are already compressed — STORE skips redundant DEFLATE CPU work
      const zipBlob = await zip.generateAsync({ type: 'blob', compression: 'STORE' });
      const url = URL.createObjectURL(zipBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = isFlagshipMode
        ? `ImageUP-flagship-${completed.length}.zip`
        : `ImageUP-batch-${completed.length}-HD.zip`;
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
  }, [jobs, getJobStatus, getJobOutput, isFlagshipMode, flagshipStyle, exportFormat, isZipping]);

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

      {/* Floating Studio Top Bar */}
      <header className="minimal-topbar">
        <div className="topbar-inner">
          <button
            type="button"
            className="brand-home-btn"
            aria-label="ImageUP home"
            onClick={() => {
              flagshipLiveRef.current?.abort();
              abortRef.current?.abort();
              setJobs([]);
              setActiveId(null);
              setIsEnhancing(false);
              setErrorMsg(null);
            }}
          >
            <span className="brand-mark" aria-hidden="true">
              <Aperture size={16} strokeWidth={2.2} />
            </span>
            <span className="brand-name">ImageUP</span>
          </button>

          {/* Centered Floating Mode Switcher: Enhance HD vs Flagship Camera */}
          <nav className="feature-tabs" aria-label="Studio tools">
            <button
              type="button"
              className={`feature-tab-btn ${!isFlagshipMode ? 'active' : ''}`}
              aria-pressed={!isFlagshipMode}
              disabled={isEnhancing}
              onClick={() => {
                setStudioFeature('enhance');
                setErrorMsg(null);
                setDownloadedTag(null);
              }}
            >
              <Focus size={14} aria-hidden="true" />
              <span>Enhance HD</span>
            </button>
            <button
              type="button"
              className={`feature-tab-btn ${isFlagshipMode ? 'active flagship' : ''}`}
              aria-pressed={isFlagshipMode}
              disabled={isEnhancing}
              onClick={() => {
                setStudioFeature('flagship');
                setErrorMsg(null);
                setDownloadedTag(null);
              }}
            >
              <Camera size={14} aria-hidden="true" />
              <span>Flagship Camera</span>
            </button>
          </nav>

          <div className="topbar-right">
            {isFlagshipMode ? (
              <span
                className="engine-chip flagship-chip"
                title="Guided Smart HDR 5 + YuNet Face Metering + OKLab Color Science"
              >
                <SlidersHorizontal size={13} aria-hidden="true" />
                <span>Smart HDR 5 · OKLab</span>
              </span>
            ) : (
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
            )}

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
          studioFeature={studioFeature}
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
            enhancedCanvas={getJobOutput(activeJob)}
            isEnhancing={isEnhancing && getJobStatus(activeJob) === 'enhancing'}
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

            {/* Flagship Camera Photographic Styles & Smart HDR Controls */}
            {isFlagshipMode && (
              <div className="flagship-bar" aria-label="Flagship Camera Smart HDR controls">
                <div className="flagship-style-pills" role="group" aria-label="Photographic style">
                  {FLAGSHIP_STYLES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      className={`flagship-pill ${flagshipStyle === s.id ? 'active' : ''}`}
                      aria-pressed={flagshipStyle === s.id}
                      disabled={isEnhancing}
                      title={s.tagline}
                      onClick={() => setFlagshipStyle(s.id)}
                    >
                      {s.name}
                    </button>
                  ))}
                </div>

                <span className="flagship-sep" aria-hidden="true" />

                <div className="flagship-toggles">
                  <button
                    type="button"
                    className={`flagship-toggle-pill ${flagshipFaceRelight ? 'active' : ''}`}
                    aria-pressed={flagshipFaceRelight}
                    disabled={isEnhancing}
                    title="Use YuNet AI to detect backlit/shadowed faces and lift facial exposure naturally"
                    onClick={() => setFlagshipFaceRelight((v) => !v)}
                  >
                    <UserCheck size={12} aria-hidden="true" />
                    <span>Face Relight</span>
                  </button>

                  <button
                    type="button"
                    className={`flagship-toggle-pill ${flagshipUpscale24MP ? 'active' : ''}`}
                    aria-pressed={flagshipUpscale24MP}
                    disabled={isEnhancing}
                    title="Upgrade 12MP shots with 2× Neural CNN for 24MP+ flagship sharpness"
                    onClick={() => setFlagshipUpscale24MP((v) => !v)}
                  >
                    <Maximize2 size={12} aria-hidden="true" />
                    <span>24MP+</span>
                  </button>

                  <label className="flagship-strength-ctrl" title="Smart HDR & Photonic intensity">
                    <span>HDR</span>
                    <input
                      type="range"
                      min={0.4}
                      max={1.0}
                      step={0.05}
                      value={flagshipStrength}
                      disabled={isEnhancing}
                      onChange={(e) => setFlagshipStrength(parseFloat(e.target.value))}
                      className="flagship-slider"
                      aria-label="Smart HDR intensity"
                    />
                    <span className="flagship-strength-val">
                      {Math.round(flagshipStrength * 100)}%
                    </span>
                  </label>
                </div>
              </div>
            )}

            {/* Batch Filmstrip (only shown in Batch mode) */}
            {isBatchSession && (
              <div className="batch-rail" aria-label="Batch photo queue">
                <div className="batch-rail-scroll">
                  {jobs.map((job) => {
                    const jobState = getJobStatus(job);
                    return (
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

                          {jobState === 'enhancing' && (
                            <span className="tile-badge tile-badge-busy" aria-label="Processing">
                              <Loader2 size={11} className="spin-icon" aria-hidden="true" />
                            </span>
                          )}
                          {jobState === 'done' && (
                            <span className="tile-badge tile-badge-done" aria-label="Done">
                              <Check size={10} strokeWidth={3} aria-hidden="true" />
                            </span>
                          )}
                          {jobState === 'error' && (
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
                    );
                  })}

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
            {getJobMeta(activeJob) && !isEnhancing && (
              <div className="dock-meta">
                {isBatchSession
                  ? `${doneCount}/${jobs.length} ${isFlagshipMode ? 'Processed' : 'Enhanced'} · ${getJobMeta(activeJob)}`
                  : getJobMeta(activeJob)}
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
                  <span>Cancel ({enhanceStatus ?? 'Processing…'})</span>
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
                    {isFlagshipMode ? (
                      <Camera size={17} aria-hidden="true" />
                    ) : (
                      <Focus size={17} aria-hidden="true" />
                    )}
                    <span>
                      {isFlagshipMode
                        ? isBatchSession
                          ? doneCount > 0
                            ? `Apply Flagship to ${pendingCount} Remaining`
                            : `Apply Flagship to All (${jobs.length})`
                          : 'Apply Flagship Look'
                        : isBatchSession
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
                    title={
                      isFlagshipMode
                        ? 'Re-apply current Flagship style to all photos'
                        : 'Re-enhance all photos with current settings'
                    }
                  >
                    <RotateCw size={15} />
                    <span>{isFlagshipMode ? 'Re-Apply All' : 'Re-Enhance'}</span>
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
                    title={
                      isFlagshipMode
                        ? 'Re-run Flagship Smart HDR with current controls'
                        : 'Re-run enhancement with current settings'
                    }
                  >
                    <RotateCw size={15} />
                    <span>{isFlagshipMode ? 'Re-Apply' : 'Enhance Again'}</span>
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
                      {downloadedTag === 'single'
                        ? isFlagshipMode
                          ? 'Saved Pro!'
                          : 'Saved HD!'
                        : isFlagshipMode
                          ? 'Download Pro'
                          : 'Download HD'}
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
