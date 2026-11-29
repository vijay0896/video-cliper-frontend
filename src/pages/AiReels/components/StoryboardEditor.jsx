/**
 * @file src/pages/AiReels/components/StoryboardEditor.jsx
 * @description Inline editor for reviewing and tweaking sceneType, pillTag, headline, narration, and takeaway before rendering.
 */
import React from 'react';

const SCENE_TYPE_OPTIONS = [
  { value: 'hook_card', label: 'Hook Card' },
  { value: 'architecture_flow', label: 'Architecture Flow' },
  { value: 'layer_stack', label: 'Layer Stack' },
  { value: 'lookup_table', label: 'Lookup Table' },
  { value: 'comparison_split', label: 'Comparison Split' },
  { value: 'recap_list', label: 'Recap List' },
];

export const StoryboardEditor = ({
  scenes,
  hookText,
  disabled,
  onSceneFieldEdit,
  onMotionPlanEdit,
}) => {
  if (!Array.isArray(scenes) || scenes.length === 0) {
    return null;
  }

  return (
    <div className="card p-4 sm:p-5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="eyebrow">Editable Storyboard ({scenes.length} Scenes)</span>
        {hookText && <span className="badge-brass">Hook: {hookText}</span>}
      </div>

      <div className="space-y-3 max-h-[480px] overflow-y-auto custom-scrollbar pr-1">
        {scenes.map((scene, idx) => {
          const plan = scene.motionPlan || {};
          return (
            <div key={idx} className="p-3.5 rounded-input bg-paper border border-rule space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-mono text-brass">
                  SCENE {idx + 1} · ~{scene.targetSeconds}s
                </span>

                <select
                  value={plan.sceneType || 'architecture_flow'}
                  disabled={disabled}
                  onChange={(e) => onMotionPlanEdit(idx, 'sceneType', e.target.value)}
                  className="bg-paper2 border border-rule rounded px-2.5 py-1 text-[11px] text-ink2 outline-none focus:border-brass"
                >
                  {SCENE_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <input
                  type="text"
                  value={plan.pillTag || ''}
                  disabled={disabled}
                  onChange={(e) => onMotionPlanEdit(idx, 'pillTag', e.target.value)}
                  className="input-field text-[11px] font-mono uppercase py-1.5"
                  placeholder="PILL TAG"
                />
                <input
                  type="text"
                  value={plan.headline || ''}
                  disabled={disabled}
                  onChange={(e) => onMotionPlanEdit(idx, 'headline', e.target.value)}
                  className="input-field text-xs py-1.5 sm:col-span-2"
                  placeholder="Scene headline (3-7 words)..."
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-muted mb-1">
                  on-screen captions (roman)
                </label>
                <textarea
                  rows={2}
                  value={scene.narration || ''}
                  disabled={disabled}
                  onChange={(e) => onSceneFieldEdit(idx, 'narration', e.target.value)}
                  className="input-field text-xs py-1.5 resize-y"
                  placeholder="Clean Roman Hinglish shown in captions..."
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-muted mb-1">
                  spoken tts phonetics (optional devanagari)
                </label>
                <textarea
                  rows={2}
                  value={scene.ttsText || ''}
                  disabled={disabled}
                  onChange={(e) => onSceneFieldEdit(idx, 'ttsText', e.target.value)}
                  className="input-field text-xs py-1.5 resize-y text-ink2"
                  placeholder="Optional Devanagari/phonetic speech script for natural TTS delivery..."
                />
              </div>

              <input
                type="text"
                value={plan.takeaway || ''}
                disabled={disabled}
                onChange={(e) => onMotionPlanEdit(idx, 'takeaway', e.target.value)}
                className="input-field text-[11px] text-muted py-1.5"
                placeholder="Bottom takeaway highlight strip (optional)..."
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};
