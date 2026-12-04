/**
 * @file src/pages/AiReels/components/ReelStyleSettingsCard.jsx
 * @description Animation mode selector, visual theme / diorama picker, voice presets, and watermark toggles.
 */
import React from 'react';
import { AtSign, Box, Layers, Mic, Palette, Terminal } from 'lucide-react';

const ANIMATION_MODES = [
  {
    id: 'tech_explainer',
    label: '2D Card Explainer',
    description: 'Stacked UI cards, flowcharts & tables · Fast render',
    Icon: Layers,
    badge: null,
  },
  {
    id: 'isometric_3d',
    label: '3D Isometric',
    description: 'Low-poly 3D stage, moving packets & floating HUD',
    Icon: Box,
    badge: '3D WORLD',
  },
  {
    id: 'code_challenge',
    label: 'Code Challenge',
    description: 'Dark IDE code snippet, A/B/C/D cards & 3s countdown',
    Icon: Terminal,
    badge: 'VIRAL QUIZ',
  },
];

function SwatchThemeCard({ item, active, disabled, onSelect }) {
  const swatches =
    Array.isArray(item.swatches) && item.swatches.length > 0
      ? item.swatches
      : [item.bg, item.accentPrimary, item.accentSecondary];

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onSelect(item.id)}
      className={`text-left p-3.5 rounded-card border transition-all cursor-pointer flex flex-col justify-start gap-2 ${
        active ? 'border-brass bg-brass/10' : 'border-rule bg-paper hover:border-rule2'
      }`}
    >
      <div className="flex items-center gap-1.5">
        {swatches.map((hex, idx) => (
          <span
            key={idx}
            className="w-4 h-4 rounded-full"
            style={{
              backgroundColor: hex,
              border: '1px solid rgba(255, 255, 255, 0.35)',
            }}
          />
        ))}
      </div>
      <div>
        <p className="text-xs font-medium text-ink">{item.label}</p>
        <p className="text-[11px] text-muted leading-snug">{item.subtitle}</p>
      </div>
    </button>
  );
}

