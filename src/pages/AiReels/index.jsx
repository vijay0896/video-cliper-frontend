/**
 * @file src/pages/AiReels/index.jsx
 * @description AI Script-to-Reels Generator Page (30s-60s Vertical Reels powered by Gemini)
 */
import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-toastify';
import {
  Sparkles,
  Clapperboard,
  Wand2,
  Mic,
  Film,
  Image as ImageIcon,
  Layers,
  PenTool,
  Loader2,
  Download,
  RotateCcw,
  Terminal,
  ChevronDown,
  Play,
  Edit3,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  useGenerateAiScriptMutation,
  useCreateAiStoryboardMutation,
  useGenerateAiReelMutation,
  useLazyGetAiReelStatusQuery,
} from '../../api/aiReelsApi.js';
import { getApiUrl } from '../../config.js';

const DURATION_OPTIONS = [
  { value: 30, label: '30s', hint: '~65 words' },
  { value: 45, label: '45s', hint: '~100 words' },
  { value: 60, label: '60s', hint: '~135 words' },
];

const GENERATION_MODES = [
  {
    id: 'sketch',
    title: 'Sketch Animated',
    badge: '100% Free · Explainer',
    icon: PenTool,
    desc: 'Whiteboard hand-drawn animated diagrams + Gemini 3.8 TTS + captions. Zero Paid API needed!',
  },
  {
    id: 'storyboard',
    title: 'Storyboard Motion',
    badge: 'Paid Tier',
    icon: ImageIcon,
    desc: 'Nano Banana 2.1 9:16 visuals + smooth Zoom/Pan motion + Gemini 3.8 TTS voiceover.',
  },
  {
    id: 'hybrid',
    title: 'Hybrid Hook',
    badge: 'Paid Tier',
    icon: Layers,
    desc: 'Scene 1 AI video hook (Omni 1.2 Flash) + Storyboard motion scenes + TTS voiceover.',
  },
  {
    id: 'video',
    title: 'Full AI Video',
    badge: 'Paid Tier',
    icon: Film,
    desc: 'Every scene generated as real 9:16 AI video with Gemini Omni 1.2 Flash + TTS.',
  },
];

const VISUAL_STYLE_OPTIONS = [
  { value: 'whiteboard', label: 'Whiteboard Sketch Paper' },
  { value: 'blueprint', label: 'Dark Tech Blueprint' },
  { value: 'cinematic', label: 'Cinematic Film' },
  { value: 'realistic', label: 'Realistic Photography' },
  { value: 'dark_doc', label: 'Dark Documentary' },
  { value: 'anime', label: 'Anime Aesthetic' },
  { value: 'pixar_3d', label: '3D Animated' },
  { value: 'cyberpunk', label: 'Cyberpunk Neon' },
];

const VOICE_OPTIONS = [
  { value: 'Puck', label: 'Puck · Upbeat & Energetic' },
  { value: 'Kore', label: 'Kore · Firm & Clear' },
  { value: 'Fenrir', label: 'Fenrir · Bold & Excitable' },
  { value: 'Charon', label: 'Charon · Deep & Informative' },
  { value: 'Zephyr', label: 'Zephyr · Bright & Crisp' },
  { value: 'Aoede', label: 'Aoede · Smooth Conversational' },
  { value: 'Sulafat', label: 'Sulafat · Warm Storytelling' },
  { value: 'Gacrux', label: 'Gacrux · Mature Authority' },
];

const TONE_OPTIONS = [
  { value: 'energetic', label: 'Energetic Viral' },
  { value: 'storytelling', label: 'Storytelling' },
  { value: 'suspense', label: 'Suspense / Mystery' },
  { value: 'calm', label: 'Calm Explainer' },
];

