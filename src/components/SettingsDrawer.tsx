import React, { useEffect, useId, useRef, useState } from 'react';
import { Cloud, ExternalLink, KeyRound, SlidersHorizontal, X, Zap } from 'lucide-react';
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

export type EnginePreference = 'auto' | 'ai' | 'local' | 'cloud';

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
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const apiKeyInputId = useId();
  const fidelityId = useId();

  const [keyInput, setKeyInput] = useState(() => getSavedProviderKey(provider));
  const [savedFlag, setSavedFlag] = useState(false);

  useEffect(() => {
    setKeyInput(getSavedProviderKey(provider));
    setSavedFlag(false);
  }, [provider, open]);

  // Sync native <dialog> showModal / close so Escape key, focus trap, and backdrop work natively
  useEffect(() => {
    const dlg = dialogRef.current;
    if (!dlg) return;
    if (open && !dlg.open) {
      dlg.showModal();
    } else if (!open && dlg.open) {
      dlg.close();
    }
  }, [open]);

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
    <dialog
      ref={dialogRef}
      className="settings-dialog"
      aria-labelledby="settings-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onMouseDown={(e) => {
        // Native backdrop click closes the sheet cleanly without a clickable wrapper div
        if (e.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className="drawer-panel">
        <div className="drawer-header">
          <div>
            <h2 id="settings-dialog-title">Settings</h2>
            <p>Engine, Cloud Pro AI key, upscale size, and export format.</p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close settings"
          >
            <X size={18} />
          </button>
        </div>

        <div className="drawer-body">
          {/* Engine Mode */}
          <section className="drawer-section">
            <h3 className="drawer-heading">Enhancement engine</h3>
            <div className="segmented-control" role="group" aria-label="Enhancement engine">
              <button
                type="button"
                aria-pressed={enginePref === 'auto' || enginePref === 'ai'}
                className={`seg-btn ${enginePref === 'auto' || enginePref === 'ai' ? 'active' : ''}`}
                onClick={() => onEnginePrefChange('auto')}
              >
                AI Face + HD
              </button>
              <button
                type="button"
                aria-pressed={enginePref === 'local'}
                className={`seg-btn ${enginePref === 'local' ? 'active' : ''}`}
                onClick={() => onEnginePrefChange('local')}
              >
                Fast WebGL2
              </button>
              <button
                type="button"
                aria-pressed={enginePref === 'cloud'}
                className={`seg-btn ${enginePref === 'cloud' ? 'active' : ''}`}
                onClick={() => onEnginePrefChange('cloud')}
              >
                Cloud Pro AI
              </button>
            </div>
            <p className="drawer-help">
              {enginePref === 'auto' || enginePref === 'ai'
                ? isCloudReady
                  ? 'Uses Cloud Pro AI when connected, or in-browser GFPGAN v1.4 + Real-ESRGAN v3.'
                  : 'Runs Real-ESRGAN v3 + GFPGAN v1.4 Face AI + StableSR Wavelet brightness lock directly in your browser (models cached once).'
                : enginePref === 'local'
                  ? 'Instant sub-second WebGL2 GPU denoise + Neural CNN without downloading large face models.'
                  : 'Always uses Replicate or fal.ai for Topaz, Crystal, SeedVR2, or CodeFormer.'}
            </p>
          </section>

          {/* Cloud Pro AI Key & Model */}
          <section className="drawer-section">
            <div className="drawer-label-row">
              <h3 className="drawer-heading">
                <Cloud size={14} aria-hidden="true" />
                <span>Cloud Pro AI</span>
              </h3>
              <span className={`drawer-pill ${isCloudReady ? 'ready' : ''}`}>
                {envConfigured ? 'From .env' : savedKey ? 'Key saved' : 'Not configured'}
              </span>
            </div>

            <div className="provider-pills" role="group" aria-label="Cloud provider">
              <button
                type="button"
                aria-pressed={provider === 'replicate'}
                className={`provider-pill ${provider === 'replicate' ? 'active' : ''}`}
                onClick={() => onProviderChange('replicate')}
              >
                Replicate
              </button>
              <button
                type="button"
                aria-pressed={provider === 'fal'}
                className={`provider-pill ${provider === 'fal' ? 'active' : ''}`}
                onClick={() => onProviderChange('fal')}
              >
                fal.ai
              </button>
            </div>

            <form className="key-form" onSubmit={handleSaveKey}>
              <label htmlFor={apiKeyInputId} className="field-label">
                {provider === 'replicate' ? 'Replicate API token' : 'fal.ai API key'}
              </label>
              <div className="key-form-row">
                <input
                  id={apiKeyInputId}
                  type="password"
                  value={keyInput}
                  onChange={(e) => setKeyInput(e.target.value)}
                  placeholder={
                    provider === 'replicate' ? 'r8_...' : 'key_id:key_secret'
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
                  <KeyRound size={12} aria-hidden="true" />
                  <span>
                    Get {provider === 'replicate' ? 'Replicate' : 'fal.ai'} key
                  </span>
                  <ExternalLink size={11} aria-hidden="true" />
                </a>
                <span className="key-hint">Saved in browser storage</span>
              </div>
            </form>

            <div className="drawer-model-grid">
              {CLOUD_MODELS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={cloudModel === opt.id}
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
                <label htmlFor={fidelityId} className="field-label">
                  Face identity fidelity
                </label>
                <span className="mono-value">{Math.round(fidelity * 100)}%</span>
              </div>
              <input
                id={fidelityId}
                type="range"
                min={0.2}
                max={1}
                step={0.05}
                value={fidelity}
                onChange={(e) => onFidelityChange(parseFloat(e.target.value))}
                className="studio-slider"
              />
            </div>
          </section>

          {/* Local GPU Style */}
          <section className="drawer-section">
            <h3 className="drawer-heading">
              <Zap size={14} aria-hidden="true" />
              <span>Local GPU look</span>
            </h3>
            <div className="drawer-chip-row" role="group" aria-label="Local GPU look">
              {INSTANT_MODES.filter((m) => m.id !== 'original').map((m) => (
                <button
                  key={m.id}
                  type="button"
                  aria-pressed={localMode === m.id}
                  className={`drawer-chip ${localMode === m.id ? 'active' : ''}`}
                  onClick={() => onLocalModeChange(m.id)}
                >
                  {m.name}
                </button>
              ))}
            </div>
          </section>

          {/* Output Scale & Download Format */}
          <section className="drawer-section">
            <h3 className="drawer-heading">
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span>Output</span>
            </h3>
            <div className="drawer-two-col">
              <div>
                <div className="drawer-sub-label">Upscale factor</div>
                <div
                  className="segmented-control segmented-2"
                  role="group"
                  aria-label="Upscale factor"
                >
                  <button
                    type="button"
                    aria-pressed={upscale === 2}
                    className={`seg-btn ${upscale === 2 ? 'active' : ''}`}
                    onClick={() => onUpscaleChange(2)}
                  >
                    2× HD
                  </button>
                  <button
                    type="button"
                    aria-pressed={upscale === 4}
                    className={`seg-btn ${upscale === 4 ? 'active' : ''}`}
                    onClick={() => onUpscaleChange(4)}
                  >
                    4× Ultra
                  </button>
                </div>
              </div>
              <div>
                <div className="drawer-sub-label">File format</div>
                <div
                  className="segmented-control"
                  role="group"
                  aria-label="Download format"
                >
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
                      aria-pressed={exportFormat === f.v}
                      className={`seg-btn ${exportFormat === f.v ? 'active' : ''}`}
                      onClick={() => onExportFormatChange(f.v)}
                    >
                      {f.l}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </dialog>
  );
};