export function ReelStyleSettingsCard({
  mode,
  onModeChange,
  visualStyle,
  onVisualStyleChange,
  dioramaEnvironment,
  onDioramaEnvironmentChange,
  styles,
  dioramaEnvironments,
  voiceName,
  onVoiceNameChange,
  voiceStyle,
  onVoiceStyleChange,
  voices,
  voiceStyles,
  brandHandle,
  onBrandHandleChange,
  defaultBrandHandle,
  captions,
  onCaptionsChange,
  showProgressBar,
  onShowProgressBarChange,
  isRunning,
}) {
  const themeHeading =
    mode === 'isometric_3d'
      ? 'Diorama Environment (3D Three.js Stage)'
      : mode === 'code_challenge'
        ? 'Studio Theme (Fixed Dark IDE Palette)'
        : 'Visual Theme (100% Free · Remotion)';

  return (
    <>
      {/* Reel Animation Style */}
      <div className="card p-5 space-y-3.5">
        <span className="eyebrow flex items-center gap-1.5">
          <Box size={12} className="text-brass" />
          Reel Animation Style (100% Free)
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {ANIMATION_MODES.map(({ id, label, description, Icon, badge }) => (
            <button
              key={id}
              type="button"
              disabled={isRunning}
              onClick={() => onModeChange(id)}
              className={`text-left p-4 rounded-card border transition-all cursor-pointer flex flex-col justify-start gap-2 ${
                mode === id
                  ? 'border-brass bg-brass/10'
                  : 'border-rule bg-paper hover:border-rule2'
              }`}
            >
              <div className="flex items-start justify-between gap-2 min-h-[22px]">
                <span className="text-xs font-semibold text-ink flex items-center gap-1.5 leading-snug">
                  <Icon size={13} className="text-brass shrink-0" />
                  {label}
                </span>
                {badge && (
                  <span className="badge-brass text-[9px] py-0.5 px-1.5 whitespace-nowrap shrink-0">
                    {badge}
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted leading-relaxed">{description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Theme, Voice & Watermark */}
      <div className="card p-5 space-y-5">
        <span className="eyebrow flex items-center gap-1.5">
          <Palette size={12} className="text-brass" />
          {themeHeading}
        </span>

        {mode === 'code_challenge' ? (
          <div className="p-3.5 rounded-card border border-rule bg-paper flex items-center gap-3">
            <div className="flex items-center gap-1.5 shrink-0">
              {['#0D0F14', '#161922', '#F97316'].map((hex) => (
                <span
                  key={hex}
                  className="w-4 h-4 rounded-full border border-white/30"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
            <div>
              <p className="text-xs font-medium text-ink">Obsidian Dark IDE Studio</p>
              <p className="text-[11px] text-muted leading-snug">
                Deep #0D0F14 canvas · Syntax-highlighted card & neutral A/B/C/D options
              </p>
            </div>
          </div>
        ) : (
          <div
            className={`grid grid-cols-1 gap-3 ${
              mode === 'isometric_3d' ? 'sm:grid-cols-3' : 'sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {(mode === 'isometric_3d' ? dioramaEnvironments : styles).map((item) => (
              <SwatchThemeCard
                key={item.id}
                item={item}
                active={
                  mode === 'isometric_3d'
                    ? dioramaEnvironment === item.id
                    : visualStyle === item.id
                }
                disabled={isRunning}
                onSelect={
                  mode === 'isometric_3d' ? onDioramaEnvironmentChange : onVisualStyleChange
                }
              />
            ))}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-rule">
          <div>
            <label className="flex items-center gap-1.5 text-[11px] text-muted mb-1.5">
              <Mic size={11} className="text-brass" />
              <span>AI Voice (Gemini TTS + Edge Fallback)</span>
            </label>
            <select
              value={voiceName}
              onChange={(e) => onVoiceNameChange(e.target.value)}
              disabled={isRunning}
              className="input-field text-xs py-2.5"
            >
              {voices.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.label}
                </option>
              ))}
            </select>
            <p className="text-[10.5px] text-muted mt-1.5">
              Primary: Gemini Studio TTS (1 batch call/reel) · Auto fallback: Free Edge TTS
            </p>
          </div>

          <div>
            <label className="block text-[11px] text-muted mb-1.5">delivery tone</label>
            <select
              value={voiceStyle}
              onChange={(e) => onVoiceStyleChange(e.target.value)}
              disabled={isRunning}
              className="input-field text-xs py-2.5"
            >
              {voiceStyles.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-4 border-t border-rule items-start">
          <div className="sm:col-span-6">
            <label className="flex items-center gap-1.5 text-[11px] text-muted mb-1.5">
              <AtSign size={11} className="text-brass" />
              <span>Instagram / Brand Watermark</span>
            </label>
            <input
              type="text"
              value={brandHandle}
              disabled={isRunning}
              onChange={(e) => onBrandHandleChange(e.target.value)}
              placeholder={defaultBrandHandle}
              maxLength={40}
              className="input-field text-xs font-mono py-2.5"
            />
            <p className="text-[10.5px] text-muted mt-1.5">
              Leave blank to use {defaultBrandHandle} (.env default)
            </p>
          </div>

          <div className="sm:col-span-6 flex flex-wrap items-center gap-5 sm:pt-7">
            <label className="flex items-center gap-2 text-xs text-ink2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={captions}
                disabled={isRunning}
                onChange={(e) => onCaptionsChange(e.target.checked)}
                className="w-4 h-4 accent-[var(--color-accent)] cursor-pointer"
              />
              word-sync captions
            </label>

            <label className="flex items-center gap-2 text-xs text-ink2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={showProgressBar}
                disabled={isRunning}
                onChange={(e) => onShowProgressBarChange(e.target.checked)}
                className="w-4 h-4 accent-[var(--color-accent)] cursor-pointer"
              />
              step progress bar
            </label>
          </div>
        </div>
      </div>
    </>
  );
}
