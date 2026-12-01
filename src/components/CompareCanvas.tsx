import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Columns2,
  Eye,
  Loader2,
  Maximize2,
  MoveHorizontal,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

export type ViewMode = 'split' | 'enhanced' | 'original';

interface CompareCanvasProps {
  originalCanvas: HTMLCanvasElement | null;
  enhancedCanvas: HTMLCanvasElement | null;
  outputWidth: number;
  outputHeight: number;
  activePresetName: string;
  aiBadge: string | null;
  busyMessage: string | null;
  renderMs: number | null;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export const CompareCanvas: React.FC<CompareCanvasProps> = ({
  originalCanvas,
  enhancedCanvas,
  outputWidth,
  outputHeight,
  activePresetName,
  aiBadge,
  busyMessage,
  renderMs,
  viewMode,
  onViewModeChange,
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const origDisplayRef = useRef<HTMLCanvasElement | null>(null);
  const enhDisplayRef = useRef<HTMLCanvasElement | null>(null);

  const [splitPct, setSplitPct] = useState(50);
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [holdingOriginal, setHoldingOriginal] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [containerBox, setContainerBox] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const update = () => {
      const style = getComputedStyle(el);
      const padX = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
      const padY = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom);
      setContainerBox({
        width: Math.max(100, el.clientWidth - padX),
        height: Math.max(100, el.clientHeight - padY),
      });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Paint original preview canvas
  useEffect(() => {
    const dest = origDisplayRef.current;
    if (!dest || !originalCanvas) return;
    dest.width = originalCanvas.width;
    dest.height = originalCanvas.height;
    const ctx = dest.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, dest.width, dest.height);
      ctx.drawImage(originalCanvas, 0, 0);
    }
  }, [originalCanvas]);

