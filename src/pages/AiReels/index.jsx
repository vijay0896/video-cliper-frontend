/**
 * @file src/pages/AiReels/index.jsx
 * @description 100% Free-Tier Tech / System Design Explainer Reels Studio (Gemini Text + Edge Neural TTS + Remotion 30fps).
 */
import React from 'react';
import {
  Sparkles,
  Clapperboard,
  Wand2,
  Mic,
  Palette,
  Box,
  Layers,
  Loader2,
  Download,
  RotateCcw,
  Terminal,
  ChevronDown,
  Play,
  Edit3,
  CheckCircle2,
  AlertCircle,
  AtSign,
} from 'lucide-react';
import { useAiReelsStudio } from './hooks/useAiReelsStudio.js';
import { StoryboardEditor } from './components/StoryboardEditor.jsx';

const QUICK_TOPICS = [
  'How UPI works in 2 seconds',
  'Why Uber uses H3 hexagons',
  'How Redis handles 1M ops/sec',
  'How DNS resolves a URL in ms',
];

const DURATION_OPTIONS = [
  { value: 30, label: '30s' },
  { value: 45, label: '45s' },
  { value: 60, label: '60s' },
  { value: 90, label: '90s' },
  { value: 120, label: '120s' },
];


export default function AiReelsPage() {
  const {
    topic,
    setTopic,
    language,
    setLanguage,
    script,
    setScript,
    durationSeconds,
    setDurationSeconds,
    mode,
    setMode,
    visualStyle,
    setVisualStyle,
    dioramaEnvironment,
    setDioramaEnvironment,
    voiceName,
    setVoiceName,
    voiceStyle,
    setVoiceStyle,
    brandHandle,
    setBrandHandle,
    defaultBrandHandle,
    captions,
    setCaptions,
    showProgressBar,
    setShowProgressBar,
    hookText,
    scenes,
    setScenes,
    styles,
    dioramaEnvironments,
    voices,
    voiceStyles,
    wordCount,
    estSpokenSec,
    jobStatus,
    progress,
    logs,
    result,
    errorMsg,
    logsOpen,
    setLogsOpen,
    isWritingScript,
    isPlanning,
    isSubmittingReel,
    isRunning,
    finalVideoSrc,
    handleWriteScript,
    handleBuildStoryboard,
    handleSceneFieldEdit,
    handleMotionPlanEdit,
    handleDioramaPlanEdit,
    handleGenerateReel,
    handleReset,
  } = useAiReelsStudio();

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">03 · Script-to-Reel Studio</p>
          <h2 className="font-display lowercase text-2xl sm:text-3xl text-ink tracking-tight">
            create ai reels from script
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Topic ya script do — Gemini + Edge TTS + Remotion 100% free 9:16 animated tech reel bana dega.
          </p>
        </div>

        {(isRunning || jobStatus === 'completed' || jobStatus === 'failed') && (
          <button
            type="button"
            onClick={handleReset}
            className="btn-ghost text-xs py-2 px-4 self-start sm:self-auto cursor-pointer"
          >
            <RotateCcw size={14} />
            new reel
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Script, Visual Theme, Voice & Storyboard Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* AI Script Writer Card */}
          <div className="card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="eyebrow flex items-center gap-1.5">
                <Wand2 size={12} className="text-brass" />
                AI Script Writer (Optional)
              </span>
              <div className="flex items-center gap-1.5">
                {['hinglish', 'hindi', 'english'].map((lang) => (
                  <button
                    key={lang}
                    type="button"
                    disabled={isRunning}
                    onClick={() => setLanguage(lang)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-mono lowercase transition-colors cursor-pointer ${
                      language === lang
                        ? 'bg-brass/20 text-brass border border-brass/50'
                        : 'bg-paper3 text-muted hover:text-ink border border-rule'
                    }`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={topic}
                disabled={isRunning}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Topic daalo (e.g. How UPI works in 2 seconds, Why Uber uses H3 hexagons)..."
                className="input-field text-xs flex-1"
              />
              <button
                type="button"
                onClick={handleWriteScript}
                disabled={isWritingScript || isRunning}
                className="btn-quiet text-xs px-4 py-2.5 shrink-0 cursor-pointer border border-rule2 hover:border-brass"
              >
                {isWritingScript ? (
                  <Loader2 size={14} className="animate-spin" />
                ) : (
                  <Sparkles size={14} className="text-brass" />
                )}
                {isWritingScript ? 'writing...' : `write ${durationSeconds}s script`}
              </button>
            </div>

            {/* Quick-Fill Tech Topic Chips */}
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              {QUICK_TOPICS.map((item) => (
                <button
                  key={item}
                  type="button"
                  disabled={isRunning}
                  onClick={() => setTopic(item)}
                  className="text-[11px] text-muted hover:text-ink px-2.5 py-1 rounded-full bg-paper border border-rule hover:border-rule2 transition-colors cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          {/* Main Script Input & Target Duration */}
          <div className="card p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="eyebrow">Reel Voiceover Script</span>
              <span className="readout">
                {wordCount} words · ~{estSpokenSec}s spoken
              </span>
            </div>

            <textarea
              rows={5}
              value={script}
              onChange={(e) => {
                setScript(e.target.value);
                if (scenes.length > 0) setScenes([]);
              }}
              disabled={isRunning}
              placeholder="Apni 20s-120s tech explainer script yahan paste karein ya upar topic se AI script generate karwayein..."
              className="input-field text-sm leading-relaxed resize-y min-h-[120px]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-ink2">target duration</span>
              <div className="flex flex-wrap items-center gap-2">
                {DURATION_OPTIONS.map((opt) => {
                  const approxWords = Math.round(opt.value * 2.3);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={isRunning}
                      onClick={() => setDurationSeconds(opt.value)}
                      className={`px-3 py-1.5 rounded-input text-xs font-mono border transition-all cursor-pointer ${
                        durationSeconds === opt.value
                          ? 'border-brass bg-brass/15 text-ink'
                          : 'border-rule bg-paper text-muted hover:text-ink'
                      }`}
                    >
                      {opt.label}{' '}
                      <span className="text-[10px] opacity-70">(~{approxWords}w)</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Reel Animation Style (2D vs 3D Engine Mode Selector) */}
          <div className="card p-4 sm:p-5 space-y-3">
            <span className="eyebrow flex items-center gap-1.5">
              <Box size={12} className="text-brass" />
              Reel Animation Style (100% Free)
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                disabled={isRunning}
                onClick={() => setMode('tech_explainer')}
                className={`text-left p-3.5 rounded-card border transition-all cursor-pointer space-y-1.5 ${
                  mode === 'tech_explainer'
                    ? 'border-brass bg-brass/10'
                    : 'border-rule bg-paper hover:border-rule2'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink flex items-center gap-1.5">
                    <Layers size={13} className="text-brass" />
                    2D Card Explainer
                  </span>
                </div>
                <p className="text-[11px] text-muted leading-snug">
                  Stacked UI cards, flowcharts & tables · Fast render
                </p>
              </button>

              <button
                type="button"
                disabled={isRunning}
                onClick={() => setMode('isometric_3d')}
                className={`text-left p-3.5 rounded-card border transition-all cursor-pointer space-y-1.5 ${
                  mode === 'isometric_3d'
                    ? 'border-brass bg-brass/10'
                    : 'border-rule bg-paper hover:border-rule2'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink flex items-center gap-1.5">
                    <Box size={13} className="text-brass" />
                    3D Isometric Diorama
                  </span>
                  <span className="badge-brass text-[9.5px] py-0.5 px-1.5">NEW · 3D WORLD</span>
                </div>
                <p className="text-[11px] text-muted leading-snug">
                  Low-poly 3D stage, moving packets/buckets & floating HUD
                </p>
              </button>

              <button
                type="button"
                disabled={isRunning}
                onClick={() => setMode('code_challenge')}
                className={`text-left p-3.5 rounded-card border transition-all cursor-pointer space-y-1.5 ${
                  mode === 'code_challenge'
                    ? 'border-brass bg-brass/10'
                    : 'border-rule bg-paper hover:border-rule2'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink flex items-center gap-1.5">
                    <Terminal size={13} className="text-brass" />
                    Code Challenge Quiz
                  </span>
                  <span className="badge-brass text-[9.5px] py-0.5 px-1.5">VIRAL QUIZ</span>
                </div>
                <p className="text-[11px] text-muted leading-snug">
                  Dark code snippet, A/B/C/D options & 5s comment countdown
                </p>
              </button>
            </div>
          </div>

          {/* Visual Theme (2D) or Diorama Environment (3D) + AI Voice */}
          <div className="card p-4 sm:p-5 space-y-4">
            <span className="eyebrow flex items-center gap-1.5">
              <Palette size={12} className="text-brass" />
              {mode === 'isometric_3d'
                ? 'Diorama Environment (3D Three.js Stage)'
                : 'Visual Theme (100% Free · Remotion)'}
            </span>

            {mode === 'isometric_3d' ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {dioramaEnvironments.map((envTheme) => {
                  const active = dioramaEnvironment === envTheme.id;
                  const swatches = Array.isArray(envTheme.swatches)
                    ? envTheme.swatches
                    : ['#0F1622', '#F97316', '#38BDF8'];
                  return (
                    <button
                      key={envTheme.id}
                      type="button"
                      disabled={isRunning}
                      onClick={() => setDioramaEnvironment(envTheme.id)}
                      className={`text-left p-3 rounded-card border transition-all cursor-pointer space-y-2 ${
                        active
                          ? 'border-brass bg-brass/10'
                          : 'border-rule bg-paper hover:border-rule2'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {swatches.map((hex, sIdx) => (
                          <span
                            key={sIdx}
                            className="w-4 h-4 rounded-full"
                            style={{
                              backgroundColor: hex,
                              border: '1px solid rgba(255, 255, 255, 0.35)',
                            }}
                          />
                        ))}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-ink">{envTheme.label}</p>
                        <p className="text-[11px] text-muted leading-snug">{envTheme.subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {styles.map((theme) => {
                  const active = visualStyle === theme.id;
                  const swatches =
                    Array.isArray(theme.swatches) && theme.swatches.length > 0
                      ? theme.swatches
                      : [theme.bg, theme.accentPrimary, theme.accentSecondary];
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      disabled={isRunning}
                      onClick={() => setVisualStyle(theme.id)}
                      className={`text-left p-3 rounded-card border transition-all cursor-pointer space-y-2 ${
                        active
                          ? 'border-brass bg-brass/10'
                          : 'border-rule bg-paper hover:border-rule2'
                      }`}
                    >
                      <div className="flex items-center gap-1.5">
                        {swatches.map((hex, sIdx) => (
                          <span
                            key={sIdx}
                            className="w-4 h-4 rounded-full"
                            style={{
                              backgroundColor: hex,
                              border: '1px solid rgba(255, 255, 255, 0.35)',
                            }}
                          />
                        ))}
                      </div>
                      <div>
                        <p className="text-xs font-medium text-ink">{theme.label}</p>
                        <p className="text-[11px] text-muted leading-snug">{theme.subtitle}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-rule">
              <div>
                <label className="flex items-center gap-1.5 text-[11px] text-muted mb-1">
                  <Mic size={11} className="text-brass" />
                  <span>AI Voice (Gemini TTS + Edge Fallback)</span>
                </label>
                <select
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value)}
                  disabled={isRunning}
                  className="input-field text-xs py-2"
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
                <label className="block text-[11px] text-muted mb-1">delivery tone</label>
                <select
                  value={voiceStyle}
                  onChange={(e) => setVoiceStyle(e.target.value)}
                  disabled={isRunning}
                  className="input-field text-xs py-2"
                >
                  {voiceStyles.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 pt-2 border-t border-rule items-start">
              <div className="sm:col-span-6">
                <label className="flex items-center gap-1.5 text-[11px] text-muted mb-1">
                  <AtSign size={11} className="text-brass" />
                  <span>Instagram / Brand Watermark</span>
                </label>
                <input
                  type="text"
                  value={brandHandle}
                  disabled={isRunning}
                  onChange={(e) => setBrandHandle(e.target.value)}
                  placeholder={defaultBrandHandle}
                  maxLength={40}
                  className="input-field text-xs font-mono py-2"
                />
                <p className="text-[10.5px] text-muted mt-1">
                  Blank rakhne par {defaultBrandHandle} (.env default) use hoga
                </p>
              </div>

              <div className="sm:col-span-6 flex flex-wrap items-center gap-5 sm:pt-6">
                <label className="flex items-center gap-2 text-xs text-ink2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={captions}
                    disabled={isRunning}
                    onChange={(e) => setCaptions(e.target.checked)}
                    className="w-4 h-4 accent-[var(--color-accent)] cursor-pointer"
                  />
                  word-sync captions
                </label>

                <label className="flex items-center gap-2 text-xs text-ink2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={showProgressBar}
                    disabled={isRunning}
                    onChange={(e) => setShowProgressBar(e.target.checked)}
                    className="w-4 h-4 accent-[var(--color-accent)] cursor-pointer"
                  />
                  top progress bar
                </label>
              </div>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleBuildStoryboard}
              disabled={isPlanning || isRunning || !script.trim()}
              className="btn-ghost flex-1 py-3 text-xs sm:text-sm cursor-pointer"
            >
              {isPlanning ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Edit3 size={15} />
              )}
              {isPlanning ? 'planning scenes...' : 'preview / edit storyboard'}
            </button>

            <button
              type="button"
              onClick={handleGenerateReel}
              disabled={isSubmittingReel || isRunning || (!script.trim() && scenes.length === 0)}
              className="btn-primary flex-1 py-3 text-xs sm:text-sm cursor-pointer"
            >
              {isSubmittingReel || isRunning ? (
                <Loader2 size={15} className="animate-spin" />
              ) : (
                <Clapperboard size={15} />
              )}
              {isRunning ? `generating (${progress}%)...` : 'generate ai reel'}
            </button>
          </div>

          {/* Editable Storyboard Review */}
          <StoryboardEditor
            scenes={scenes}
            mode={mode}
            hookText={hookText}
            disabled={isRunning}
            onSceneFieldEdit={handleSceneFieldEdit}
            onMotionPlanEdit={handleMotionPlanEdit}
            onDioramaPlanEdit={handleDioramaPlanEdit}
          />
        </div>

        {/* Right: REEL OUTPUT (9:16) */}
        <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
          <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="eyebrow flex items-center gap-1.5">
                <Play size={12} className="text-brass" />
                Reel Output (9:16)
              </span>
              {jobStatus !== 'idle' && (
                <span
                  className={
                    jobStatus === 'completed'
                      ? 'badge-ok'
                      : jobStatus === 'failed'
                        ? 'badge-danger'
                        : 'badge-brass'
                  }
                >
                  {jobStatus}
                </span>
              )}
            </div>

            {jobStatus === 'completed' && finalVideoSrc ? (
              <div className="space-y-4">
                <div className="w-full max-w-[300px] mx-auto aspect-[9/16] rounded-card overflow-hidden bg-black border border-rule2 shadow-xl">
                  <video
                    src={finalVideoSrc}
                    controls
                    playsInline
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="p-3 rounded-input bg-paper border border-rule space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-ink truncate">
                      {result?.title || 'Tech Explainer Reel'}
                    </p>
                    <span className="readout shrink-0">{result?.duration}s · 1080×1920</span>
                  </div>
                  <p className="text-[11px] text-muted">
                    {result?.sceneCount} scenes ·{' '}
                    {result?.mode === 'isometric_3d'
                      ? `${result?.dioramaEnvironment || 'midnight_city'} (3D)`
                      : result?.visualStyle}{' '}
                    · Voice: {result?.voiceName}
                  </p>
                </div>

                <a
                  href={finalVideoSrc}
                  download={result?.filename || 'ai-reel.mp4'}
                  className="btn-primary w-full py-2.5 text-xs"
                >
                  <Download size={15} />
                  download ai reel (.mp4)
                </a>
              </div>
            ) : isRunning ? (
              <div className="py-10 space-y-4 text-center">
                <Loader2 size={34} className="animate-spin text-brass mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-ink">Building your Tech Explainer...</p>
                  <p className="readout">{progress}% complete</p>
                </div>
                <div className="w-full h-2 rounded-full bg-paper3 overflow-hidden">
                  <div
                    className="h-full bg-brass transition-all duration-500"
                    style={{ width: `${Math.max(5, progress)}%` }}
                  />
                </div>
              </div>
            ) : jobStatus === 'failed' ? (
              <div className="py-8 text-center space-y-3">
                <AlertCircle size={32} className="text-danger mx-auto" />
                <p className="text-sm text-ink font-medium">Generation Failed</p>
                <p className="text-xs text-muted px-2 break-words">{errorMsg}</p>
                <button
                  type="button"
                  onClick={handleGenerateReel}
                  className="btn-ghost text-xs py-2 px-4 cursor-pointer"
                >
                  <RotateCcw size={13} />
                  try again
                </button>
              </div>
            ) : (
              <div className="py-10 text-center space-y-4">
                <div className="w-16 h-24 mx-auto rounded-card border-2 border-dashed border-rule2 flex items-center justify-center bg-paper">
                  <Clapperboard size={24} className="text-muted" />
                </div>
                <div className="space-y-1.5 max-w-xs mx-auto">
                  <p className="text-sm font-medium text-ink">9:16 Tech Explainer Studio</p>
                  <p className="text-xs text-muted leading-relaxed">
                    Script daalein aur <strong className="text-ink2">Generate AI Reel</strong> click karein. Free Gemini text + Edge TTS + Remotion 30fps reel render ho jayega.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-left pt-2 text-[11px] text-muted">
                  <div className="p-2 rounded bg-paper border border-rule flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-brass shrink-0" />
                    <span>Gemini TTS + Edge Fallback</span>
                  </div>
                  <div className="p-2 rounded bg-paper border border-rule flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-brass shrink-0" />
                    <span>{mode === 'isometric_3d' ? 'Remotion 3D Three.js' : 'Remotion 2D Engine'}</span>
                  </div>
                  <div className="p-2 rounded bg-paper border border-rule flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-brass shrink-0" />
                    <span>Word-Sync Captions</span>
                  </div>
                  <div className="p-2 rounded bg-paper border border-rule flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-brass shrink-0" />
                    <span>1080×1920 MP4</span>
                  </div>
                </div>
              </div>
            )}

            {/* Live Pipeline Logs */}
            {logs.length > 0 && (
              <div className="border-t border-rule pt-3">
                <button
                  type="button"
                  onClick={() => setLogsOpen((v) => !v)}
                  className="w-full flex items-center justify-between text-xs text-muted hover:text-ink cursor-pointer"
                >
                  <span className="flex items-center gap-1.5 font-mono text-[11px]">
                    <Terminal size={12} />
                    PIPELINE LOGS ({logs.length})
                  </span>
                  <ChevronDown
                    size={14}
                    className={`transition-transform ${logsOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {logsOpen && (
                  <div className="mt-2 p-2.5 rounded-input bg-black/70 border border-rule font-mono text-[11px] text-ink2 max-h-48 overflow-y-auto space-y-1">
                    {logs.map((line, i) => (
                      <div key={i} className="leading-snug break-words">
                        {line}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
