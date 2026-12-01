import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, ImagePlus, Images, Sparkles, Upload } from 'lucide-react';
import { SAMPLE_PHOTOS, SamplePhoto } from '../engine/sampleImages';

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
    <div className="minimal-welcome">
      <div className="minimal-welcome-inner">
        <h1 className="hero-title">
          Enhance {isBatch ? 'a batch of photos' : 'any photo'} in{' '}
          <span>one click</span>.
        </h1>
        <p className="hero-sub">
          Unblur, denoise, and restore crisp HD clarity automatically — no sliders, no clutter.
        </p>

        {/* Clean Single vs Batch Mode Switch */}
        <div className="mode-switch" role="tablist" aria-label="Upload Mode">
          <button
            type="button"
            role="tab"
            aria-selected={!isBatch}
            className={`mode-switch-btn ${!isBatch ? 'active' : ''}`}
            onClick={() => onUploadModeChange('single')}
          >
            <ImageIcon size={15} />
            <span>Single Photo</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isBatch}
            className={`mode-switch-btn ${isBatch ? 'active' : ''}`}
            onClick={() => onUploadModeChange('batch')}
          >
            <Images size={15} />
            <span>Batch Photos</span>
          </button>
        </div>

        <div
          className={`hero-dropzone ${isDragOver ? 'drag-over' : ''}`}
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
          <div className="hero-drop-icon">
            {isBatch ? <Images size={30} /> : <ImagePlus size={30} />}
          </div>
          <div className="hero-drop-title">
            {isBatch ? 'Drop multiple photos here' : 'Drop a photo here'}
          </div>
          <div className="hero-drop-sub">
            {isBatch
              ? 'Select as many JPG, PNG or WebP files as you want · Export all as ZIP'
              : (
                <>
                  JPG, PNG or WebP &middot; Paste with <kbd>Ctrl</kbd>+<kbd>V</kbd>
                </>
              )}
          </div>
          <button type="button" className="hero-upload-btn">
            <Upload size={16} />
            <span>{isBatch ? 'Select Batch Photos' : 'Upload Photo'}</span>
          </button>
        </div>

        {/* Minimal 1-click try-it sample strip */}
        <div className="try-strip">
          <span className="try-label">
            <Sparkles size={12} />{' '}
            {isBatch ? 'Or test batch mode instantly:' : 'Try a sample:'}
          </span>
          <div className="try-thumbs">
            {isBatch ? (
              <button
                type="button"
                className="try-batch-btn"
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
                  className="try-thumb-btn"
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
    </div>
  );
};
