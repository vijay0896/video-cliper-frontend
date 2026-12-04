/**
 * @file src/pages/AiReels/components/ReelOutputPanel.jsx
 * @description Right-hand 9:16 Reel preview player, status progress, download CTA, and live pipeline logs.
 */
import React from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Clapperboard,
  Download,
  Loader2,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';

const STATUS_BADGE_MAP = {
  completed: 'badge-ok',
  failed: 'badge-danger',
};

export function ReelOutputPanel({
  mode,
  jobStatus,
  progress,
  result,
  errorMsg,
  finalVideoSrc,
  logs,
  logsOpen,
  onToggleLogs,
  onRetry,
  isRunning,
}) {
  const engineLabel =
    mode === 'isometric_3d'
      ? 'Remotion 3D Three.js'
      : mode === 'code_challenge'
        ? 'Dark IDE Quiz Engine'
        : 'Remotion 2D Engine';

  const capabilities = [
    'Gemini TTS + Edge Fallback',
    engineLabel,
    'Word-Sync Captions',
    '1080×1920 MP4',
  ];

  const modeSummary =
    result?.mode === 'isometric_3d'
      ? `${result?.dioramaEnvironment || 'midnight_city'} (3D)`
      : result?.mode === 'code_challenge'
        ? 'Code Challenge'
        : result?.visualStyle;

  return (
    <div className="lg:col-span-5 space-y-4 lg:sticky lg:top-24">
      <div className="card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <span className="eyebrow flex items-center gap-1.5">
            <Play size={12} className="text-brass" />
            Reel Output (9:16)
          </span>
          {jobStatus !== 'idle' && (
            <span className={STATUS_BADGE_MAP[jobStatus] || 'badge-brass'}>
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
                {result?.sceneCount} scenes · {modeSummary} · Voice: {result?.voiceName}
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
              onClick={onRetry}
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
                Enter a script and click <strong className="text-ink2">Generate AI Reel</strong> to render a 30fps reel with Gemini, Edge TTS, and Remotion.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-left pt-2 text-[11px] text-muted">
              {capabilities.map((cap) => (
                <div
                  key={cap}
                  className="p-2 rounded bg-paper border border-rule flex items-center gap-1.5"
                >
                  <CheckCircle2 size={13} className="text-brass shrink-0" />
                  <span>{cap}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {logs.length > 0 && (
          <div className="border-t border-rule pt-3">
            <button
              type="button"
              onClick={onToggleLogs}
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
  );
}
