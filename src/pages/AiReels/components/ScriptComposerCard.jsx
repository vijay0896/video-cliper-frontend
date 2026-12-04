/**
 * @file src/pages/AiReels/components/ScriptComposerCard.jsx
 * @description AI Script Writer + voiceover script editor and target duration selector.
 */
import React from 'react';
import { Loader2, Sparkles, Wand2 } from 'lucide-react';

const LANGUAGES = ['hinglish', 'hindi', 'english'];

const QUICK_TOPICS = [
  'How UPI works in 2 seconds',
  'Why Uber uses H3 hexagons',
  'How Redis handles 1M ops/sec',
  'How DNS resolves a URL in ms',
];

const DURATION_OPTIONS = [30, 45, 60, 90, 120];

export function ScriptComposerCard({
  topic,
  onTopicChange,
  language,
  onLanguageChange,
  script,
  onScriptChange,
  durationSeconds,
  onDurationChange,
  wordCount,
  estSpokenSec,
  isWritingScript,
  isRunning,
  onWriteScript,
}) {
  return (
    <>
      {/* AI Script Writer */}
      <div className="card p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="eyebrow flex items-center gap-1.5">
            <Wand2 size={12} className="text-brass" />
            AI Script Writer (Optional)
          </span>
          <div className="flex items-center gap-1.5">
            {LANGUAGES.map((lang) => (
              <button
                key={lang}
                type="button"
                disabled={isRunning}
                onClick={() => onLanguageChange(lang)}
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
            onChange={(e) => onTopicChange(e.target.value)}
            placeholder="Enter a topic (e.g. How UPI works in 2 seconds, Why Uber uses H3 hexagons)..."
            className="input-field text-xs flex-1"
          />
          <button
            type="button"
            onClick={onWriteScript}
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

        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {QUICK_TOPICS.map((item) => (
            <button
              key={item}
              type="button"
              disabled={isRunning}
              onClick={() => onTopicChange(item)}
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
          onChange={(e) => onScriptChange(e.target.value)}
          disabled={isRunning}
          placeholder="Paste your 20s–120s tech explainer script here, or generate one from a topic above..."
          className="input-field text-sm leading-relaxed resize-y min-h-[120px]"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs text-ink2">target duration</span>
          <div className="flex flex-wrap items-center gap-2">
            {DURATION_OPTIONS.map((sec) => {
              const approxWords = Math.round(sec * 2.3);
              return (
                <button
                  key={sec}
                  type="button"
                  disabled={isRunning}
                  onClick={() => onDurationChange(sec)}
                  className={`px-3 py-1.5 rounded-input text-xs font-mono border transition-all cursor-pointer ${
                    durationSeconds === sec
                      ? 'border-brass bg-brass/15 text-ink'
                      : 'border-rule bg-paper text-muted hover:text-ink'
                  }`}
                >
                  {sec}s <span className="text-[10px] opacity-70">(~{approxWords}w)</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </>
  );
}
