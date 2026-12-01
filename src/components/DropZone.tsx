import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Sparkles, Upload } from 'lucide-react';
import { SAMPLE_PHOTOS, SamplePhoto } from '../engine/sampleImages';

interface DropZoneProps {
  onFileSelected: (file: File) => void;
  onSampleSelected: (sample: SamplePhoto) => void;
}

export const DropZone: React.FC<DropZoneProps> = ({
  onFileSelected,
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
    const file = Array.from(e.dataTransfer.files).find((f) =>
      f.type.startsWith('image/')
    );
    if (file) onFileSelected(file);
  };

  return (
    <div className="minimal-welcome">
      <div className="minimal-welcome-inner">
        <h1 className="hero-title">
          Enhance any photo in <span>one click</span>.
        </h1>
        <p className="hero-sub">
          Unblur, denoise, and restore crisp HD clarity automatically — no sliders, no clutter.
        </p>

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
            accept="image/png,image/jpeg,image/webp,image/avif,image/gif"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onFileSelected(file);
              e.target.value = '';
            }}
          />
          <div className="hero-drop-icon">
            <ImagePlus size={30} />
          </div>
          <div className="hero-drop-title">Drop a photo here</div>
          <div className="hero-drop-sub">
            JPG, PNG or WebP &middot; Paste with <kbd>Ctrl</kbd>+<kbd>V</kbd>
          </div>
          <button type="button" className="hero-upload-btn">
            <Upload size={16} />
            <span>Upload Photo</span>
          </button>
        </div>

        {/* Minimal 1-click try-it sample strip */}
        <div className="try-strip">
          <span className="try-label">
            <Sparkles size={12} /> Try a sample:
          </span>
          <div className="try-thumbs">
            {SAMPLE_PHOTOS.map((sample) => (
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
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
