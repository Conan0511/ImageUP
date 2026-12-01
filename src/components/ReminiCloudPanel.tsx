import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Cloud,
  ExternalLink,
  KeyRound,
  Loader2,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  CLOUD_MODELS,
  CloudEnhanceOutput,
  CloudModelPreset,
  CloudProvider,
  CloudStatus,
  getSavedProviderKey,
  saveProviderKey,
} from '../engine/cloud/cloudClient';

interface ReminiCloudPanelProps {
  sourceWidth: number;
  sourceHeight: number;
  cloudStatus: CloudStatus;
  provider: CloudProvider;
  model: CloudModelPreset;
  fidelity: number;
  upscale: 2 | 4;
  faceEnhance: boolean;
  backgroundEnhance: boolean;
  isRunning: boolean;
  elapsedSec: number;
  cloudResult: CloudEnhanceOutput | null;
  cloudEnabled: boolean;
  error: string | null;
  onProviderChange: (p: CloudProvider) => void;
  onModelChange: (m: CloudModelPreset) => void;
  onFidelityChange: (v: number) => void;
  onUpscaleChange: (u: 2 | 4) => void;
  onFaceEnhanceChange: (b: boolean) => void;
  onBackgroundEnhanceChange: (b: boolean) => void;
  onRunRestore: (apiKeyOverride?: string) => void;
  onCancel: () => void;
  onToggleEnabled: (enabled: boolean) => void;
  onClearResult: () => void;
}

