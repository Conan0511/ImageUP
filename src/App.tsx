import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  ImagePlus,
  Plus,
  Redo2,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  Zap,
} from 'lucide-react';
import { AdjustmentPanel } from './components/AdjustmentPanel';
import { CompareCanvas, ViewMode } from './components/CompareCanvas';
import { DropZone } from './components/DropZone';
import { ExportModal } from './components/ExportModal';
import { Histogram } from './components/Histogram';
import { InstantEnhancePanel } from './components/InstantEnhancePanel';
import { ReminiCloudPanel } from './components/ReminiCloudPanel';
import { analyzeAutoEnhance } from './engine/autoEnhance';
import {
  CloudEnhanceOutput,
  CloudModelPreset,
  CloudProvider,
  CloudStatus,
  fetchCloudStatus,
  runCloudReminiEnhance,
} from './engine/cloud/cloudClient';
import {
  buildGPUParams,
  computeHistogramFromCanvas,
  getInstantMode,
  InstantModeDef,
  InstantModeId,
} from './engine/gpu/instantModes';
import { runInstantGPUEnhance } from './engine/gpu/webglEnhancer';
import { SamplePhoto } from './engine/sampleImages';
import {
  AutoEnhanceAnalysis,
  DEFAULT_SETTINGS,
  EnhancementSettings,
  HistogramData,
} from './engine/types';

type SidebarTab = 'remini' | 'instant' | 'adjust';

interface PhotoItem {
  id: string;
  name: string;
  canvas: HTMLCanvasElement;
  thumbUrl: string;
  analysis: AutoEnhanceAnalysis;
}

interface HistoryEntry {
  modeId: InstantModeId;
  scale: 1 | 2 | 4;
  strength: number;
  tone: EnhancementSettings;
}

function createThumbUrl(canvas: HTMLCanvasElement): string {
  const tw = 96;
  const th = Math.max(48, Math.min(84, Math.round((tw * canvas.height) / canvas.width)));
  const t = document.createElement('canvas');
  t.width = tw;
  t.height = th;
  const ctx = t.getContext('2d');
  if (ctx) {
    ctx.drawImage(canvas, 0, 0, tw, th);
    return t.toDataURL('image/jpeg', 0.78);
  }
  return '';
}

function analyzeCanvasFast(canvas: HTMLCanvasElement): AutoEnhanceAnalysis {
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
        reject(new Error('Canvas context error'));
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error(`Failed to decode ${file.name}`));
    };
    img.src = url;
  });
}

