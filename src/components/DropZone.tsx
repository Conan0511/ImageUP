import React, { useId, useRef, useState } from 'react';
import { ArrowUpRight, Image as ImageIcon, Images, Upload } from 'lucide-react';
import { SAMPLE_PHOTOS, SamplePhoto } from '../engine/sampleImages';
import { HeroShowcase } from './HeroShowcase';

export type UploadMode = 'single' | 'batch';
export type StudioFeature = 'enhance' | 'flagship';

interface DropZoneProps {
  studioFeature: StudioFeature;
  uploadMode: UploadMode;
  onUploadModeChange: (mode: UploadMode) => void;
  onFilesSelected: (files: File[], mode: UploadMode) => void;
  onSampleSelected: (sample: SamplePhoto) => void;
  onSampleBatchSelected: (samples: SamplePhoto[]) => void;
}

export const DropZone: React.FC<DropZoneProps> = ({
  studioFeature,
  uploadMode,
  onUploadModeChange,
  onFilesSelected,
  onSampleSelected,
  onSampleBatchSelected,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const inputId = useId();
  const [isDragOver, setIsDragOver] = useState(false);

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
  const isFlagship = studioFeature === 'flagship';

  return (
    <main className="landing-shell">
      <div className="landing-container">
        {/* Left Column: Crisp Editorial Title + Elevated Upload Card + Real Photo Samples */}
        <div className="landing-left">
          <div className="landing-copy">
            <h1 className="landing-title">
              {isFlagship ? (
                <>
                  Flagship HDR,
                  <br />
                  <span className="landing-title-soft">from any phone.</span>
                </>
              ) : (
                <>
                  Every photo,
                  <br />
                  <span className="landing-title-soft">studio sharp.</span>
                </>
              )}
            </h1>
            <p className="landing-subtitle">
              {isFlagship
                ? 'Guided Smart HDR exposure fusion, AI face-priority lighting, OKLab color science, and 24MP+ neural clarity — right in your browser.'
                : 'Restore soft faces, strip shadow noise, and upscale low-res shots to crisp 2× or 4× HD locally on your GPU.'}
            </p>
          </div>

          {/* Elevated Upload Surface */}
          <section
            className={`upload-card ${isDragOver ? 'drag-over' : ''}`}
            aria-label={isBatch ? 'Drop multiple photos to upload' : 'Drop a photo to upload'}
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

            <div className="upload-card-top">
              <div className="upload-mode-pill" role="tablist" aria-label="Upload mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={!isBatch}
                  className={`upload-mode-btn ${!isBatch ? 'active' : ''}`}
                  onClick={() => onUploadModeChange('single')}
                >
                  <ImageIcon size={14} aria-hidden="true" />
                  <span>Single</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={isBatch}
                  className={`upload-mode-btn ${isBatch ? 'active' : ''}`}
                  onClick={() => onUploadModeChange('batch')}
                >
                  <Images size={14} aria-hidden="true" />
                  <span>Batch</span>
                </button>
              </div>
              <span className="upload-formats">JPG · PNG · WebP · AVIF</span>
            </div>

            <div className="upload-card-body">
              <button
                type="button"
                className="upload-primary-btn"
                onClick={() => inputRef.current?.click()}
              >
                <Upload size={16} strokeWidth={2.2} aria-hidden="true" />
                <span>{isBatch ? 'Select Photos' : 'Upload Photo'}</span>
              </button>
              <p className="upload-hint">
                {isBatch ? (
                  'Drag & drop multiple photos — exports as a single ZIP'
                ) : (
                  <>
                    Or drag &amp; drop anywhere
                    <span className="desktop-paste-hint">
                      {' '}· paste with <kbd>Ctrl</kbd>+<kbd>V</kbd>
                    </span>
                  </>
                )}
              </p>
            </div>
          </section>

          {/* Real Photography Samples */}
          <div className="samples-section">
            <div className="samples-header">
              <span className="samples-label">
                {isBatch ? 'Try a 4-photo batch' : 'Try a sample photo'}
              </span>
              {isBatch && (
                <button
                  type="button"
                  className="samples-batch-link"
                  onClick={() => onSampleBatchSelected(SAMPLE_PHOTOS)}
                >
                  <span>Load all 4</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="samples-grid">
              {SAMPLE_PHOTOS.map((sample) => (
                <button
                  key={sample.id}
                  type="button"
                  className="sample-card"
                  onClick={() =>
                    isBatch
                      ? onSampleBatchSelected(SAMPLE_PHOTOS)
                      : onSampleSelected(sample)
                  }
                >
                  <img src={sample.url} alt={sample.name} loading="eager" />
                  <span className="sample-card-label">{sample.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Large Gallery-Grade Real-Photo Before/After Showcase */}
        <div className="landing-right">
          <HeroShowcase
            studioFeature={studioFeature}
            onTrySample={onSampleSelected}
          />
        </div>
      </div>
    </main>
  );
};
