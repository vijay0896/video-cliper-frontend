/**
 * @file src/pages/AiReels/index.jsx
 * @description 100% Free-Tier Tech / System Design Explainer Reels Studio (Gemini Text + Edge Neural TTS + Remotion 30fps).
 */
import React from 'react';
import { Clapperboard, Edit3, Loader2, RotateCcw } from 'lucide-react';
import { useAiReelsStudio } from './hooks/useAiReelsStudio.js';
import { ScriptComposerCard } from './components/ScriptComposerCard.jsx';
import { ReelStyleSettingsCard } from './components/ReelStyleSettingsCard.jsx';
import { StoryboardEditor } from './components/StoryboardEditor.jsx';
import { ReelOutputPanel } from './components/ReelOutputPanel.jsx';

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

  const handleScriptChange = (nextScript) => {
    setScript(nextScript);
    if (scenes.length > 0) setScenes([]);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-8xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="eyebrow mb-1">03 · Script-to-Reel Studio</p>
          <h2 className="font-display lowercase text-2xl sm:text-3xl text-ink tracking-tight">
            create ai reels from script
          </h2>
          <p className="text-xs sm:text-sm text-muted mt-1">
            Enter a topic or script — Gemini, Edge TTS, and Remotion will render a 9:16 animated tech reel.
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
          <ScriptComposerCard
            topic={topic}
            onTopicChange={setTopic}
            language={language}
            onLanguageChange={setLanguage}
            script={script}
            onScriptChange={handleScriptChange}
            durationSeconds={durationSeconds}
            onDurationChange={setDurationSeconds}
            wordCount={wordCount}
            estSpokenSec={estSpokenSec}
            isWritingScript={isWritingScript}
            isRunning={isRunning}
            onWriteScript={handleWriteScript}
          />

          <ReelStyleSettingsCard
            mode={mode}
            onModeChange={setMode}
            visualStyle={visualStyle}
            onVisualStyleChange={setVisualStyle}
            dioramaEnvironment={dioramaEnvironment}
            onDioramaEnvironmentChange={setDioramaEnvironment}
            styles={styles}
            dioramaEnvironments={dioramaEnvironments}
            voiceName={voiceName}
            onVoiceNameChange={setVoiceName}
            voiceStyle={voiceStyle}
            onVoiceStyleChange={setVoiceStyle}
            voices={voices}
            voiceStyles={voiceStyles}
            brandHandle={brandHandle}
            onBrandHandleChange={setBrandHandle}
            defaultBrandHandle={defaultBrandHandle}
            captions={captions}
            onCaptionsChange={setCaptions}
            showProgressBar={showProgressBar}
            onShowProgressBarChange={setShowProgressBar}
            isRunning={isRunning}
          />

          {/* Action Bar */}
          <div className="flex flex-col sm:flex-row gap-3.5 pt-1">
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

        <ReelOutputPanel
          mode={mode}
          jobStatus={jobStatus}
          progress={progress}
          result={result}
          errorMsg={errorMsg}
          finalVideoSrc={finalVideoSrc}
          logs={logs}
          logsOpen={logsOpen}
          onToggleLogs={() => setLogsOpen((v) => !v)}
          onRetry={handleGenerateReel}
          isRunning={isRunning}
        />
      </div>
    </div>
  );
}