  // Paint enhanced GPU canvas directly (zero CPU getImageData/putImageData overhead)
  useEffect(() => {
    const dest = enhDisplayRef.current;
    if (!dest || !enhancedCanvas) return;
    if (
      dest.width !== enhancedCanvas.width ||
      dest.height !== enhancedCanvas.height
    ) {
      dest.width = enhancedCanvas.width;
      dest.height = enhancedCanvas.height;
    }
    const ctx = dest.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, dest.width, dest.height);
      ctx.drawImage(enhancedCanvas, 0, 0);
    }
  }, [enhancedCanvas]);

  const updateSplitFromClientX = useCallback((clientX: number) => {
    const frame = frameRef.current;
    if (!frame) return;
    const rect = frame.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(0, Math.min(100, pct)));
  }, []);

  useEffect(() => {
    if (!isDraggingSplit) return;

    const handleMove = (e: PointerEvent) => {
      updateSplitFromClientX(e.clientX);
    };
    const handleUp = () => setIsDraggingSplit(false);

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [isDraggingSplit, updateSplitFromClientX]);

  // Spacebar or backslash hold-to-compare original
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '\\' &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement)
      ) {
        setHoldingOriginal(true);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === '\\') setHoldingOriginal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const effectiveMode: ViewMode = holdingOriginal ? 'original' : viewMode;

  const aspectRatio =
    originalCanvas && originalCanvas.height > 0
      ? originalCanvas.width / originalCanvas.height
      : 1.5;

  // Compute exact fitted frame dimensions so frame edges hug the photo with zero letterboxing
  let frameWidth = containerBox.width;
  let frameHeight = containerBox.height;
  if (containerBox.width > 0 && containerBox.height > 0) {
    if (containerBox.width / containerBox.height > aspectRatio) {
      frameHeight = containerBox.height;
      frameWidth = Math.round(frameHeight * aspectRatio);
    } else {
      frameWidth = containerBox.width;
      frameHeight = Math.round(frameWidth / aspectRatio);
    }
  }

  return (
    <div className="canvas-stage" ref={stageRef}>
      {/* Top floating viewport HUD */}
      <div className="canvas-hud-top">
        <div className="hud-pill">
          {aiBadge && (
            <>
              <span className="hud-ai-badge">
                <Sparkles size={11} />
                <span>{aiBadge}</span>
              </span>
              <span className="hud-sep" />
            </>
          )}
          <span className="hud-badge">{activePresetName}</span>
          <span className="hud-sep" />
          <span className="hud-mono">
            {outputWidth} × {outputHeight}
          </span>
          {renderMs !== null && (
            <>
              <span className="hud-sep" />
              <span className="hud-mono muted">{renderMs}ms</span>
            </>
          )}
        </div>
      </div>

      {/* Main Centered Photo Frame */}
      <div className="canvas-scroll-area" ref={scrollAreaRef}>
        <div
          ref={frameRef}
          className={`photo-frame ${effectiveMode === 'split' ? 'is-split' : ''}`}
          style={{
            width: frameWidth > 0 ? `${frameWidth}px` : undefined,
            height: frameHeight > 0 ? `${frameHeight}px` : undefined,
            transform: `scale(${zoom})`,
          }}
          onPointerDown={(e) => {
            if (effectiveMode === 'split') {
              setIsDraggingSplit(true);
              updateSplitFromClientX(e.clientX);
            }
          }}
        >
          {/* Base layer: Original */}
          <canvas ref={origDisplayRef} className="photo-layer" />

          {/* Overlay layer: Enhanced */}
          <canvas
            ref={enhDisplayRef}
            className="photo-layer photo-layer-enhanced"
            style={{
              opacity: effectiveMode === 'original' ? 0 : 1,
              clipPath:
                effectiveMode === 'split'
                  ? `inset(0 0 0 ${splitPct}%)`
                  : 'inset(0 0 0 0)',
            }}
          />

          {/* Split-screen divider handle */}
          {effectiveMode === 'split' && (
            <>
              <div
                className="split-line"
                style={{ left: `${splitPct}%` }}
                aria-hidden="true"
              >
                <div className="split-handle">
                  <MoveHorizontal size={15} />
                </div>
              </div>
              <span className="corner-tag tag-left">BEFORE</span>
              <span className="corner-tag tag-right">AFTER</span>
            </>
          )}

          {effectiveMode === 'original' && (
            <span className="corner-tag tag-left">ORIGINAL</span>
          )}

          {/* Subtle cloud restoration overlay while running */}
          {busyMessage && (
            <div className="canvas-ai-overlay">
              <div className="canvas-ai-toast remini-toast">
                <Loader2 size={16} className="spin-icon remini-spin" />
                <div className="canvas-ai-toast-text">
                  <span>{busyMessage}</span>
                  <div className="canvas-ai-mini-bar">
                    <div className="remini-indeterminate-bar" />
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Bottom floating controls */}
      <div className="canvas-hud-bottom">
        <div className="hud-toolbar">
          <button
            type="button"
            className={`hud-btn ${viewMode === 'split' ? 'active' : ''}`}
            onClick={() =>
              onViewModeChange(viewMode === 'split' ? 'enhanced' : 'split')
            }
            title="Toggle Before / After split slider"
          >
            <Columns2 size={15} />
            <span>Compare</span>
          </button>

          <button
            type="button"
            className={`hud-btn ${holdingOriginal ? 'active' : ''}`}
            onPointerDown={() => setHoldingOriginal(true)}
            onPointerUp={() => setHoldingOriginal(false)}
            onPointerLeave={() => setHoldingOriginal(false)}
            title="Press and hold (or hold \) to view original"
          >
            <Eye size={15} />
            <span>Hold Original</span>
          </button>

          <span className="hud-sep" />

          <button
            type="button"
            className="hud-icon-btn"
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
            title="Zoom out"
          >
            <ZoomOut size={15} />
          </button>
          <span className="hud-zoom-label">{Math.round(zoom * 100)}%</span>
          <button
            type="button"
            className="hud-icon-btn"
            onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
            title="Zoom in"
          >
            <ZoomIn size={15} />
          </button>
          <button
            type="button"
            className="hud-icon-btn"
            onClick={() => setZoom(1)}
            title="Fit to screen"
          >
            <Maximize2 size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};
