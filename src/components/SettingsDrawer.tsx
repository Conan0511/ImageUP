import React, { useEffect, useState } from 'react';
import { Cloud, ExternalLink, KeyRound, Sparkles, X, Zap } from 'lucide-react';
import {
  CLOUD_MODELS,
  CloudModelPreset,
  CloudProvider,
  CloudStatus,
  getSavedProviderKey,
  saveProviderKey,
} from '../engine/cloud/cloudClient';
import { INSTANT_MODES, InstantModeId } from '../engine/gpu/instantModes';
import { ExportFormat } from '../engine/types';

export type EnginePreference = 'auto' | 'cloud' | 'local';

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  cloudStatus: CloudStatus;
  enginePref: EnginePreference;
  onEnginePrefChange: (pref: EnginePreference) => void;
  provider: CloudProvider;
  onProviderChange: (p: CloudProvider) => void;
  cloudModel: CloudModelPreset;
  onCloudModelChange: (m: CloudModelPreset) => void;
  upscale: 2 | 4;
  onUpscaleChange: (u: 2 | 4) => void;
  fidelity: number;
  onFidelityChange: (v: number) => void;
  localMode: InstantModeId;
  onLocalModeChange: (m: InstantModeId) => void;
  exportFormat: ExportFormat;
  onExportFormatChange: (f: ExportFormat) => void;
  onKeyChanged: () => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  onClose,
  cloudStatus,
  enginePref,
  onEnginePrefChange,
  provider,
  onProviderChange,
  cloudModel,
  onCloudModelChange,
  upscale,
  onUpscaleChange,
  fidelity,
  onFidelityChange,
  localMode,
  onLocalModeChange,
  exportFormat,
  onExportFormatChange,
  onKeyChanged,
}) => {
  const [keyInput, setKeyInput] = useState(() => getSavedProviderKey(provider));
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setKeyInput(getSavedProviderKey(provider));
    setSavedFlag(false);
  }, [provider, open]);

  if (!open) return null;

  const envConfigured =
    provider === 'replicate'
      ? cloudStatus.replicateConfigured
      : cloudStatus.falConfigured;
  const savedKey = getSavedProviderKey(provider);
  const isCloudReady = envConfigured || Boolean(savedKey);

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    saveProviderKey(provider, keyInput.trim());
    setSavedFlag(true);
    onKeyChanged();
    setTimeout(() => setSavedFlag(false), 1800);
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <div
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Enhancement Settings"
      >
        <div className="drawer-header">
          <div>
            <h2>Enhancement Settings</h2>
            <p>Optional power controls — hidden to keep the studio 1-click clean.</p>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close settings">
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {/* Engine Mode */}
          <div className="drawer-section">
            <div className="drawer-label">ENHANCEMENT ENGINE</div>
            <div className="segmented-control">
              <button
                type="button"
                className={`seg-btn ${enginePref === 'auto' ? 'active' : ''}`}
                onClick={() => onEnginePrefChange('auto')}
              >
                Auto
              </button>
              <button
                type="button"
                className={`seg-btn ${enginePref === 'local' ? 'active' : ''}`}
                onClick={() => onEnginePrefChange('local')}
              >
                Instant GPU
              </button>
              <button
                type="button"
                className={`seg-btn ${enginePref === 'cloud' ? 'active' : ''}`}
                onClick={() => onEnginePrefChange('cloud')}
              >
                Cloud Pro AI
              </button>
            </div>
            <p className="drawer-help">
              {enginePref === 'auto'
                ? isCloudReady
                  ? 'Uses Cloud Pro AI automatically when connected.'
                  : 'Uses free Instant WebGL2 GPU (~15ms). Add a key below to unlock Cloud Pro AI (Topaz / SeedVR2).'
                : enginePref === 'local'
                  ? 'Always runs free 15ms WebGL2 Deconvolution + FSR HD locally.'
                  : 'Always uses Cloud Pro AI (Replicate / fal.ai) for Remini-grade face recovery.'}
            </p>
          </div>

          {/* Cloud Pro AI Key & Model */}
          <div className="drawer-section">
            <div className="drawer-label-row">
              <span className="drawer-label">
                <Cloud size={12} /> CLOUD PRO AI (REMINI / TOPAZ GRADE)
              </span>
              <span className={`drawer-pill ${isCloudReady ? 'ready' : ''}`}>
                {envConfigured ? 'Env Ready' : savedKey ? 'Connected' : 'Optional'}
              </span>
            </div>

            <div className="provider-pills" style={{ width: '100%' }}>
              <button
                type="button"
                style={{ flex: 1 }}
                className={`provider-pill ${provider === 'replicate' ? 'active' : ''}`}
                onClick={() => onProviderChange('replicate')}
              >
                Replicate
              </button>
              <button
                type="button"
                style={{ flex: 1 }}
                className={`provider-pill ${provider === 'fal' ? 'active' : ''}`}
                onClick={() => onProviderChange('fal')}
              >
                fal.ai
              </button>
            </div>

            <form className="key-form" style={{ borderTop: 'none', paddingTop: 2 }} onSubmit={handleSaveKey}>
              <div className="key-form-row">
                <input
                  type="password"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder={
                    provider === 'replicate'
                      ? 'r8_... (Replicate API token)'
                      : 'key_id:key_secret (fal.ai key)'
                  }
                  className="key-input"
                  autoComplete="off"
                />
                <button type="submit" className="key-save-btn">
                  {savedFlag ? 'Saved' : 'Save'}
                </button>
              </div>
              <div className="key-links">
                <a
                  href={
                    provider === 'replicate'
                      ? 'https://replicate.com/account/api-tokens'
                      : 'https://fal.ai/dashboard/keys'
                  }
                  target="_blank"
                  rel="noreferrer"
                >
                  <KeyRound size={11} />
                  <span>Get {provider === 'replicate' ? 'Replicate' : 'fal.ai'} API key</span>
                  <ExternalLink size={11} />
                </a>
                <span className="key-hint">Stored locally</span>
              </div>
            </form>

            <div className="drawer-model-grid">
              {CLOUD_MODELS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className={`drawer-model-btn ${cloudModel === opt.id ? 'active' : ''}`}
                  onClick={() => onCloudModelChange(opt.id)}
                >
                  <div className="drawer-model-top">
                    <span>{opt.nameByProvider[provider]}</span>
                    <span className="remini-badge">{opt.badge}</span>
                  </div>
                  <span className="drawer-model-sub">
                    {opt.detailsByProvider[provider]}
                  </span>
                </button>
              ))}
            </div>

            <div className="drawer-slider-block">
              <div className="field-row">
                <span className="field-label">Face Identity Fidelity</span>
                <span className="mono-value">{Math.round(fidelity * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={1}
                step={0.05}
                value={fidelity}
                onChange={(e) => onFidelityChange(parseFloat(e.target.value))}
                className="studio-slider remini-slider"
              />
            </div>
          </div>

          {/* Instant GPU Style */}
          <div className="drawer-section">
            <div className="drawer-label">
              <Zap size={12} /> INSTANT GPU STYLE (NO KEY NEEDED)
            </div>
            <div className="drawer-chip-row">
              {INSTANT_MODES.filter((m) => m.id !== 'original').map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className={`drawer-chip ${localMode === m.id ? 'active' : ''}`}
                  onClick={() => onLocalModeChange(m.id)}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </div>

          {/* Resolution & Download Format */}
          <div className="drawer-section">
            <div className="drawer-label">
              <Sparkles size={12} /> OUTPUT QUALITY
            </div>
            <div className="drawer-two-col">
              <div>
                <div className="drawer-sub-label">Upscale</div>
                <div className="segmented-control" style={{ gridTemplateColumns: '1fr 1fr' }}>
                  <button
                    type="button"
                    className={`seg-btn ${upscale === 2 ? 'active' : ''}`}
                    onClick={() => onUpscaleChange(2)}
                  >
                    2× HD
                  </button>
                  <button
                    type="button"
                    className={`seg-btn ${upscale === 4 ? 'active' : ''}`}
                    onClick={() => onUpscaleChange(4)}
                  >
                    4× Ultra
                  </button>
                </div>
              </div>
              <div>
                <div className="drawer-sub-label">Download Format</div>
                <div className="segmented-control">
                  {(
                    [
                      { v: 'image/jpeg', l: 'JPG' },
                      { v: 'image/png', l: 'PNG' },
                      { v: 'image/webp', l: 'WebP' },
                    ] as { v: ExportFormat; l: string }[]
                  ).map((f) => (
                    <button
                      key={f.v}
                      type="button"
                      className={`seg-btn ${exportFormat === f.v ? 'active' : ''}`}
                      onClick={() => onExportFormatChange(f.v)}
                    >
                      {f.l}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
