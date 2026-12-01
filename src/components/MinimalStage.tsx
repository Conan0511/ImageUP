import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';

interface MinimalStageProps {
  originalCanvas: HTMLCanvasElement;
  enhancedCanvas: HTMLCanvasElement | null;
  isEnhancing: boolean;
  enhanceStatus: string | null;
}

/**
 * Full-bleed, clutter-free Remini/Citrus photo stage.
 * - Pre-enhance: displays the original photo cleanly centered.
 * - During enhance: animates a sleek glowing scan beam across the photo.
 * - Post-enhance: reveals an effortless draggable Before / After curtain.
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

  // Fit photo frame cleanly to available viewport with zero letterboxing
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

  // Draw original photo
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
  }, [originalCanvas]);

  // Draw enhanced photo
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

  // Reset divider smoothly to 50% when a new enhanced result arrives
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

  const showSplit = Boolean(enhancedCanvas) && !isEnhancing;

  return (
    <div className="minimal-stage" ref={containerRef}>
      <div
        ref={frameRef}
        className={`minimal-photo-frame ${showSplit ? 'is-split' : ''}`}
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
        <canvas ref={origRef} className="photo-layer" />

        {enhancedCanvas && (
          <canvas
            ref={enhRef}
            className="photo-layer"
            style={{
              opacity: isEnhancing ? 0 : 1,
              clipPath: showSplit ? `inset(0 0 0 ${splitPct}%)` : 'inset(0 0 0 0)',
            }}
          />
        )}

        {/* Iconic Remini / Citrus scanning light sweep while enhancing */}
        {isEnhancing && (
          <div className="scan-overlay">
            <div className="scan-beam" />
            {enhanceStatus && (
              <div className="scan-pill">{enhanceStatus}</div>
            )}
          </div>
        )}

        {/* Clean Before / After curtain */}
        {showSplit && (
          <>
            <div
              className="split-line"
              style={{ left: `${splitPct}%` }}
              aria-hidden="true"
            >
              <div className="split-handle">
                <MoveHorizontal size={16} />
              </div>
            </div>
            <span className="corner-tag tag-left">BEFORE</span>
            <span className="corner-tag tag-right">AFTER</span>
          </>
        )}
      </div>
    </div>
  );
};
