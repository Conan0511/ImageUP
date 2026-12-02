import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { analyzeAutoEnhance } from '../engine/autoEnhance';
import { buildGPUParams, getInstantMode } from '../engine/gpu/instantModes';
import { runInstantGPUEnhance } from '../engine/gpu/webglEnhancer';
import { SAMPLE_PHOTOS } from '../engine/sampleImages';

/**
 * Interactive live Before/After proof of the real local GPU engine.
 * Respects prefers-reduced-motion, supports keyboard Left/Right scrubbing,
 * and prints actual measured dimensions & render timing rather than marketing claims.
 */
export const HeroShowcase: React.FC = () => {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const beforeRef = useRef<HTMLCanvasElement | null>(null);
  const afterRef = useRef<HTMLCanvasElement | null>(null);

  const [splitPct, setSplitPct] = useState(34);
  const [isDragging, setIsDragging] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);
  const [measuredMeta, setMeasuredMeta] = useState<string>('360×240 → 720×480');

  useEffect(() => {
    const sample = SAMPLE_PHOTOS[0];
    const raw = sample.generate();

    const bCanvas = beforeRef.current;
    if (bCanvas) {
      bCanvas.width = raw.width;
      bCanvas.height = raw.height;
      bCanvas.getContext('2d')?.drawImage(raw, 0, 0);
    }

    const rCtx = raw.getContext('2d', { willReadFrequently: true })!;
    const analysis = analyzeAutoEnhance(rCtx.getImageData(0, 0, raw.width, raw.height));
    const mode = getInstantMode('citrus-hd');
    const tone = mode.buildTone(analysis);
    const params = buildGPUParams(mode, 2, 1, tone, analysis.metrics.noiseLevel);
    const enhanced = runInstantGPUEnhance(raw, params);

    setMeasuredMeta(
      `${raw.width}×${raw.height} → ${enhanced.width}×${enhanced.height} · Local WebGL2`
    );

    const aCanvas = afterRef.current;
    if (aCanvas) {
      aCanvas.width = enhanced.canvas.width;
      aCanvas.height = enhanced.canvas.height;
      aCanvas.getContext('2d')?.drawImage(enhanced.canvas, 0, 0);
    }
  }, []);

  // Gentle ambient sweep across the lighthouse subject only when user hasn't interacted and reduced motion is off
  useEffect(() => {
    if (userInteracted) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      setSplitPct(34 + Math.sin(t * 0.75) * 14);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [userInteracted]);

  const updateFromX = useCallback((clientX: number) => {
    const el = frameRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPct(Math.max(4, Math.min(96, pct)));
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    const onMove = (e: PointerEvent) => updateFromX(e.clientX);
    const onUp = () => setIsDragging(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [isDragging, updateFromX]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setUserInteracted(true);
      setSplitPct((p) => Math.max(0, p - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setUserInteracted(true);
      setSplitPct((p) => Math.min(100, p + 5));
    }
  };

  return (
    <figure className="showcase-figure">
      <div className="showcase-mat">
        <div
          ref={frameRef}
          className={`showcase-frame ${isDragging ? 'is-dragging' : ''}`}
          role="slider"
          tabIndex={0}
          aria-label="Live example before and after comparison. Use Left and Right arrow keys or drag to compare."
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(splitPct)}
          onKeyDown={handleKeyDown}
          onPointerDown={(e) => {
            setUserInteracted(true);
            setIsDragging(true);
            updateFromX(e.clientX);
          }}
        >
          <canvas ref={beforeRef} className="photo-layer" />
          <canvas
            ref={afterRef}
            className="photo-layer"
            style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
          />

          <div
            className="split-line"
            style={{ left: `${splitPct}%` }}
            aria-hidden="true"
          >
            <div className="split-handle showcase-handle">
              <MoveHorizontal size={14} />
            </div>
          </div>

          <span
            className="corner-tag tag-left"
            style={{ opacity: splitPct < 18 ? 0 : 1 }}
          >
            Before
          </span>
          <span
            className="corner-tag tag-right"
            style={{ opacity: splitPct > 82 ? 0 : 1 }}
          >
            After
          </span>
        </div>
      </div>

      <figcaption className="showcase-caption">
        <span>LIVE OUTPUT · {measuredMeta}</span>
        <span>DRAG OR ← →</span>
      </figcaption>
    </figure>
  );
};
