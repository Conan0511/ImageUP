import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Eye, MoveHorizontal, ZoomIn, ZoomOut } from 'lucide-react';

interface MinimalStageProps {
  originalCanvas: HTMLCanvasElement;
  enhancedCanvas: HTMLCanvasElement | null;
  isEnhancing: boolean;
  enhanceStatus: string | null;
}

/**
 * Full-bleed, Liquid Glass Remini / Magnific photo stage.
 * - Pre-enhance: clean centered photo with ambient studio rim.
 * - During enhance: glowing scan beam sweep with frosted status pill.
 * - Post-enhance: draggable Before / After curtain with dynamic edge-fading badges,
 *   subtle 2x detail inspection zoom, and hold-to-view original.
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

  // Hold backslash key to peek original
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

        {/* Scanning light sweep while enhancing */}
        {isEnhancing && (
          <div className="scan-overlay">
            <div className="scan-beam" />
            {enhanceStatus && <div className="scan-pill">{enhanceStatus}</div>}
          </div>
        )}

        {/* Liquid Glass Before / After curtain */}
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
              BEFORE
            </span>
            <span
              className="corner-tag tag-right tag-after-glow"
              style={{ opacity: splitPct > 86 ? 0 : 1 }}
            >
              AFTER
            </span>
          </>
        )}

        {holdingOriginal && (
          <span className="corner-tag tag-left">ORIGINAL</span>
        )}

        {/* Quiet Magnific-style micro inspection controls (2x zoom & hold original) */}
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
              title="Hold to view original (or hold \)"
            >
              <Eye size={13} />
              <span>Original</span>
            </button>
            <button
              type="button"
              className={`stage-micro-btn ${zoomed ? 'active' : ''}`}
              onClick={() => setZoomed((z) => !z)}
              title={zoomed ? 'Reset zoom' : 'Inspect fine detail at 2×'}
            >
              {zoomed ? <ZoomOut size={13} /> : <ZoomIn size={13} />}
              <span>{zoomed ? '1×' : '2×'}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
