import React, { useEffect, useId, useRef, useState } from 'react';
import { Image as ImageIcon, ImagePlus, Images, Upload } from 'lucide-react';
import { SAMPLE_PHOTOS, SamplePhoto } from '../engine/sampleImages';
import { HeroShowcase } from './HeroShowcase';

export type UploadMode = 'single' | 'batch';

interface DropZoneProps {
  uploadMode: UploadMode;
  onUploadModeChange: (mode: UploadMode) => void;
  onFilesSelected: (files: File[], mode: UploadMode) => void;
  onSampleSelected: (sample: SamplePhoto) => void;
  onSampleBatchSelected: (samples: SamplePhoto[]) => void;
}

export const DropZone: React.FC<DropZoneProps> = ({
  uploadMode,
  onUploadModeChange,
  onFilesSelected,
  onSampleSelected,
  onSampleBatchSelected,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const inputId = useId();
  const [isDragOver, setIsDragOver] = useState(false);
  const [sampleThumbs, setSampleThumbs] = useState<Record<string, string>>({});

  useEffect(() => {
    const generated: Record<string, string> = {};
    for (const sample of SAMPLE_PHOTOS) {
      const full = sample.generate();
      const thumb = document.createElement('canvas');
      thumb.width = 200;
      thumb.height = 134;
      const ctx = thumb.getContext('2d');
      if (ctx) {
        ctx.drawImage(full, 0, 0, thumb.width, thumb.height);
        generated[sample.id] = thumb.toDataURL('image/jpeg', 0.82);
      }
    }
    setSampleThumbs(generated);
  }, []);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files).filter((f) =>
      f.type.startsWith('image/')
    );
    if (files.length === 0) return;
    const effectiveMode: UploadMode = files.length > 1 ? 'batch' : uploadMode;
    onFilesSelected(
      effectiveMode === 'single' ? [files[0]] : files,
      effectiveMode
    );
  };

  const isBatch = uploadMode === 'batch';

  return (
    <main className="bento-landing">
      <div className="studio-frame">
        <div className="bento-grid">
          {/* Left Architectural Cell: Headline + Mode + Dropzone + Sample Contact Sheet */}
          <div className="bento-left">
            <div className="studio-kicker">01 / PHOTO RESTORATION</div>

            <h1 className="editorial-title">
              Sharper photos, <span className="editorial-accent">one click.</span>
            </h1>

            <p className="editorial-sub">
              Remove grain and upscale low-res shots to 2× or 4× HD in your browser — with
              original brightness locked.
            </p>

            {/* Single vs Batch Mode Switch */}
            <div className="mode-switch" role="tablist" aria-label="Upload mode">
              <button
                type="button"
                role="tab"
                aria-selected={!isBatch}
                className={`mode-switch-btn ${!isBatch ? 'active' : ''}`}
                onClick={() => onUploadModeChange('single')}
              >
                <ImageIcon size={15} aria-hidden="true" />
                <span>Single photo</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={isBatch}
                className={`mode-switch-btn ${isBatch ? 'active' : ''}`}
                onClick={() => onUploadModeChange('batch')}
              >
                <Images size={15} aria-hidden="true" />
                <span>Batch photos</span>
              </button>
            </div>

            {/* Semantic Drop Target — single real button inside, no nested interactive controls */}
            <section
              className={`hero-dropzone ${isDragOver ? 'drag-over' : ''}`}
              aria-label={isBatch ? 'Drop multiple photos to enhance' : 'Drop a photo to enhance'}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
            >
              <input
                id={inputId}
                ref={inputRef}
                type="file"
                multiple={isBatch}
                accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
                className="sr-only"
                onChange={(e) => {
                  const files = Array.from(e.target.files ?? []).filter((f) =>
                    f.type.startsWith('image/')
                  );
                  if (files.length > 0) {
                    const effectiveMode: UploadMode =
                      files.length > 1 ? 'batch' : uploadMode;
                    onFilesSelected(
                      effectiveMode === 'single' ? [files[0]] : files,
                      effectiveMode
                    );
                  }
                  e.target.value = '';
                }}
              />

              <div className="drop-row">
                <div className="drop-icon-plain" aria-hidden="true">
                  {isBatch ? <Images size={20} /> : <ImagePlus size={20} />}
                </div>
                <div className="drop-copy">
                  <div className="hero-drop-title">
                    {isBatch ? 'Drop photos here' : 'Drop a photo here'}
                  </div>
                  <div className="hero-drop-sub">
                    {isBatch ? (
                      'JPG, PNG, or WebP — exports as one ZIP'
                    ) : (
                      <>
                        JPG, PNG, or WebP
                        <span className="desktop-paste-hint">
                          {' '}· Paste with <kbd>Ctrl</kbd>+<kbd>V</kbd>
                        </span>
                      </>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  className="hero-upload-btn"
                  onClick={() => inputRef.current?.click()}
                >
                  <Upload size={15} aria-hidden="true" />
                  <span>{isBatch ? 'Choose files' : 'Choose photo'}</span>
                </button>
              </div>
            </section>

            {/* Try-It Sample Contact Sheet */}
            <div className="try-strip">
              <span className="try-label">
                {isBatch ? 'Test with 4 sample photos' : 'Or try a sample photo'}
              </span>
              <div className="try-thumbs">
                {isBatch ? (
                  <button
                    type="button"
                    className="try-batch-btn"
                    onClick={() => onSampleBatchSelected(SAMPLE_PHOTOS)}
                  >
                    <div className="try-batch-stack" aria-hidden="true">
                      {SAMPLE_PHOTOS.slice(0, 3).map(
                        (s) =>
                          sampleThumbs[s.id] && (
                            <img key={s.id} src={sampleThumbs[s.id]} alt="" />
                          )
                      )}
                    </div>
                    <span>Load {SAMPLE_PHOTOS.length} sample photos</span>
                  </button>
                ) : (
                  SAMPLE_PHOTOS.map((sample) => (
                    <button
                      key={sample.id}
                      type="button"
                      className="try-thumb-btn"
                      onClick={() => onSampleSelected(sample)}
                    >
                      {sampleThumbs[sample.id] && (
                        <img src={sampleThumbs[sample.id]} alt="" />
                      )}
                      <span>{sample.name.replace(' (Low-Res)', '')}</span>
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Right Architectural Cell: Framed Gallery Before/After Proof */}
          <div className="bento-right">
            <HeroShowcase />
          </div>
        </div>

        {/* Bottom Architectural Technical Spec Rail (Greptile / Heron AI style) */}
        <footer className="studio-spec-rail" aria-label="Engine specifications">
          <div className="spec-cell">
            <span className="spec-key">DENOISE</span>
            <span className="spec-val">3×3 Patch NLM (YCbCr)</span>
          </div>
          <div className="spec-cell">
            <span className="spec-key">UPSCALER</span>
            <span className="spec-val">2× / 4× WebGL2 Neural CNN</span>
          </div>
          <div className="spec-cell">
            <span className="spec-key">COLOR LOCK</span>
            <span className="spec-val">StableSR 5-Level Wavelet</span>
          </div>
          <div className="spec-cell">
            <span className="spec-key">PRIVACY</span>
            <span className="spec-val">Runs locally in browser</span>
          </div>
        </footer>
      </div>
    </main>
  );
};