export default function AiReelsPage() {
  // Script Writer Assistant
  const [topic, setTopic] = useState('');
  const [language, setLanguage] = useState('hinglish');

  // Core Reel Inputs
  const [script, setScript] = useState('');
  const [durationSeconds, setDurationSeconds] = useState(45);
  const [mode, setMode] = useState('sketch');
  const [visualStyle, setVisualStyle] = useState('whiteboard');
  const [voiceName, setVoiceName] = useState('Puck');
  const [voiceStyle, setVoiceStyle] = useState('energetic');
  const [captions, setCaptions] = useState(true);
  const [showHookTitle, setShowHookTitle] = useState(true);

  // Editable Storyboard State
  const [reelTitle, setReelTitle] = useState('');
  const [hookText, setHookText] = useState('');
  const [scenes, setScenes] = useState([]);

  // Job Execution & Polling State
  const [jobId, setJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState('idle'); // idle | pending | processing | completed | failed
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [logsOpen, setLogsOpen] = useState(true);

  const pollTimerRef = useRef(null);

  const [generateScript, { isLoading: isWritingScript }] = useGenerateAiScriptMutation();
  const [createStoryboard, { isLoading: isPlanning }] = useCreateAiStoryboardMutation();
  const [generateReel, { isLoading: isSubmittingReel }] = useGenerateAiReelMutation();
  const [fetchStatus] = useLazyGetAiReelStatusQuery();

  const wordCount = script.trim() ? script.trim().split(/\s+/).length : 0;
  const estSpokenSec = Math.round(wordCount / 2.2);

  // Clear polling on unmount
  useEffect(() => {
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, []);

  // Poll job status while pending/processing
  useEffect(() => {
    if (!jobId || (jobStatus !== 'pending' && jobStatus !== 'processing')) {
      return;
    }

    const poll = async () => {
      try {
        const res = await fetchStatus(jobId).unwrap();
        const data = res?.data;
        if (!data) return;

        setJobStatus(data.status);
        setProgress(data.progress || 0);
        setLogs(data.logs || []);

        if (data.status === 'completed') {
          setResult(data.result);
          toast.success('AI Reel ready!');
          clearInterval(pollTimerRef.current);
        } else if (data.status === 'failed') {
          setErrorMsg(data.error || 'AI Reel generation failed');
          toast.error(data.error || 'AI Reel generation failed');
          clearInterval(pollTimerRef.current);
        }
      } catch (err) {
        console.warn('[AiReels] Status poll failed:', err);
      }
    };

    poll();
    pollTimerRef.current = setInterval(poll, 2500);
    return () => clearInterval(pollTimerRef.current);
  }, [jobId, jobStatus, fetchStatus]);

  const handleWriteScript = async () => {
    if (!topic.trim() || topic.trim().length < 3) {
      toast.warning('Please enter a topic first (e.g. "Why 90% startups fail")');
      return;
    }
    try {
      const res = await generateScript({
        topic: topic.trim(),
        durationSeconds,
        language,
        tone: voiceStyle,
      }).unwrap();
      if (res?.data?.script) {
        setScript(res.data.script);
        setScenes([]); // reset stale storyboard
        toast.success(`Generated ${durationSeconds}s ${language} script!`);
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to generate script');
    }
  };

  const handleBuildStoryboard = async () => {
    if (!script.trim() || script.trim().length < 15) {
      toast.warning('Please enter or generate a script (at least 15 characters)');
      return;
    }
    try {
      const res = await createStoryboard({
        script: script.trim(),
        durationSeconds,
        visualStyle,
      }).unwrap();
      const data = res?.data;
      if (data?.scenes?.length) {
        setReelTitle(data.title || '');
        setHookText(data.hookText || '');
        setScenes(data.scenes);
        toast.success(`Planned ${data.scenes.length} storyboard scenes!`);
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to plan storyboard');
    }
  };

  const handleSceneEdit = (idx, field, value) => {
    setScenes((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    );
  };

  const handleGenerateReel = async () => {
    if ((!script.trim() || script.trim().length < 15) && scenes.length === 0) {
      toast.warning('Please write or generate a script first');
      return;
    }

    setResult(null);
    setErrorMsg('');
    setLogs(['Submitting AI Reel job...']);
    setProgress(5);

    try {
      const res = await generateReel({
        script: script.trim() || undefined,
        title: reelTitle.trim() || undefined,
        hookText: hookText.trim() || undefined,
        scenes: scenes.length > 0 ? scenes : undefined,
        durationSeconds,
        mode,
        visualStyle,
        voiceName,
        voiceStyle,
        captions,
        showHookTitle,
      }).unwrap();

      const createdJobId = res?.data?.job_id;
      if (!createdJobId) throw new Error('No job ID returned');

      setJobId(createdJobId);
      setJobStatus('pending');
      toast.info('AI Reel generation started!');
    } catch (err) {
      const msg = err?.data?.message || err?.message || 'Failed to queue AI Reel';
      setErrorMsg(msg);
      setJobStatus('failed');
      toast.error(msg);
    }
  };

  const handleReset = () => {
    if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    setJobId(null);
    setJobStatus('idle');
    setProgress(0);
    setLogs([]);
    setResult(null);
    setErrorMsg('');
  };

  const isRunning = jobStatus === 'pending' || jobStatus === 'processing';
  const finalVideoSrc = result?.video_url ? getApiUrl(result.video_url) : '';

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
            Script likho ya topic do — Gemini 30s se 60s ka vertical 9:16 reel (voiceover + visuals + captions) bana dega.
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
        {/* Left: Script, Mode, Voice & Storyboard Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* AI Script Writer Box */}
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
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Topic daalo (e.g., 3 AI tools jo aapki life easy kar denge)..."
                className="input-field text-xs flex-1"
              />
              <button
                type="button"
                onClick={handleWriteScript}
                disabled={isWritingScript || isRunning}
                className="btn-quiet text-xs px-4 py-2.5 shrink-0 cursor-pointer border border-rule2 hover:border-brass"
              >
                {isWritingScript ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} className="text-brass" />}
                {isWritingScript ? 'writing...' : `write ${durationSeconds}s script`}
              </button>
            </div>
          </div>

          {/* Main Script Input & Duration */}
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
              placeholder="Apni 30s-60s reel ki script yahan paste karein ya upar topic likh kar AI se generate karwayein..."
              className="input-field text-sm leading-relaxed resize-y min-h-[120px]"
            />

            {/* Target Duration */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="text-xs text-ink2">target duration</span>
              <div className="flex items-center gap-2">
                {DURATION_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    disabled={isRunning}
                    onClick={() => setDurationSeconds(opt.value)}
                    className={`px-3.5 py-1.5 rounded-input text-xs font-mono border transition-all cursor-pointer ${
                      durationSeconds === opt.value
                        ? 'border-brass bg-brass/15 text-ink'
                        : 'border-rule bg-paper text-muted hover:text-ink'
                    }`}
                  >
                    {opt.label} <span className="text-[10px] opacity-70">({opt.hint})</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Generation Mode Selector */}
          <div className="card p-4 sm:p-5 space-y-3">
            <span className="eyebrow">Video Generation Engine</span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {GENERATION_MODES.map((m) => {
                const Icon = m.icon;
                const active = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={isRunning}
                    onClick={() => setMode(m.id)}
                    className={`text-left p-3 rounded-card border transition-all cursor-pointer flex flex-col gap-1.5 ${
                      active
                        ? 'border-brass bg-brass/10'
                        : 'border-rule bg-paper hover:border-rule2'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <Icon size={15} className={active ? 'text-brass' : 'text-muted'} />
                      <span className="text-[9.5px] font-mono uppercase px-1.5 py-0.5 rounded bg-paper3 text-ink2">
                        {m.badge}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-ink">{m.title}</p>
                    <p className="text-[11px] leading-snug text-muted">{m.desc}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Style, Voice & Overlays */}
          <div className="card p-4 sm:p-5 space-y-4">
            <span className="eyebrow flex items-center gap-1.5">
              <Mic size={12} className="text-brass" />
              Visual Style & AI Voice
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-muted mb-1">visual style</label>
                <select
                  value={visualStyle}
                  onChange={(e) => setVisualStyle(e.target.value)}
                  disabled={isRunning}
                  className="input-field text-xs py-2"
                >
                  {VISUAL_STYLE_OPTIONS.map((s) => (
                    <option key={s.value} value={s.value}>{s.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-muted mb-1">ai narrator voice</label>
                <select
                  value={voiceName}
                  onChange={(e) => setVoiceName(e.target.value)}
                  disabled={isRunning}
                  className="input-field text-xs py-2"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.value} value={v.value}>{v.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-muted mb-1">delivery tone</label>
                <select
                  value={voiceStyle}
                  onChange={(e) => setVoiceStyle(e.target.value)}
                  disabled={isRunning}
                  className="input-field text-xs py-2"
                >
                  {TONE_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 pt-2 border-t border-rule">
              <label className="flex items-center gap-2 text-xs text-ink2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={captions}
                  onChange={(e) => setCaptions(e.target.checked)}
                  className="w-4 h-4 accent-[var(--color-accent)] cursor-pointer"
                />
                burn animated captions
              </label>

              <label className="flex items-center gap-2 text-xs text-ink2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={showHookTitle}
                  onChange={(e) => setShowHookTitle(e.target.checked)}
                  className="w-4 h-4 accent-[var(--color-accent)] cursor-pointer"
                />
                top hook title (first scene)
              </label>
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
              {isPlanning ? <Loader2 size={15} className="animate-spin" /> : <Edit3 size={15} />}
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

          {/* Editable Storyboard Scenes (when previewed) */}
          {scenes.length > 0 && (
            <div className="card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="eyebrow">Editable Storyboard ({scenes.length} Scenes)</span>
                {hookText && <span className="badge-brass">Hook: {hookText}</span>}
              </div>

              <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                {scenes.map((scene, idx) => (
                  <div key={idx} className="p-3 rounded-input bg-paper border border-rule space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono text-brass">
                        SCENE {idx + 1} · ~{scene.targetSeconds}s
                      </span>
                      <select
                        value={scene.motion}
                        onChange={(e) => handleSceneEdit(idx, 'motion', e.target.value)}
                        className="bg-paper2 border border-rule rounded px-2 py-0.5 text-[11px] text-ink2"
                      >
                        <option value="zoom_in">Zoom In</option>
                        <option value="zoom_out">Zoom Out</option>
                        <option value="pan_up">Pan Up</option>
                        <option value="pan_down">Pan Down</option>
                      </select>
                    </div>

                    <input
                      type="text"
                      value={scene.narration}
                      onChange={(e) => handleSceneEdit(idx, 'narration', e.target.value)}
                      className="input-field text-xs py-1.5"
                      placeholder="Scene narration..."
                    />
                    {scene.sketchPlan && (
                      <div className="p-2 rounded bg-paper2 border border-rule/70 space-y-1">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-mono text-ink2">
                          <span className="text-brass font-semibold">{scene.sketchPlan.headerLabel}</span>
                          <span className="text-muted">
                            {(scene.sketchPlan.nodes || []).map((n) => n.label).join(' → ')}
                          </span>
                        </div>
                        {scene.sketchPlan.takeaway && (
                          <p className="text-[11px] text-muted">Takeaway: {scene.sketchPlan.takeaway}</p>
                        )}
                      </div>
                    )}
                    <textarea
                      rows={2}
                      value={scene.visualPrompt}
                      onChange={(e) => handleSceneEdit(idx, 'visualPrompt', e.target.value)}
                      className="input-field text-[11px] text-muted py-1.5 resize-none"
                      placeholder="9:16 visual prompt..."
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Live Pipeline Progress & 9:16 Preview Player */}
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

            {/* Completed Video Player */}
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
                      {result?.title || 'AI Generated Reel'}
                    </p>
                    <span className="readout shrink-0">{result?.duration}s · 1080×1920</span>
                  </div>
                  <p className="text-[11px] text-muted">
                    {result?.sceneCount} scenes · {result?.mode} mode · Voice: {result?.voiceName}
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
              /* Active Generation Progress */
              <div className="py-10 space-y-4 text-center">
                <Loader2 size={34} className="animate-spin text-brass mx-auto" />
                <div className="space-y-1">
                  <p className="text-sm font-medium text-ink">Building your AI Reel...</p>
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
              /* Error State */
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
              /* Idle Info Preview */
              <div className="py-10 text-center space-y-4">
                <div className="w-16 h-24 mx-auto rounded-card border-2 border-dashed border-rule2 flex items-center justify-center bg-paper">
                  <Clapperboard size={24} className="text-muted" />
                </div>
                <div className="space-y-1.5 max-w-xs mx-auto">
                  <p className="text-sm font-medium text-ink">9:16 Vertical Reel Studio</p>
                  <p className="text-xs text-muted leading-relaxed">
                    Script daalein aur <strong className="text-ink2">Generate AI Reel</strong> click karein. Gemini scenes plan karega, voiceover bolega, aur visuals stitch karega.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-left pt-2 text-[11px] text-muted">
                  <div className="p-2 rounded bg-paper border border-rule flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-brass shrink-0" />
                    <span>Gemini 3.8 TTS</span>
                  </div>
                  <div className="p-2 rounded bg-paper border border-rule flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-brass shrink-0" />
                    <span>Nano Banana / Omni</span>
                  </div>
                  <div className="p-2 rounded bg-paper border border-rule flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-brass shrink-0" />
                    <span>Auto Sync Captions</span>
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
                  <ChevronDown size={14} className={`transition-transform ${logsOpen ? 'rotate-180' : ''}`} />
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