export const App: React.FC = () => {
  // Batch photo queue
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [activePhotoId, setActivePhotoId] = useState<string | null>(null);

  // Cloud Remini AI (Replicate / fal.ai — CodeFormer, GFPGAN v1.4, Real-ESRGAN)
  const [cloudStatus, setCloudStatus] = useState<CloudStatus>({
    replicateConfigured: false,
    falConfigured: false,
  });
  const [cloudProvider, setCloudProvider] = useState<CloudProvider>('replicate');
  const [cloudModel, setCloudModel] = useState<CloudModelPreset>('topaz-pro');
  const [faceFidelity, setFaceFidelity] = useState<number>(0.75);
  const [cloudUpscale, setCloudUpscale] = useState<2 | 4>(2);
  const [faceEnhance, setFaceEnhance] = useState<boolean>(true);
  const [backgroundEnhance, setBackgroundEnhance] = useState<boolean>(true);
  const [isCloudRunning, setIsCloudRunning] = useState<boolean>(false);
  const [cloudElapsedSec, setCloudElapsedSec] = useState<number>(0);
  const [cloudResult, setCloudResult] = useState<CloudEnhanceOutput | null>(null);
  const [cloudEnabled, setCloudEnabled] = useState<boolean>(true);
  const [cloudError, setCloudError] = useState<string | null>(null);
  const cloudAbortRef = useRef<AbortController | null>(null);

  // Instant WebGL2 GPU Engine (15ms local denoise + AMD FSR + RCAS + natural tone)
  const [activeModeId, setActiveModeId] = useState<InstantModeId>('citrus-hd');
  const [gpuScale, setGpuScale] = useState<1 | 2 | 4>(2);
  const [strength, setStrength] = useState<number>(1);
  const [toneSettings, setToneSettings] = useState<EnhancementSettings>({
    ...DEFAULT_SETTINGS,
  });

  // Live GPU output canvas + histogram
  const [enhancedCanvas, setEnhancedCanvas] = useState<HTMLCanvasElement | null>(null);
  const [histogram, setHistogram] = useState<HistogramData | null>(null);
  const [gpuMs, setGpuMs] = useState<number | null>(null);
  const [gpuBackend, setGpuBackend] = useState<'webgl2' | 'cpu-fast' | null>(null);

  // Studio UI
  const [activeTab, setActiveTab] = useState<SidebarTab>('remini');
  const [viewMode, setViewMode] = useState<ViewMode>('split');
  const [showExportModal, setShowExportModal] = useState(false);
  const [isDraggingGlobal, setIsDraggingGlobal] = useState(false);
  const [isBatchDownloading, setIsBatchDownloading] = useState(false);

  // Undo / Redo history
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const addMoreInputRef = useRef<HTMLInputElement | null>(null);
  const rafRef = useRef<number | null>(null);

  // Query server .env API key status on mount
  useEffect(() => {
    fetchCloudStatus().then((status) => {
      setCloudStatus(status);
      if (!status.replicateConfigured && status.falConfigured) {
        setCloudProvider('fal');
      }
    });
  }, []);

  // Elapsed timer while cloud GPU is running
  useEffect(() => {
    if (!isCloudRunning) return;
    const t0 = performance.now();
    const id = window.setInterval(() => {
      setCloudElapsedSec((performance.now() - t0) / 1000);
    }, 100);
    return () => window.clearInterval(id);
  }, [isCloudRunning]);

  const activePhoto = useMemo(
    () => photos.find((p) => p.id === activePhotoId) ?? photos[0] ?? null,
    [photos, activePhotoId]
  );

  const pushHistory = useCallback(
    (entry: HistoryEntry) => {
      setHistory((prev) => {
        const sliced = prev.slice(0, historyIdx + 1);
        const next = [...sliced, entry].slice(-40);
        setHistoryIdx(next.length - 1);
        return next;
      });
    },
    [historyIdx]
  );

  const activatePhoto = useCallback((photo: PhotoItem) => {
    cloudAbortRef.current?.abort();
    cloudAbortRef.current = null;
    setIsCloudRunning(false);
    setCloudResult(null);
    setCloudEnabled(true);
    setCloudError(null);

    const defaultMode = getInstantMode('citrus-hd');
    const initialTone = defaultMode.buildTone(photo.analysis);
    const defaultScale: 1 | 2 | 4 =
      Math.max(photo.canvas.width, photo.canvas.height) > 2200 ? 1 : 2;

    setActivePhotoId(photo.id);
    setActiveModeId('citrus-hd');
    setGpuScale(defaultScale);
    setStrength(1);
    setToneSettings(initialTone);
    setViewMode('split');
    setHistory([
      {
        modeId: 'original',
        scale: 1,
        strength: 1,
        tone: { ...DEFAULT_SETTINGS },
      },
      {
        modeId: 'citrus-hd',
        scale: defaultScale,
        strength: 1,
        tone: initialTone,
      },
    ]);
    setHistoryIdx(1);
  }, []);

  const addCanvases = useCallback(
    (entries: { canvas: HTMLCanvasElement; name: string }[], replaceExisting = false) => {
      const items: PhotoItem[] = entries.map((e, i) => ({
        id: `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        name: e.name,
        canvas: e.canvas,
        thumbUrl: createThumbUrl(e.canvas),
        analysis: analyzeCanvasFast(e.canvas),
      }));
      if (items.length === 0) return;

      setPhotos((prev) => (replaceExisting ? items : [...prev, ...items]));
      activatePhoto(items[0]);
    },
    [activatePhoto]
  );

  const handleFilesSelected = useCallback(
    async (files: File[], append = false) => {
      const loaded: { canvas: HTMLCanvasElement; name: string }[] = [];
      for (const f of files) {
        try {
          loaded.push(await loadFileToCanvas(f));
        } catch {
          // Skip invalid files
        }
      }
      if (loaded.length > 0) {
        addCanvases(loaded, !append);
      }
    },
    [addCanvases]
  );

  const handleSampleSelected = useCallback(
    (sample: SamplePhoto) => {
      const canvas = sample.generate();
      addCanvases([{ canvas, name: `${sample.id}.jpg` }], true);
    },
    [addCanvases]
  );

  const handleRemovePhoto = useCallback(
    (id: string) => {
      setPhotos((prev) => {
        const next = prev.filter((p) => p.id !== id);
        if (id === activePhotoId) {
          if (next.length > 0) activatePhoto(next[0]);
          else setActivePhotoId(null);
        }
        return next;
      });
    },
    [activePhotoId, activatePhoto]
  );

  // Paste image from clipboard (Ctrl+V)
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
        handleFilesSelected(files, photos.length > 0);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [handleFilesSelected, photos.length]);

  // Run Cloud GPU Remini Restoration (CodeFormer / GFPGAN / Real-ESRGAN)
  const handleRunCloudRestore = useCallback(
    async (apiKeyOverride?: string) => {
      if (!activePhoto || isCloudRunning) return;
      cloudAbortRef.current?.abort();
      const controller = new AbortController();
      cloudAbortRef.current = controller;

      setIsCloudRunning(true);
      setCloudElapsedSec(0);
      setCloudError(null);

      try {
        const result = await runCloudReminiEnhance({
          sourceCanvas: activePhoto.canvas,
          provider: cloudProvider,
          model: cloudModel,
          fidelity: faceFidelity,
          upscale: cloudUpscale,
          faceEnhance,
          backgroundEnhance,
          apiKeyOverride,
          signal: controller.signal,
        });

        setCloudResult(result);
        setCloudEnabled(true);
        // Keep tone clean & neutral when Cloud Remini completes so authentic face output shines
        setActiveModeId('original');
        setToneSettings({ ...DEFAULT_SETTINGS });
        setViewMode('split');
      } catch (err) {
        if (!(err instanceof DOMException && err.name === 'AbortError')) {
          setCloudError(
            err instanceof Error ? err.message : 'Cloud restoration failed.'
          );
        }
      } finally {
        setIsCloudRunning(false);
        cloudAbortRef.current = null;
      }
    },
    [
      activePhoto,
      isCloudRunning,
      cloudProvider,
      cloudModel,
      faceFidelity,
      cloudUpscale,
      faceEnhance,
      backgroundEnhance,
    ]
  );

  // Real-time WebGL2 GPU pass (~15ms): runs standalone OR layers live tone/color on top of Cloud Remini output!
  useEffect(() => {
    if (!activePhoto) {
      setEnhancedCanvas(null);
      setHistogram(null);
      return;
    }

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    rafRef.current = requestAnimationFrame(() => {
      const usingCloud = cloudEnabled && Boolean(cloudResult);
      const baseCanvas = usingCloud && cloudResult ? cloudResult.canvas : activePhoto.canvas;
      const effectiveScale: 1 | 2 | 4 = usingCloud ? 1 : gpuScale;
      const modeDef = getInstantMode(activeModeId);

      // Avoid double-sharpening/denoising when Cloud Remini already restored pixels cleanly
      const gpuParams = buildGPUParams(
        usingCloud ? getInstantMode('original') : modeDef,
        effectiveScale,
        strength,
        toneSettings,
        toneSettings.sharpen,
        toneSettings.denoise,
        toneSettings.clarity
      );

      const res = runInstantGPUEnhance(baseCanvas, gpuParams);
      setEnhancedCanvas(res.canvas);
      setGpuMs(res.durationMs);
      setGpuBackend(res.backend);
      setHistogram(computeHistogramFromCanvas(res.canvas));
      rafRef.current = null;
    });

    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, [
    activePhoto,
    activeModeId,
    gpuScale,
    strength,
    toneSettings,
    cloudEnabled,
    cloudResult,
  ]);

  const handleSelectMode = useCallback(
    (mode: InstantModeDef) => {
      if (!activePhoto) return;
      const nextTone = mode.buildTone(activePhoto.analysis);
      const nextScale: 1 | 2 | 4 =
        mode.id === 'original'
          ? 1
          : gpuScale === 1 && activeModeId === 'original'
            ? mode.defaultScale
            : gpuScale;

      setActiveModeId(mode.id);
      setGpuScale(nextScale);
      setStrength(1);
      setToneSettings(nextTone);
      pushHistory({
        modeId: mode.id,
        scale: nextScale,
        strength: 1,
        tone: nextTone,
      });
    },
    [activePhoto, activeModeId, gpuScale, pushHistory]
  );

  const handleSelectScale = useCallback(
    (nextScale: 1 | 2 | 4) => {
      setGpuScale(nextScale);
      pushHistory({
        modeId: activeModeId,
        scale: nextScale,
        strength,
        tone: toneSettings,
      });
    },
    [activeModeId, strength, toneSettings, pushHistory]
  );

  const handleManualToneChange = useCallback(
    (next: EnhancementSettings, commit = false) => {
      setToneSettings(next);
      if (commit) {
        pushHistory({
          modeId: activeModeId,
          scale: gpuScale,
          strength,
          tone: next,
        });
      }
    },
    [activeModeId, gpuScale, strength, pushHistory]
  );

  const handleReset = useCallback(() => {
    setCloudResult(null);
    setCloudEnabled(false);
    const orig = getInstantMode('original');
    handleSelectMode(orig);
  }, [handleSelectMode]);

  const canUndo = historyIdx > 0;
  const canRedo = historyIdx < history.length - 1;

  const handleUndo = useCallback(() => {
    if (!canUndo) return;
    const idx = historyIdx - 1;
    const entry = history[idx];
    setHistoryIdx(idx);
    setActiveModeId(entry.modeId);
    setGpuScale(entry.scale);
    setStrength(entry.strength);
    setToneSettings(entry.tone);
  }, [canUndo, history, historyIdx]);

  const handleRedo = useCallback(() => {
    if (!canRedo) return;
    const idx = historyIdx + 1;
    const entry = history[idx];
    setHistoryIdx(idx);
    setActiveModeId(entry.modeId);
    setGpuScale(entry.scale);
    setStrength(entry.strength);
    setToneSettings(entry.tone);
  }, [canRedo, history, historyIdx]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) handleRedo();
        else handleUndo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        handleRedo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleUndo, handleRedo]);

  const handleBatchDownloadAll = useCallback(async () => {
    if (photos.length === 0 || isBatchDownloading) return;
    setIsBatchDownloading(true);
    try {
      const modeDef = getInstantMode(activeModeId);
      for (const item of photos) {
        const itemTone = modeDef.buildTone(item.analysis);
        const params = buildGPUParams(modeDef, gpuScale, strength, itemTone);
        const res = runInstantGPUEnhance(item.canvas, params);
        const blob = await new Promise<Blob | null>((resolve) =>
          res.canvas.toBlob(resolve, 'image/jpeg', 0.94)
        );
        if (blob) {
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          const base = item.name.replace(/\.[^/.]+$/, '') || 'photo';
          a.href = url;
          a.download = `${base}-hd.jpg`;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        }
        await new Promise((r) => setTimeout(r, 120));
      }
    } finally {
      setIsBatchDownloading(false);
    }
  }, [photos, isBatchDownloading, activeModeId, gpuScale, strength]);

  const activeMode = getInstantMode(activeModeId);
  const usingCloud = cloudEnabled && Boolean(cloudResult);
  const activeBadgeLabel =
    usingCloud && cloudResult
      ? cloudResult.modelName
      : activeModeId !== 'original'
        ? `GPU FSR ${gpuScale}×`
        : null;

  const exportSummary =
    usingCloud && cloudResult
      ? `${cloudResult.modelName} (${cloudResult.provider.toUpperCase()})`
      : `${activeMode.name} · ${gpuScale}× HD (${gpuBackend === 'webgl2' ? 'WebGL2 GPU' : 'Fast'})`;

  return (
    <div
      className="app-shell"
      onDragOver={(e) => {
        e.preventDefault();
        if (activePhoto) setIsDraggingGlobal(true);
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
          handleFilesSelected(files, Boolean(activePhoto));
        }
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
        className="sr-only"
        onChange={(e) => {
          const files = Array.from(e.target.files ?? []).filter((f) =>
            f.type.startsWith('image/')
          );
          if (files.length > 0) handleFilesSelected(files, false);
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
          if (files.length > 0) handleFilesSelected(files, true);
          e.target.value = '';
        }}
      />

      {/* Top Studio Header */}
      <header className="studio-header">
        <div className="brand-cluster">
          <div className="brand-mark remini-mark">
            <Sparkles size={16} />
          </div>
          <span className="brand-name">ImageUP</span>
          <span className="brand-divider" />
          <span className="brand-subtitle">
            {activePhoto ? activePhoto.name : 'AI Face & Photo Enhancer'}
          </span>
        </div>

        {activePhoto && (
          <div className="header-actions">
            <button
              type="button"
              className={`btn-remini-outline ${usingCloud ? 'active' : ''}`}
              onClick={() => setActiveTab('remini')}
              title="Remini-style Cloud Face & Photo Restoration"
            >
              <Sparkles size={14} />
              <span>{isCloudRunning ? 'Restoring…' : usingCloud ? 'Face Restored' : 'Remini AI'}</span>
            </button>

            <div className="action-group">
              <button
                type="button"
                className="icon-btn"
                onClick={handleUndo}
                disabled={!canUndo}
                title="Undo (Ctrl+Z)"
                aria-label="Undo"
              >
                <Undo2 size={15} />
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={handleRedo}
                disabled={!canRedo}
                title="Redo (Ctrl+Shift+Z)"
                aria-label="Redo"
              >
                <Redo2 size={15} />
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={handleReset}
                disabled={activeModeId === 'original' && !usingCloud}
                title="Reset to original"
                aria-label="Reset"
              >
                <RotateCcw size={15} />
              </button>
            </div>

            <button
              type="button"
              className="btn-secondary"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus size={14} />
              <span>Open</span>
            </button>

            <button
              type="button"
              className="btn-remini"
              onClick={() => setShowExportModal(true)}
            >
              <Download size={14} />
              <span>Save HD</span>
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      {!activePhoto ? (
        <DropZone
          onFilesSelected={(files) => handleFilesSelected(files, false)}
          onSampleSelected={handleSampleSelected}
        />
      ) : (
        <main className="studio-workspace">
          <div className="stage-column">
            <CompareCanvas
              originalCanvas={activePhoto.canvas}
              enhancedCanvas={enhancedCanvas}
              outputWidth={enhancedCanvas?.width ?? activePhoto.canvas.width}
              outputHeight={enhancedCanvas?.height ?? activePhoto.canvas.height}
              activePresetName={usingCloud ? 'Cloud Face AI' : activeMode.name}
              aiBadge={activeBadgeLabel}
              busyMessage={
                isCloudRunning
                  ? `Restoring faces & HD detail on ${cloudProvider === 'replicate' ? 'Replicate' : 'fal.ai'} GPU (${cloudElapsedSec.toFixed(1)}s)…`
                  : null
              }
              renderMs={usingCloud && cloudResult ? cloudResult.durationMs : gpuMs}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
            />

            {/* Batch Queue Filmstrip */}
            {photos.length > 0 && (
              <div className="batch-strip">
                <div className="batch-items">
                  {photos.map((p) => (
                    <div
                      key={p.id}
                      className={`batch-thumb-card ${p.id === activePhoto.id ? 'active' : ''}`}
                      onClick={() => activatePhoto(p)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') activatePhoto(p);
                      }}
                      title={p.name}
                    >
                      <img src={p.thumbUrl} alt={p.name} draggable={false} />
                      {photos.length > 1 && (
                        <button
                          type="button"
                          className="batch-remove-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemovePhoto(p.id);
                          }}
                          aria-label={`Remove ${p.name}`}
                        >
                          <Trash2 size={10} />
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    className="batch-add-btn"
                    onClick={() => addMoreInputRef.current?.click()}
                    title="Add more photos to batch"
                  >
                    <Plus size={16} />
                    <span>Add</span>
                  </button>
                </div>

                {photos.length > 1 && (
                  <button
                    type="button"
                    className="btn-remini batch-download-btn"
                    onClick={handleBatchDownloadAll}
                    disabled={isBatchDownloading}
                  >
                    <Download size={13} />
                    <span>
                      {isBatchDownloading
                        ? 'Saving Batch…'
                        : `Save All (${photos.length})`}
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>

          <aside className="studio-sidebar">
            <Histogram data={histogram} />

            {/* 3-Tab Switcher: Remini AI (Cloud GPU) | 1-Tap GPU (Free 15ms) | Adjust */}
            <div className="sidebar-tabs sidebar-tabs-3" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'remini'}
                className={`sidebar-tab ${activeTab === 'remini' ? 'active' : ''}`}
                onClick={() => setActiveTab('remini')}
              >
                <Sparkles size={14} />
                <span>Remini AI</span>
                {usingCloud && <span className="tab-live-dot remini-dot" />}
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'instant'}
                className={`sidebar-tab ${activeTab === 'instant' ? 'active' : ''}`}
                onClick={() => setActiveTab('instant')}
              >
                <Zap size={14} />
                <span>1-Tap GPU</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'adjust'}
                className={`sidebar-tab ${activeTab === 'adjust' ? 'active' : ''}`}
                onClick={() => setActiveTab('adjust')}
              >
                <SlidersHorizontal size={14} />
                <span>Adjust</span>
              </button>
            </div>

            <div className="sidebar-scroll">
              {activeTab === 'remini' && (
                <ReminiCloudPanel
                  sourceWidth={activePhoto.canvas.width}
                  sourceHeight={activePhoto.canvas.height}
                  cloudStatus={cloudStatus}
                  provider={cloudProvider}
                  model={cloudModel}
                  fidelity={faceFidelity}
                  upscale={cloudUpscale}
                  faceEnhance={faceEnhance}
                  backgroundEnhance={backgroundEnhance}
                  isRunning={isCloudRunning}
                  elapsedSec={cloudElapsedSec}
                  cloudResult={cloudResult}
                  cloudEnabled={cloudEnabled}
                  error={cloudError}
                  onProviderChange={setCloudProvider}
                  onModelChange={setCloudModel}
                  onFidelityChange={setFaceFidelity}
                  onUpscaleChange={setCloudUpscale}
                  onFaceEnhanceChange={setFaceEnhance}
                  onBackgroundEnhanceChange={setBackgroundEnhance}
                  onRunRestore={handleRunCloudRestore}
                  onCancel={() => cloudAbortRef.current?.abort()}
                  onToggleEnabled={setCloudEnabled}
                  onClearResult={() => {
                    cloudAbortRef.current?.abort();
                    setCloudResult(null);
                    setCloudEnabled(false);
                  }}
                />
              )}

              {activeTab === 'instant' && (
                <InstantEnhancePanel
                  sourceWidth={activePhoto.canvas.width}
                  sourceHeight={activePhoto.canvas.height}
                  activeModeId={activeModeId}
                  scale={gpuScale}
                  strength={strength}
                  gpuMs={gpuMs}
                  gpuBackend={gpuBackend}
                  autoAnalysis={activePhoto.analysis}
                  onSelectMode={handleSelectMode}
                  onSelectScale={handleSelectScale}
                  onStrengthChange={setStrength}
                />
              )}

              {activeTab === 'adjust' && (
                <AdjustmentPanel
                  settings={toneSettings}
                  onChange={handleManualToneChange}
                />
              )}
            </div>
          </aside>
        </main>
      )}

      {isDraggingGlobal && (
        <div className="global-drop-overlay">
          <div className="global-drop-card">
            <ImagePlus size={36} />
            <span>Drop photos to restore &amp; enhance</span>
          </div>
        </div>
      )}

      {showExportModal && enhancedCanvas && activePhoto && (
        <ExportModal
          enhancedCanvas={enhancedCanvas}
          fileName={activePhoto.name}
          summaryLabel={exportSummary}
          onClose={() => setShowExportModal(false)}
        />
      )}
    </div>
  );
};
