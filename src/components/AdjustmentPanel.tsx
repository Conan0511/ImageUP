import React, { useState } from 'react';
import { ChevronDown, ChevronRight, RotateCcw } from 'lucide-react';
import { DEFAULT_SETTINGS, EnhancementSettings } from '../engine/types';

interface SliderDef {
  key: Exclude<keyof EnhancementSettings, 'monochrome'>;
  label: string;
  min: number;
  max: number;
}

interface SliderGroup {
  id: string;
  title: string;
  sliders: SliderDef[];
}

const SLIDER_GROUPS: SliderGroup[] = [
  {
    id: 'light',
    title: 'Light & Tone',
    sliders: [
      { key: 'exposure', label: 'Exposure', min: -100, max: 100 },
      { key: 'contrast', label: 'Contrast', min: -100, max: 100 },
      { key: 'highlights', label: 'Highlights', min: -100, max: 100 },
      { key: 'shadows', label: 'Shadows', min: -100, max: 100 },
      { key: 'whites', label: 'Whites', min: -100, max: 100 },
      { key: 'blacks', label: 'Blacks', min: -100, max: 100 },
    ],
  },
  {
    id: 'color',
    title: 'Color',
    sliders: [
      { key: 'temperature', label: 'Warmth', min: -100, max: 100 },
      { key: 'tint', label: 'Tint', min: -100, max: 100 },
      { key: 'vibrance', label: 'Vibrance', min: -100, max: 100 },
      { key: 'saturation', label: 'Saturation', min: -100, max: 100 },
    ],
  },
  {
    id: 'detail',
    title: 'Detail & Crispness',
    sliders: [
      { key: 'clarity', label: 'Clarity', min: 0, max: 100 },
      { key: 'sharpen', label: 'Sharpen', min: 0, max: 100 },
      { key: 'denoise', label: 'Denoise', min: 0, max: 100 },
    ],
  },
  {
    id: 'finish',
    title: 'Atmosphere',
    sliders: [
      { key: 'vignette', label: 'Vignette', min: 0, max: 100 },
      { key: 'fade', label: 'Film Fade', min: 0, max: 100 },
    ],
  },
];

interface AdjustmentPanelProps {
  settings: EnhancementSettings;
  onChange: (next: EnhancementSettings, commitHistory?: boolean) => void;
}

export const AdjustmentPanel: React.FC<AdjustmentPanelProps> = ({
  settings,
  onChange,
}) => {
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    light: true,
    color: true,
    detail: true,
    finish: false,
  });

  const toggleGroup = (id: string) => {
    setOpenGroups((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const updateKey = (
    key: Exclude<keyof EnhancementSettings, 'monochrome'>,
    value: number,
    commit = false
  ) => {
    onChange({ ...settings, [key]: value }, commit);
  };

  const resetGroup = (group: SliderGroup) => {
    const next = { ...settings };
    for (const s of group.sliders) {
      next[s.key] = DEFAULT_SETTINGS[s.key];
    }
    if (group.id === 'color') {
      next.monochrome = false;
    }
    onChange(next, true);
  };

  const isGroupDirty = (group: SliderGroup) =>
    group.sliders.some((s) => settings[s.key] !== DEFAULT_SETTINGS[s.key]) ||
    (group.id === 'color' && settings.monochrome);

  return (
    <div className="adjustments-panel">
      <div className="adjust-hint">Double-click any slider to reset it to 0</div>

      {SLIDER_GROUPS.map((group) => {
        const isOpen = !!openGroups[group.id];
        const dirty = isGroupDirty(group);

        return (
          <div key={group.id} className="adjust-group">
            <div className="adjust-group-header">
              <button
                type="button"
                className="group-toggle-btn"
                onClick={() => toggleGroup(group.id)}
              >
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                <span>{group.title}</span>
                {dirty && <span className="dirty-dot" />}
              </button>
              {dirty && (
                <button
                  type="button"
                  className="group-reset-btn"
                  onClick={() => resetGroup(group)}
                  title={`Reset ${group.title}`}
                >
                  <RotateCcw size={12} />
                </button>
              )}
            </div>

            {isOpen && (
              <div className="adjust-group-body">
                {group.id === 'color' && (
                  <label className="mono-toggle-row">
                    <span>Black &amp; White</span>
                    <input
                      type="checkbox"
                      checked={settings.monochrome}
                      onChange={(e) =>
                        onChange({ ...settings, monochrome: e.target.checked }, true)
                      }
                      className="toggle-switch"
                    />
                  </label>
                )}

                {group.sliders.map((slider) => {
                  const val = settings[slider.key];
                  const isBipolar = slider.min < 0;
                  const pct = ((val - slider.min) / (slider.max - slider.min)) * 100;
                  const fillStyle: React.CSSProperties = isBipolar
                    ? {
                        left: `${Math.min(50, pct)}%`,
                        width: `${Math.abs(pct - 50)}%`,
                      }
                    : {
                        left: '0%',
                        width: `${pct}%`,
                      };

                  return (
                    <div key={slider.key} className="slider-row">
                      <div className="slider-meta">
                        <span className="slider-label">{slider.label}</span>
                        <span
                          className={`slider-val ${val !== 0 ? 'changed' : ''}`}
                          onClick={() => updateKey(slider.key, 0, true)}
                          title="Click to reset"
                        >
                          {val > 0 ? `+${val}` : val}
                        </span>
                      </div>
                      <div className="slider-track-wrap">
                        <div className="slider-track-bg">
                          {isBipolar && <div className="slider-center-tick" />}
                          <div className="slider-track-fill" style={fillStyle} />
                        </div>
                        <input
                          type="range"
                          min={slider.min}
                          max={slider.max}
                          step={1}
                          value={val}
                          onChange={(e) =>
                            updateKey(slider.key, parseInt(e.target.value, 10), false)
                          }
                          onPointerUp={(e) =>
                            updateKey(
                              slider.key,
                              parseInt((e.target as HTMLInputElement).value, 10),
                              true
                            )
                          }
                          onDoubleClick={() => updateKey(slider.key, 0, true)}
                          className="studio-slider-overlay"
                          aria-label={slider.label}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