export const ReminiCloudPanel: React.FC<ReminiCloudPanelProps> = ({
  sourceWidth,
  sourceHeight,
  cloudStatus,
  provider,
  model,
  fidelity,
  upscale,
  faceEnhance,
  backgroundEnhance,
  isRunning,
  elapsedSec,
  cloudResult,
  cloudEnabled,
  error,
  onProviderChange,
  onModelChange,
  onFidelityChange,
  onUpscaleChange,
  onFaceEnhanceChange,
  onBackgroundEnhanceChange,
  onRunRestore,
  onCancel,
  onToggleEnabled,
  onClearResult,
}) => {
  const [savedKey, setSavedKey] = useState<string>(() => getSavedProviderKey(provider));
  const [keyInput, setKeyInput] = useState<string>(() => getSavedProviderKey(provider));
  const [showKeyForm, setShowKeyForm] = useState<boolean>(false);

  useEffect(() => {
    const existing = getSavedProviderKey(provider);
    setSavedKey(existing);
    setKeyInput(existing);
  }, [provider]);

  const envConfigured =
    provider === 'replicate'
      ? cloudStatus.replicateConfigured
      : cloudStatus.falConfigured;
  const isConnected = envConfigured || Boolean(savedKey);

  const selectedModelDef =
    CLOUD_MODELS.find((m) => m.id === model) ?? CLOUD_MODELS[0];

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = keyInput.trim();
    saveProviderKey(provider, cleaned);
    setSavedKey(cleaned);
    if (cleaned) setShowKeyForm(false);
  };

  const outW = Math.min(4096, sourceWidth * upscale);
  const outH = Math.min(4096, sourceHeight * upscale);

  return (
    <div className="remini-panel">
      {/* Cloud Provider Switch + Connection Status */}
      <div className="cloud-header-card">
        <div className="cloud-provider-row">
          <div className="provider-pills">
            <button
              type="button"
              className={`provider-pill ${provider === 'replicate' ? 'active' : ''}`}
              onClick={() => onProviderChange('replicate')}
              disabled={isRunning}
            >
              Replicate
            </button>
            <button
              type="button"
              className={`provider-pill ${provider === 'fal' ? 'active' : ''}`}
              onClick={() => onProviderChange('fal')}
              disabled={isRunning}
            >
              fal.ai
            </button>
          </div>
          <button
            type="button"
            className={`key-status-btn ${isConnected ? 'connected' : ''}`}
            onClick={() => setShowKeyForm((v) => !v)}
            title="Configure Cloud GPU API key"
          >
            <KeyRound size={12} />
            <span>
              {envConfigured
                ? 'Env Ready'
                : savedKey
                  ? 'Key Saved'
                  : 'Add Key'}
            </span>
          </button>
        </div>

        <div className="cloud-status-line">
          <span
            className={`status-dot ${isConnected ? 'dot-ready' : 'dot-warn'}`}
          />
          <span>
            {isConnected
              ? `Cloud GPU Ready (${provider === 'replicate' ? 'Replicate' : 'fal.ai'} · ~2–5s)`
              : `Connect ${provider === 'replicate' ? 'Replicate' : 'fal.ai'} key for Topaz / SeedVR2 / Crystal AI`}
          </span>
        </div>

        {(showKeyForm || !isConnected) && (
          <form className="key-form" onSubmit={handleSaveKey}>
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
                Save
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
                <span>
                  Get {provider === 'replicate' ? 'Replicate' : 'fal.ai'} key
                </span>
                <ExternalLink size={11} />
              </a>
              <span className="key-hint">Or set in local .env</span>
            </div>
          </form>
        )}
      </div>

      {/* Active Cloud Restoration Result Card */}
      {cloudResult && !isRunning && (
        <div className={`ai-result-card remini-result-card ${cloudEnabled ? 'active' : 'muted'}`}>
          <div className="ai-result-top">
            <div className="ai-result-title">
              <CheckCircle2 size={15} className="remini-check" />
              <span>{cloudResult.modelName}</span>
            </div>
            <input
              type="checkbox"
              checked={cloudEnabled}
              onChange={(e) => onToggleEnabled(e.target.checked)}
              className="toggle-switch"
              title="Toggle Cloud AI layer on/off"
            />
          </div>
          <div className="ai-result-meta">
            <span>
              {sourceWidth}×{sourceHeight} → <strong>{cloudResult.width}×{cloudResult.height}</strong>
            </span>
            <span>
              {cloudResult.provider.toUpperCase()} · {(cloudResult.durationMs / 1000).toFixed(1)}s
            </span>
          </div>
          <div className="ai-result-actions">
            <span className="ai-result-hint">
              Drag the split slider to inspect restored detail
            </span>
            <button
              type="button"
              className="ai-clear-btn"
              onClick={onClearResult}
            >
              <Trash2 size={12} />
              <span>Clear</span>
            </button>
          </div>
        </div>
      )}

      {/* 2025-2026 State-of-the-Art Restoration Models */}
      <div>
        <div className="section-label" style={{ marginBottom: 8 }}>
          2026 PRO AI MODELS (REMINI / CITRUS GRADE)
        </div>
        <div className="ai-model-list">
          {CLOUD_MODELS.map((opt) => {
            const selected = opt.id === model;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={isRunning}
                className={`ai-model-card remini-model-card ${selected ? 'selected' : ''}`}
                onClick={() => onModelChange(opt.id)}
              >
                <div className="ai-model-head">
                  <span className="ai-model-name">
                    {opt.nameByProvider[provider]}
                  </span>
                  <span className="remini-badge">{opt.badge}</span>
                </div>
                <p className="ai-model-desc">{opt.detailsByProvider[provider]}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fidelity vs Creativity Slider */}
      {selectedModelDef.supportsFidelity && (
        <div className="strength-card">
          <div className="field-row">
            <span className="strength-label">Face Identity Fidelity</span>
            <span className="mono-value">{Math.round(fidelity * 100)}%</span>
          </div>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={fidelity}
            disabled={isRunning}
            onChange={(e) => onFidelityChange(parseFloat(e.target.value))}
            onDoubleClick={() => onFidelityChange(0.75)}
            className="studio-slider remini-slider"
            aria-label="Face Identity Fidelity"
          />
          <div className="fidelity-labels">
            <span>More Detail</span>
            <span>Natural (75%)</span>
            <span>Exact Match</span>
          </div>
        </div>
      )}

      {/* Resolution + Face/Background Toggles */}
      {(selectedModelDef.supportsUpscale ||
        selectedModelDef.supportsFaceToggle ||
        selectedModelDef.supportsBackgroundToggle) && (
        <div className="remini-options-card">
          {selectedModelDef.supportsUpscale && (
            <>
              <div className="field-row" style={{ marginBottom: 8 }}>
                <span className="strength-label">Output Resolution</span>
                <span className="mono-value">
                  {outW} × {outH} px
                </span>
              </div>
              <div className="resolution-grid">
                <button
                  type="button"
                  disabled={isRunning}
                  className={`ai-scale-btn remini-scale ${upscale === 2 ? 'active' : ''}`}
                  onClick={() => onUpscaleChange(2)}
                >
                  <span className="ai-scale-title">2× HD</span>
                  <span className="ai-scale-sub">Fastest</span>
                </button>
                <button
                  type="button"
                  disabled={isRunning}
                  className={`ai-scale-btn remini-scale ${upscale === 4 ? 'active' : ''}`}
                  onClick={() => onUpscaleChange(4)}
                >
                  <span className="ai-scale-title">4× Ultra HD</span>
                  <span className="ai-scale-sub">Max crispness</span>
                </button>
              </div>
            </>
          )}

          {selectedModelDef.supportsFaceToggle && (
            <label className="bg-enhance-row">
              <span>Dedicated Face Recovery (Natural Skin)</span>
              <input
                type="checkbox"
                checked={faceEnhance}
                disabled={isRunning}
                onChange={(e) => onFaceEnhanceChange(e.target.checked)}
                className="toggle-switch"
              />
            </label>
          )}

          {selectedModelDef.supportsBackgroundToggle && (
            <label className="bg-enhance-row">
              <span>Enhance Background (Real-ESRGAN)</span>
              <input
                type="checkbox"
                checked={backgroundEnhance}
                disabled={isRunning}
                onChange={(e) => onBackgroundEnhanceChange(e.target.checked)}
                className="toggle-switch"
              />
            </label>
          )}
        </div>
      )}

      {/* Primary Remini Restore CTA */}
      {isRunning ? (
        <div className="ai-progress-card remini-progress-card">
          <div className="ai-progress-head">
            <span className="ai-progress-status">
              <Loader2 size={14} className="spin-icon remini-spin" />
              <span>
                Running {selectedModelDef.nameByProvider[provider]}…
              </span>
            </span>
            <span className="mono-value">{elapsedSec.toFixed(1)}s</span>
          </div>
          <div className="ai-progress-track">
            <div className="remini-indeterminate-bar" />
          </div>
          <div className="ai-progress-foot">
            <span>{provider === 'replicate' ? 'Replicate' : 'fal.ai'} Cloud GPU</span>
            <button type="button" className="ai-cancel-btn" onClick={onCancel}>
              <XCircle size={13} />
              <span>Cancel</span>
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          className="remini-run-btn"
          onClick={() => {
            if (!isConnected) {
              setShowKeyForm(true);
              return;
            }
            onRunRestore(savedKey || undefined);
          }}
        >
          <Sparkles size={15} />
          <span>
            {cloudResult
              ? `Re-Run ${selectedModelDef.nameByProvider[provider]}`
              : `Enhance with ${selectedModelDef.nameByProvider[provider]}`}
          </span>
        </button>
      )}

      {error && <div className="export-error">{error}</div>}

      <div className="ai-footnote">
        <Cloud size={13} />
        <span>
          Uses <strong>Topaz Photo AI</strong>, <strong>Crystal / SeedVR2 Diffusion</strong>, <strong>Recraft Crisp</strong> &amp; <strong>CodeFormer</strong> — the exact modern models that match or beat Remini &amp; Citrus.
        </span>
      </div>
    </div>
  );
};
