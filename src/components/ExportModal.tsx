import React, { useState } from 'react';
import { Check, Copy, Download, Sparkles, X } from 'lucide-react';
import { formatFileSize, getExtensionForFormat } from '../engine/exportImage';
import { ExportFormat } from '../engine/types';

interface ExportModalProps {
  /** Already-rendered full-resolution enhanced GPU/AI canvas */
  enhancedCanvas: HTMLCanvasElement;
  fileName: string;
  summaryLabel: string;
  onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  enhancedCanvas,
  fileName,
  summaryLabel,
  onClose,
}) => {
  const [format, setFormat] = useState<ExportFormat>('image/jpeg');
  const [quality, setQuality] = useState(0.94);
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [lastSize, setLastSize] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const baseName = fileName.replace(/\.[^/.]+$/, '') || 'enhanced-photo';

  const encodeBlob = (fmt: ExportFormat, qual: number): Promise<Blob> =>
    new Promise((resolve, reject) => {
      enhancedCanvas.toBlob(
        (b) => {
          if (b) resolve(b);
          else reject(new Error('Failed to encode enhanced image.'));
        },
        fmt,
        fmt === 'image/png' ? undefined : qual
      );
    });

  const handleDownload = async () => {
    setIsExporting(true);
    setError(null);
    try {
      const blob = await encodeBlob(format, quality);
      setLastSize(formatFileSize(blob.size));

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${baseName}-hd.${getExtensionForFormat(format)}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Export failed.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleCopyClipboard = async () => {
    setIsExporting(true);
    setError(null);
    try {
      const blob = await encodeBlob('image/png', 1);
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Clipboard copy is not supported in this browser context.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="export-modal-title"
      >
        <div className="modal-header">
          <div>
            <h2 id="export-modal-title">Save Enhanced Photo</h2>
            <p className="modal-sub">
              Instant local export at full enhanced HD resolution.
            </p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="export-ai-banner citrus-export-banner">
            <Sparkles size={14} />
            <span>
              Active Enhancement: <strong>{summaryLabel}</strong>
            </span>
          </div>

          <div className="export-field">
            <label className="field-label">Format</label>
            <div className="segmented-control">
              {(
                [
                  { value: 'image/jpeg', label: 'JPEG' },
                  { value: 'image/png', label: 'PNG' },
                  { value: 'image/webp', label: 'WebP' },
                ] as { value: ExportFormat; label: string }[]
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  className={`seg-btn ${format === opt.value ? 'active' : ''}`}
                  onClick={() => setFormat(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {format !== 'image/png' && (
            <div className="export-field">
              <div className="field-row">
                <label className="field-label">Quality</label>
                <span className="mono-value">{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1}
                step={0.01}
                value={quality}
                onChange={(e) => setQuality(parseFloat(e.target.value))}
                className="studio-slider"
              />
            </div>
          )}

          <div className="export-summary">
            <span>
              Resolution: <strong>{enhancedCanvas.width} × {enhancedCanvas.height} px</strong>
            </span>
            {lastSize && <span>Saved: <strong>{lastSize}</strong></span>}
          </div>

          {error && <div className="export-error">{error}</div>}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-secondary"
            onClick={handleCopyClipboard}
            disabled={isExporting}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span>{copied ? 'Copied PNG' : 'Copy'}</span>
          </button>
          <button
            type="button"
            className="btn-citrus"
            onClick={handleDownload}
            disabled={isExporting}
          >
            <Download size={15} />
            <span>{isExporting ? 'Saving…' : 'Download HD'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
