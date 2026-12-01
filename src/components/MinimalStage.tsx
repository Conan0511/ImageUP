import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, MoveHorizontal, ZoomIn, ZoomOut } from 'lucide-react';

interface MinimalStageProps {
  originalCanvas: HTMLCanvasElement;
  enhancedCanvas: HTMLCanvasElement | null;
  isEnhancing: boolean;
  enhanceStatus: string | null;
}

/**
 * Full-bleed darkroom photo stage with keyboard-accessible Before / After comparison,
 * 2x detail inspection zoom, and hold-to-view original.
 */
export const MinimalStage: React.FC<MinimalStageProps> = ({
  originalCanvas,
  enhancedCanvas,
  isEnhancing,
  enhanceStatus,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);
  const origRef = useRef<HTMLCanvasElement | null>(null);
  const enhRef = useRef<HTMLCanvasElement | null>(null);

  const [box, setBox] = useState({ width: 0, height: 0 });
  const [splitPct, setSplitPct] = useState(50);
  const [dragging, setDragging] = useState(false);
  const [holdingOriginal, setHoldingOriginal] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const s = getComputedStyle(el);
      const px = parseFloat(s.paddingLeft) + parseFloat(s.paddingRight);
      const py = parseFloat(s.paddingTop) + parseFloat(s.paddingBottom);
      setBox({
        width: Math.max(120, el.clientWidth - px),
        height: Math.max(120, el.clientHeight - py),
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const c = origRef.current;
    if (!c) return;
    c.width = originalCanvas.width;
    c.height = originalCanvas.height;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(originalCanvas, 0, 0);
    }
    setZoomed(false);
  }, [originalCanvas]);

  useEffect(() => {
    const c = enhRef.current;
    if (!c || !enhancedCanvas) return;
    c.width = enhancedCanvas.width;
    c.height = enhancedCanvas.height;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(enhancedCanvas, 0, 0);
    }
  }, [enhancedCanvas]);

  useEffect(() => {
    if (enhancedCanvas) setSplitPct(50);
  }, [enhancedCanvas]);

  const updateSplit = useCallback((clientX: number) => {
    const f = frameRef.current;
    if (!f) return;
    const rect = f.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(0, Math.min(100, pct)));
  }, []);

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: PointerEvent) => updateSplit(e.clientX);
    const onUp = () => setDragging(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [dragging, updateSplit]);

  useEffect(() => {
    const onDown = (e: KeyboardEvent) => {
      if (e.key === '\\' && !(e.target instanceof HTMLInputElement)) {
        setHoldingOriginal(true);
      }
    };
    const onUp = (e: KeyboardEvent) => {
      if (e.key === '\\') setHoldingOriginal(false);
    };
    window.addEventListener('keydown', onDown);
    window.addEventListener('keyup', onUp);
    return () => {
      window.removeEventListener('keydown', onDown);
      window.removeEventListener('keyup', onUp);
    };
  }, []);

  const handleSliderKeyDown = (e: React.KeyboardEvent) => {
    if (!showSplit) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSplitPct((p) => Math.max(0, p - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplitPct((p) => Math.min(100, p + 5));
    }
  };

  const aspect =
    originalCanvas.height > 0
      ? originalCanvas.width / originalCanvas.height
      : 1.5;

  let frameW = box.width;
  let frameH = box.height;
  if (box.width > 0 && box.height > 0) {
    if (box.width / box.height > aspect) {
      frameH = box.height;
      frameW = Math.round(frameH * aspect);
    } else {
      frameW = box.width;
      frameH = Math.round(frameW / aspect);
    }
  }

  const showSplit = Boolean(enhancedCanvas) && !isEnhancing && !holdingOriginal;

  return (
    <div className="minimal-stage" ref={containerRef}>
      <div
        ref={frameRef}
        className={`minimal-photo-frame ${showSplit ? 'is-split' : ''} ${dragging ? 'is-dragging' : ''}`}
        style={{
          width: frameW > 0 ? `${frameW}px` : undefined,
          height: frameH > 0 ? `${frameH}px` : undefined,
        }}
        role={showSplit ? 'slider' : undefined}
        tabIndex={showSplit ? 0 : undefined}
        aria-label={
          showSplit
            ? 'Before and after comparison. Drag or press Left and Right arrow keys.'
            : undefined
        }
        aria-valuemin={showSplit ? 0 : undefined}
        aria-valuemax={showSplit ? 100 : undefined}
        aria-valuenow={showSplit ? Math.round(splitPct) : undefined}
        onKeyDown={handleSliderKeyDown}
        onPointerDown={(e) => {
          if (showSplit) {
            setDragging(true);
            updateSplit(e.clientX);
          }
        }}
      >
        <div
          className="photo-zoom-inner"
          style={{ transform: zoomed ? 'scale(1.85)' : 'scale(1)' }}
        >
          <canvas ref={origRef} className="photo-layer" />

          {enhancedCanvas && (
            <canvas
              ref={enhRef}
              className="photo-layer"
              style={{
                opacity: isEnhancing || holdingOriginal ? 0 : 1,
                clipPath: showSplit
                  ? `inset(0 0 0 ${splitPct}%)`
                  : 'inset(0 0 0 0)',
              }}
            />
          )}
        </div>

        {isEnhancing && (
          <div className="scan-overlay" role="status" aria-live="polite">
            <div className="scan-beam" />
            {enhanceStatus && <div className="scan-pill">{enhanceStatus}</div>}
          </div>
        )}

        {showSplit && (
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
            <span
              className="corner-tag tag-left"
              style={{ opacity: splitPct < 14 ? 0 : 1 }}
            >
              Before
            </span>
            <span
              className="corner-tag tag-right"
              style={{ opacity: splitPct > 86 ? 0 : 1 }}
            >
              After
            </span>
          </>
        )}

        {holdingOriginal && (
          <span className="corner-tag tag-left">Original</span>
        )}

        {enhancedCanvas && !isEnhancing && (
          <div
            className="stage-micro-tools"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className={`stage-micro-btn ${holdingOriginal ? 'active' : ''}`}
              onPointerDown={() => setHoldingOriginal(true)}
              onPointerUp={() => setHoldingOriginal(false)}
              onPointerLeave={() => setHoldingOriginal(false)}
              onKeyDown={(e) => {
                if (e.key === ' ' || e.key === 'Enter') setHoldingOriginal(true);
              }}
              onKeyUp={(e) => {
                if (e.key === ' ' || e.key === 'Enter') setHoldingOriginal(false);
              }}
              title="Hold to view original (or hold \)"
            >
              <Eye size={13} aria-hidden="true" />
              <span>Original</span>
            </button>
            <button
              type="button"
              aria-pressed={zoomed}
              className={`stage-micro-btn ${zoomed ? 'active' : ''}`}
              onClick={() => setZoomed((z) => !z)}
              title={zoomed ? 'Reset zoom to 1×' : 'Inspect fine detail at 2×'}
            >
              {zoomed ? (
                <ZoomOut size={13} aria-hidden="true" />
              ) : (
                <ZoomIn size={13} aria-hidden="true" />
              )}
              <span>{zoomed ? 'Fit' : 'Zoom 2×'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
