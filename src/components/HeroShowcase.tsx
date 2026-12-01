import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MoveHorizontal, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import { analyzeAutoEnhance } from '../engine/autoEnhance';
import { buildGPUParams, getInstantMode } from '../engine/gpu/instantModes';
import { runInstantGPUEnhance } from '../engine/gpu/webglEnhancer';
import { SAMPLE_PHOTOS } from '../engine/sampleImages';

/**
 * Live interactive Before/After proof card on the landing Bento Hero.
 * Generates real BEFORE (grainy low-res) and AFTER (3x3 Patch NLM + FSR HD) canvases
 * right in the browser so visitors immediately experience the restoration quality.
 */
export const HeroShowcase: React.FC = () => {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const beforeRef = useRef<HTMLCanvasElement | null>(null);
  const afterRef = useRef<HTMLCanvasElement | null>(null);

  const [splitPct, setSplitPct] = useState(48);
  const [isDragging, setIsDragging] = useState(false);
  const [userInteracted, setUserInteracted] = useState(false);
  const [demoMs, setDemoMs] = useState<number | null>(null);

  // Render genuine before & enhanced after canvases once on mount
  useEffect(() => {
    const sample = SAMPLE_PHOTOS[0]; // Harbor Lighthouse (grainy low-res)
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
    setDemoMs(enhanced.durationMs);

    const aCanvas = afterRef.current;
    if (aCanvas) {
      aCanvas.width = enhanced.canvas.width;
      aCanvas.height = enhanced.canvas.height;
      aCanvas.getContext('2d')?.drawImage(enhanced.canvas, 0, 0);
    }
  }, []);

  // Gentle ambient showcase sweep until the user grabs the handle
  useEffect(() => {
    if (userInteracted) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const pct = 50 + Math.sin(t * 0.85) * 24;
      setSplitPct(pct);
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

  return (
    <div className="bento-right">
      {/* Main Interactive Before/After Showcase Card */}
      <div className="showcase-card glass-surface">
        <div className="showcase-top-bar">
          <span className="showcase-eyebrow">
            <Sparkles size={11} />
            <span>LIVE ENGINE PREVIEW</span>
          </span>
          <span className="showcase-hint">Drag to compare</span>
        </div>

        <div
          ref={frameRef}
          className="showcase-frame"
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
            className="split-line showcase-split-line"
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
            RAW GRAIN
          </span>
          <span
            className="corner-tag tag-right tag-after-glow"
            style={{ opacity: splitPct > 82 ? 0 : 1 }}
          >
            IMAGEUP HD
          </span>
        </div>
      </div>

      {/* Micro-Bento Metric Cards */}
      <div className="micro-bento-row">
        <div className="micro-card glass-surface">
          <div className="micro-icon micro-icon-warm">
            <Zap size={15} />
          </div>
          <div className="micro-stat">{demoMs ? `< 1s` : 'Fast'}</div>
          <div className="micro-label">3×3 NLM + Neural CNN</div>
        </div>
        <div className="micro-card glass-surface">
          <div className="micro-icon micro-icon-cool">
            <ShieldCheck size={15} />
          </div>
          <div className="micro-stat">2× / 4×</div>
          <div className="micro-label">Private GPU · Topaz Cloud</div>
        </div>
      </div>
    </div>
  );
};
