import React from 'react';
import {
  Check,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  INSTANT_MODES,
  InstantModeDef,
  InstantModeId,
} from '../engine/gpu/instantModes';
import { AutoEnhanceAnalysis } from '../engine/types';

interface InstantEnhancePanelProps {
  sourceWidth: number;
  sourceHeight: number;
  activeModeId: InstantModeId;
  scale: 1 | 2 | 4;
  strength: number; // 0..1
  gpuMs: number | null;
  gpuBackend: 'webgl2' | 'cpu-fast' | null;
  autoAnalysis: AutoEnhanceAnalysis | null;
  onSelectMode: (mode: InstantModeDef) => void;
  onSelectScale: (scale: 1 | 2 | 4) => void;
  onStrengthChange: (strength: number) => void;
}

export const InstantEnhancePanel: React.FC<InstantEnhancePanelProps> = ({
  sourceWidth,
  sourceHeight,
  activeModeId,
  scale,
  strength,
  gpuMs,
  gpuBackend,
  autoAnalysis,
  onSelectMode,
  onSelectScale,
  onStrengthChange,
}) => {
  const outW = Math.min(4096, Math.round(sourceWidth * scale));
  const outH = Math.min(4096, Math.round(sourceHeight * scale));

  const scaleOptions: { value: 1 | 2 | 4; title: string; sub: string }[] = [
    { value: 1, title: '1× Clean', sub: 'Same size' },
    { value: 2, title: '2× HD', sub: 'FSR Sharp' },
    { value: 4, title: '4× Ultra', sub: 'Max res' },
  ];

  return (
    <div className="instant-panel">
      {/* Speed / GPU Status Bar */}
      <div className="instant-speed-bar">
        <div className="speed-left">
          <span className="status-dot dot-citrus" />
          <Zap size={13} className="citrus-icon" />
          <span>
            {gpuBackend === 'webgl2' ? 'WebGL2 GPU Engine' : 'Instant Engine'}
          </span>
        </div>
        {gpuMs !== null && (
          <span className="speed-ms">{gpuMs}ms</span>
        )}
      </div>

      {/* Resolution / Upscale Scale */}
      <div>
        <div className="field-row" style={{ marginBottom: 6 }}>
          <span className="section-label" style={{ marginTop: 0 }}>
            HD RESOLUTION
          </span>
          <span className="mono-value">
            {outW} × {outH} px
          </span>
        </div>
        <div className="ai-scale-grid">
          {scaleOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`ai-scale-btn citrus-scale ${scale === opt.value ? 'active' : ''}`}
              onClick={() => onSelectScale(opt.value)}
            >
              <span className="ai-scale-title">{opt.title}</span>
              <span className="ai-scale-sub">{opt.sub}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Master Strength Slider (Citrus-style single clean control) */}
      {activeModeId !== 'original' && (
        <div className="strength-card">
          <div className="field-row">
            <span className="strength-label">Enhancement Strength</span>
            <span className="mono-value">{Math.round(strength * 100)}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={strength}
            onChange={(e) => onStrengthChange(parseFloat(e.target.value))}
            onDoubleClick={() => onStrengthChange(1)}
            className="studio-slider citrus-slider"
            aria-label="Enhancement Strength"
          />
        </div>
      )}

      {/* 1-Tap Enhancement Modes */}
      <div>
        <div className="section-label" style={{ marginBottom: 8 }}>
          1-TAP ENHANCE MODES
        </div>
        <div className="instant-mode-list">
          {INSTANT_MODES.map((mode) => {
            const isActive = mode.id === activeModeId;
            return (
              <button
                key={mode.id}
                type="button"
                className={`instant-mode-card ${isActive ? 'active' : ''}`}
                onClick={() => onSelectMode(mode)}
              >
                <div className="instant-mode-dot-wrap">
                  <span
                    className="instant-mode-dot"
                    style={{ backgroundColor: mode.accent }}
                  />
                </div>
                <div className="instant-mode-body">
                  <div className="instant-mode-head">
                    <span className="instant-mode-name">{mode.name}</span>
                    {mode.badge && (
                      <span className="instant-mode-badge">{mode.badge}</span>
                    )}
                  </div>
                  <div className="instant-mode-tag">{mode.tagline}</div>
                </div>
                {isActive && <Check size={15} className="instant-check" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Smart Analysis insights for natural feedback */}
      {activeModeId !== 'original' && autoAnalysis && autoAnalysis.insights.length > 0 && (
        <div className="auto-insights citrus-insights">
          <div className="insights-header citrus-insights-header">
            <Sparkles size={11} />
            <span>Auto-Detected Improvements</span>
          </div>
          <ul className="insights-list">
            <li>Edge-adaptive FSR {scale}× upscaling &amp; RCAS halo-free unblur</li>
            {autoAnalysis.insights.slice(0, 3).map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
