import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { SAMPLE_PHOTOS, SamplePhoto } from '../engine/sampleImages';
import type { StudioFeature } from './DropZone';

interface HeroShowcaseProps {
  studioFeature: StudioFeature;
  onTrySample?: (sample: SamplePhoto) => void;
}

/**
 * Full-bleed gallery Before/After comparison using real studio photography.
 * Left side applies a realistic older-phone soft/flat/noisy preview; right side reveals
 * the crisp flagship HD version. Users can switch samples right on the stage.
 */
export const HeroShowcase: React.FC<HeroShowcaseProps> = ({
  studioFeature,
  onTrySample,
}) => {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [splitPct, setSplitPct] = useState(48);
  const [isDragging, setIsDragging] = useState(false);

  // Switch hero showcase to Coastal Dusk when exploring Flagship Camera, Portrait for Enhance HD
  useEffect(() => {
    setActiveIndex(studioFeature === 'flagship' ? 1 : 0);
  }, [studioFeature]);

  const activeSample = SAMPLE_PHOTOS[activeIndex] ?? SAMPLE_PHOTOS[0];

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
      setSplitPct((p) => Math.max(0, p - 5));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setSplitPct((p) => Math.min(100, p + 5));
    }
  };

  return (
    <div className="gallery-showcase">
      <div
        ref={frameRef}
        className={`gallery-stage ${isDragging ? 'is-dragging' : ''}`}
        role="slider"
        tabIndex={0}
        aria-label={`Before and after comparison of ${activeSample.name}. Drag or press Left and Right arrow keys.`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(splitPct)}
        onKeyDown={handleKeyDown}
        onPointerDown={(e) => {
          setIsDragging(true);
          updateFromX(e.clientX);
        }}
      >
        {/* Before layer: realistic older-phone soft focus + flatter dynamic range */}
        <img
          src={activeSample.url}
          alt={`${activeSample.name} before enhancement`}
          className="gallery-img gallery-img-before"
          draggable={false}
        />

        {/* After layer: crisp flagship clarity & rich color depth */}
        <img
          src={activeSample.url}
          alt={`${activeSample.name} after enhancement`}
          className="gallery-img gallery-img-after"
          style={{ clipPath: `inset(0 0 0 ${splitPct}%)` }}
          draggable={false}
        />

        {/* Hairline glass curtain */}
        <div
          className="gallery-divider"
          style={{ left: `${splitPct}%` }}
          aria-hidden="true"
        >
          <div className="gallery-handle">
            <MoveHorizontal size={15} strokeWidth={2} />
          </div>
        </div>

        <span
          className="gallery-badge badge-left"
          style={{ opacity: splitPct < 16 ? 0 : 1 }}
        >
          Original
        </span>
        <span
          className="gallery-badge badge-right"
          style={{ opacity: splitPct > 84 ? 0 : 1 }}
        >
          {studioFeature === 'flagship' ? 'Smart HDR 5' : 'Enhanced HD'}
        </span>

        {/* Floating bottom bar inside showcase to switch live sample or open in editor */}
        <div
          className="gallery-overlay-bar"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="gallery-switcher" role="group" aria-label="Preview sample">
            {SAMPLE_PHOTOS.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className={`gallery-switch-chip ${idx === activeIndex ? 'active' : ''}`}
                aria-pressed={idx === activeIndex}
                onClick={() => setActiveIndex(idx)}
              >
                {s.label}
              </button>
            ))}
          </div>

          {onTrySample && (
            <button
              type="button"
              className="gallery-open-btn"
              onClick={() => onTrySample(activeSample)}
            >
              Test this photo
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
