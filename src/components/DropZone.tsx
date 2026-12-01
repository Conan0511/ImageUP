import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, ImagePlus, Images, Sparkles, Upload } from 'lucide-react';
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
    <div className="bento-landing">
      <div className="bento-grid">
        {/* Left Editorial Hero + Upload Studio */}
        <div className="bento-left">
          <div className="editorial-eyebrow">
            <span className="eyebrow-pulse" />
            <span>NEURAL DENOISE · 2× / 4× HD STUDIO</span>
          </div>

          <h1 className="editorial-title">
            Bring blurry photos{' '}
            <em className="editorial-serif">back to life.</em>
          </h1>

          <p className="editorial-sub">
            One-click noise removal, fine-detail recovery, and neural HD upscaling—designed for effortless single shots or full batches.
          </p>

          {/* Clean Single vs Batch Mode Switch */}
          <div className="mode-switch glass-surface" role="tablist" aria-label="Upload Mode">
            <button
              type="button"
              role="tab"
              aria-selected={!isBatch}
              className={`mode-switch-btn ${!isBatch ? 'active' : ''}`}
              onClick={() => onUploadModeChange('single')}
            >
              <ImageIcon size={14} />
              <span>Single Photo</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isBatch}
              className={`mode-switch-btn ${isBatch ? 'active' : ''}`}
              onClick={() => onUploadModeChange('batch')}
            >
              <Images size={14} />
              <span>Batch Photos</span>
            </button>
          </div>

          {/* Liquid Glass Dropzone */}
          <div
            className={`hero-dropzone glass-surface ${isDragOver ? 'drag-over' : ''}`}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOver(true);
            }}
            onDragLeave={() => setIsDragOver(false)}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
            }}
          >
            <input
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
              <div className="hero-drop-icon">
                {isBatch ? <Images size={24} /> : <ImagePlus size={24} />}
              </div>
              <div className="drop-copy">
                <div className="hero-drop-title">
                  {isBatch ? 'Drop multiple photos here' : 'Drop a photo here'}
                </div>
                <div className="hero-drop-sub">
                  {isBatch ? (
                    'Batch JPG, PNG, WebP · Export all in 1 ZIP'
                  ) : (
                    <>
                      JPG, PNG or WebP · Paste with <kbd>Ctrl</kbd>+<kbd>V</kbd>
                    </>
                  )}
                </div>
              </div>
              <button type="button" className="hero-upload-btn">
                <Upload size={15} />
                <span>{isBatch ? 'Select Batch' : 'Upload'}</span>
              </button>
            </div>
          </div>

          {/* Try-It Sample Strip */}
          <div className="try-strip">
            <span className="try-label">
              <Sparkles size={11} />
              <span>{isBatch ? 'TEST BATCH MODE' : 'TRY A SAMPLE'}</span>
            </span>
            <div className="try-thumbs">
              {isBatch ? (
                <button
                  type="button"
                  className="try-batch-btn glass-surface"
                  onClick={() => onSampleBatchSelected(SAMPLE_PHOTOS)}
                >
                  <div className="try-batch-stack">
                    {SAMPLE_PHOTOS.slice(0, 3).map(
                      (s) =>
                        sampleThumbs[s.id] && (
                          <img key={s.id} src={sampleThumbs[s.id]} alt={s.name} />
                        )
                    )}
                  </div>
                  <span>Try Batch ({SAMPLE_PHOTOS.length} Sample Photos)</span>
                </button>
              ) : (
                SAMPLE_PHOTOS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    className="try-thumb-btn glass-surface"
                    onClick={() => onSampleSelected(sample)}
                    title={`Try ${sample.name}`}
                  >
                    {sampleThumbs[sample.id] && (
                      <img src={sampleThumbs[sample.id]} alt={sample.name} />
                    )}
                    <span>{sample.name.replace(' (Low-Res)', '')}</span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Interactive Live Proof Bento Column */}
        <HeroShowcase />
      </div>
    </div>
  );
};
