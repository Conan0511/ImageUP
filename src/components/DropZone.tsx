import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Layers, ShieldCheck, Sparkles, Upload, Zap } from 'lucide-react';
import { SAMPLE_PHOTOS, SamplePhoto } from '../engine/sampleImages';

interface DropZoneProps {
  onFilesSelected: (files: File[]) => void;
  onSampleSelected: (sample: SamplePhoto) => void;
}

export const DropZone: React.FC<DropZoneProps> = ({
  onFilesSelected,
  onSampleSelected,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [sampleThumbs, setSampleThumbs] = useState<Record<string, string>>({});

  useEffect(() => {
    const generated: Record<string, string> = {};
    for (const sample of SAMPLE_PHOTOS) {
      const full = sample.generate();
      const thumb = document.createElement('canvas');
      thumb.width = 240;
      thumb.height = 160;
      const ctx = thumb.getContext('2d');
      if (ctx) {
        ctx.drawImage(full, 0, 0, thumb.width, thumb.height);
        generated[sample.id] = thumb.toDataURL('image/jpeg', 0.84);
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
    if (files.length > 0) {
      onFilesSelected(files);
    }
  };

  return (
    <div className="welcome-shell">
      <div className="welcome-inner">
        <div className="welcome-badge remini-welcome-badge">
          <Sparkles size={13} />
          <span>Remini-Style Cloud Face AI + Instant 15ms WebGL2 GPU</span>
        </div>

        <h1 className="welcome-title">
          Restore blurry faces &amp; photos into crisp HD.
        </h1>
        <p className="welcome-subtitle">
          Powered by <strong>Topaz Photo AI</strong>, <strong>Crystal / SeedVR2 Diffusion</strong>, <strong>Recraft Crisp</strong> &amp; <strong>CodeFormer</strong> on Replicate / fal.ai cloud GPUs (2–5s), plus a free instant WebGL2 deconvolution + FSR GPU engine built right in.
        </p>

        <div
          className={`dropzone-box ${isDragOver ? 'drag-over' : ''}`}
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
            multiple
            accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
            className="sr-only"
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []).filter((f) =>
                f.type.startsWith('image/')
              );
              if (files.length > 0) onFilesSelected(files);
            }}
          />
          <div className="dropzone-icon citrus-drop-icon">
            <ImagePlus size={28} />
          </div>
          <div className="dropzone-headline">
            Drop photos here, or <span>browse files</span>
          </div>
          <div className="dropzone-hint">
            Single or batch JPG, PNG, WebP &middot; Or paste directly with <kbd>Ctrl</kbd>+<kbd>V</kbd>
          </div>
          <button type="button" className="btn-citrus dropzone-cta">
            <Upload size={15} />
            <span>Enhance Photos</span>
          </button>
        </div>

        <div className="welcome-pills">
          <div className="feature-pill">
            <Zap size={14} />
            <span>Sub-second GPU enhancement</span>
          </div>
          <div className="feature-pill">
            <Sparkles size={14} />
            <span>Natural unblur &amp; 2×/4× FSR HD</span>
          </div>
          <div className="feature-pill">
            <Layers size={14} />
            <span>Batch queue ready</span>
          </div>
          <div className="feature-pill">
            <ShieldCheck size={14} />
            <span>Zero server uploads</span>
          </div>
        </div>

        {/* Sample Photos */}
        <div className="samples-section">
          <div className="samples-heading">Or test instant 1-tap HD with a sample photo</div>
          <div className="samples-grid">
            {SAMPLE_PHOTOS.map((sample) => (
              <button
                key={sample.id}
                type="button"
                className="sample-card"
                onClick={() => onSampleSelected(sample)}
              >
                <div className="sample-thumb-wrap">
                  {sampleThumbs[sample.id] && (
                    <img
                      src={sampleThumbs[sample.id]}
                      alt={sample.name}
                      className="sample-thumb"
                    />
                  )}
                </div>
                <div className="sample-info">
                  <div className="sample-name">{sample.name}</div>
                  <div className="sample-desc">{sample.description}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
