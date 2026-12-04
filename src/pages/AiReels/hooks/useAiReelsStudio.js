/**
 * @file src/pages/AiReels/hooks/useAiReelsStudio.js
 * @description Custom hook encapsulating AI Tech Explainer Reels state, presets loading, storyboard edits, and polling.
 */
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { toast } from 'react-toastify';
import {
  useGetAiReelsPresetsQuery,
  useGenerateAiScriptMutation,
  useCreateAiStoryboardMutation,
  useGenerateAiReelMutation,
  useLazyGetAiReelStatusQuery,
} from '../../../api/aiReelsApi.js';
import { getApiUrl } from '../../../config.js';

const FALLBACK_STYLES = [
  {
    id: 'dark_tech',
    label: 'Dark Tech',
    subtitle: 'Deep Slate · Cyan & Amber',
    isLight: false,
    swatches: ['#090D16', '#38BDF8', '#F59E0B'],
    bg: '#090D16',
    accentPrimary: '#38BDF8',
    accentSecondary: '#F59E0B',
  },
  {
    id: 'midnight_emerald',
    label: 'Midnight Emerald',
    subtitle: 'Obsidian · Emerald & Lime',
    isLight: false,
    swatches: ['#07110E', '#10B981', '#A3E635'],
    bg: '#07110E',
    accentPrimary: '#10B981',
    accentSecondary: '#A3E635',
  },
  {
    id: 'cyber_violet',
    label: 'Cyber Violet',
    subtitle: 'Midnight · Violet & Pink',
    isLight: false,
    swatches: ['#0D091A', '#A855F7', '#EC4899'],
    bg: '#0D091A',
    accentPrimary: '#A855F7',
    accentSecondary: '#EC4899',
  },
  {
    id: 'clean_white',
    label: 'Clean White',
    subtitle: 'Paper White · Royal Blue & Orange',
    isLight: true,
    swatches: ['#F8FAFC', '#2563EB', '#EA580C'],
    bg: '#F8FAFC',
    accentPrimary: '#2563EB',
    accentSecondary: '#EA580C',
  },
];

const FALLBACK_DIORAMA_ENVIRONMENTS = [
  {
    id: 'midnight_city',
    label: 'Midnight City',
    subtitle: 'Dark Slate · Glowing Orange & Cyan Paths',
    swatches: ['#0F1622', '#F97316', '#38BDF8'],
  },
  {
    id: 'warm_studio',
    label: 'Warm Diorama',
    subtitle: 'Terracotta Stage · Crisp Props & Gold Tokens',
    swatches: ['#D49A6A', '#F59E0B', '#0EA5E9'],
  },
  {
    id: 'cyber_grid',
    label: 'Cyber Blueprint',
    subtitle: 'Deep Charcoal · Emerald & Amber Neon',
    swatches: ['#0A0E14', '#10B981', '#F59E0B'],
  },
];

const FALLBACK_VOICES = [
  {
    id: 'Charon',
    label: 'Charon · Warm Founder Male (Recommended)',
    edgeFallback: 'en-US-AndrewMultilingualNeural',
    rate: '+14%',
    pitch: '+1Hz',
  },
  {
    id: 'Puck',
    label: 'Puck · Energetic Young Male',
    edgeFallback: 'hi-IN-MadhurNeural',
    rate: '+16%',
    pitch: '+2Hz',
  },
  {
    id: 'Fenrir',
    label: 'Fenrir · Bold & Punchy Male',
    edgeFallback: 'en-IN-PrabhatNeural',
    rate: '+14%',
    pitch: '+1Hz',
  },
  {
    id: 'Sulafat',
    label: 'Sulafat · Warm Storytelling Female',
    edgeFallback: 'en-US-AvaMultilingualNeural',
    rate: '+12%',
    pitch: '+1Hz',
  },
  {
    id: 'Aoede',
    label: 'Aoede · Crisp Explainer Female',
    edgeFallback: 'hi-IN-SwaraNeural',
    rate: '+15%',
    pitch: '+2Hz',
  },
];

const FALLBACK_VOICE_STYLES = [
  { id: 'founder_explainer', label: 'Founder Explainer (Recommended)' },
  { id: 'energetic', label: 'Energetic (Fast · Viral)' },
  { id: 'storytelling', label: 'Storytelling' },
  { id: 'calm', label: 'Calm Explainer' },
];

const BRAND_HANDLE_STORAGE_KEY = 'ai_reels_brand_handle';

const readStoredBrandHandle = () => {
  try {
    return localStorage.getItem(BRAND_HANDLE_STORAGE_KEY) || '';
  } catch {
    return '';
  }
};

export function useAiReelsStudio() {
  const [topic, setTopic] = useState('');
  const [language, setLanguage] = useState('hinglish');
  const [script, setScript] = useState('');
  const [durationSeconds, setDurationSeconds] = useState(45);

  const [mode, setModeState] = useState('tech_explainer');
  const [visualStyle, setVisualStyleState] = useState('dark_blueprint');
  const userPickedVisualStyleRef = useRef(false);
  const [dioramaEnvironment, setDioramaEnvironment] = useState('midnight_city');
  const [worldMap, setWorldMap] = useState(null);
  const [voiceName, setVoiceNameState] = useState(FALLBACK_VOICES[0].id);
  const userPickedVoiceRef = useRef(false);
  const [voiceStyle, setVoiceStyleState] = useState(FALLBACK_VOICE_STYLES[0].id);
  const userPickedVoiceStyleRef = useRef(false);
  const initialStoredBrand = readStoredBrandHandle();
  const [brandHandle, setBrandHandleState] = useState(initialStoredBrand);
  const userEditedBrandRef = useRef(Boolean(initialStoredBrand));
  const [captions, setCaptions] = useState(true);
  const [showProgressBar, setShowProgressBar] = useState(true);

  const [reelTitle, setReelTitle] = useState('');
  const [hookText, setHookText] = useState('');
  const [codeChallenge, setCodeChallenge] = useState(null);
  const [scenes, setScenes] = useState([]);

  const [jobId, setJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState('idle');
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [logsOpen, setLogsOpen] = useState(true);

  const pollTimerRef = useRef(null);

  const { data: presetsData } = useGetAiReelsPresetsQuery();
  const [generateScript, { isLoading: isWritingScript }] = useGenerateAiScriptMutation();
  const [createStoryboard, { isLoading: isPlanning }] = useCreateAiStoryboardMutation();
  const [generateReel, { isLoading: isSubmittingReel }] = useGenerateAiReelMutation();
  const [fetchStatus] = useLazyGetAiReelStatusQuery();

  const styles = useMemo(() => {
    const raw = presetsData?.data?.styles;
    return Array.isArray(raw) && raw.length > 0 ? raw : FALLBACK_STYLES;
  }, [presetsData]);

  const dioramaEnvironments = useMemo(() => {
    const raw = presetsData?.data?.dioramaEnvironments;
    return Array.isArray(raw) && raw.length > 0 ? raw : FALLBACK_DIORAMA_ENVIRONMENTS;
  }, [presetsData]);

  const setMode = useCallback((nextMode) => {
    setModeState(nextMode);
    setScenes([]);
    setWorldMap(null);
    setCodeChallenge(null);
  }, []);

  const voices = useMemo(() => {
    const raw = presetsData?.data?.voices;
    return Array.isArray(raw) && raw.length > 0 ? raw : FALLBACK_VOICES;
  }, [presetsData]);

  const voiceStyles = useMemo(() => {
    const raw = presetsData?.data?.voiceStyles;
    return Array.isArray(raw) && raw.length > 0 ? raw : FALLBACK_VOICE_STYLES;
  }, [presetsData]);

  const defaultBrandHandle = presetsData?.data?.defaultBrandHandle || '@traced.system';

  const setVisualStyle = useCallback((nextStyle) => {
    userPickedVisualStyleRef.current = true;
    setVisualStyleState(nextStyle);
  }, []);

  const setBrandHandle = useCallback((nextHandle) => {
    userEditedBrandRef.current = true;
    setBrandHandleState(nextHandle);
    try {
      if (nextHandle && nextHandle.trim()) {
        localStorage.setItem(BRAND_HANDLE_STORAGE_KEY, nextHandle.trim());
      } else {
        localStorage.removeItem(BRAND_HANDLE_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const setVoiceName = useCallback((nextVoice) => {
    userPickedVoiceRef.current = true;
    setVoiceNameState(nextVoice);
  }, []);

  const setVoiceStyle = useCallback((nextStyle) => {
    userPickedVoiceStyleRef.current = true;
    setVoiceStyleState(nextStyle);
  }, []);

  useEffect(() => {
    const defaultTheme = presetsData?.data?.defaultVisualStyle;
    if (defaultTheme && !userPickedVisualStyleRef.current) {
      setVisualStyleState(defaultTheme);
    }
    const presetBrand = presetsData?.data?.defaultBrandHandle;
    if (presetBrand && !userEditedBrandRef.current) {
      setBrandHandleState(presetBrand);
    }
    const firstVoice = presetsData?.data?.voices?.[0]?.id;
    if (firstVoice && !userPickedVoiceRef.current) {
      setVoiceNameState(firstVoice);
    }
    const firstStyle = presetsData?.data?.voiceStyles?.[0]?.id;
    if (firstStyle && !userPickedVoiceStyleRef.current) {
      setVoiceStyleState(firstStyle);
    }
  }, [presetsData]);

  const wordCount = useMemo(
    () => (script.trim() ? script.trim().split(/\s+/).length : 0),
    [script]
  );
  const estSpokenSec = Math.round(wordCount / 2.3);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, []);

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
          toast.success('Tech Explainer Reel ready!', { toastId: `reel_done_${jobId}` });
          clearInterval(pollTimerRef.current);
        } else if (data.status === 'failed') {
          setErrorMsg(data.error || 'AI Reel generation failed');
          toast.error(data.error || 'AI Reel generation failed', { toastId: `reel_err_${jobId}` });
          clearInterval(pollTimerRef.current);
        }
      } catch (err) {
        console.warn('[AiReels] Status poll failed:', err);
      }
    };

    poll();
    pollTimerRef.current = setInterval(poll, 2200);
    return () => clearInterval(pollTimerRef.current);
  }, [jobId, jobStatus, fetchStatus]);

  const handleWriteScript = useCallback(async () => {
    if (!topic.trim() || topic.trim().length < 3) {
      toast.warning('Please enter a tech topic first');
      return;
    }
    try {
      const res = await generateScript({
        topic: topic.trim(),
        durationSeconds,
        language,
        tone: voiceStyle,
        mode,
        brandHandle: brandHandle.trim() || undefined,
      }).unwrap();
      if (res?.data?.script) {
        setScript(res.data.script);
        setScenes([]);
        toast.success(`Generated ${durationSeconds}s ${language} script`);
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to generate script');
    }
  }, [topic, durationSeconds, language, voiceStyle, mode, brandHandle, generateScript]);

  const handleBuildStoryboard = useCallback(async () => {
    if (!script.trim() || script.trim().length < 15) {
      toast.warning('Please enter or generate a script (at least 15 characters)');
      return;
    }
    try {
      const res = await createStoryboard({
        script: script.trim(),
        durationSeconds,
        language,
        mode,
        visualStyle,
        dioramaEnvironment,
        brandHandle: brandHandle.trim() || undefined,
      }).unwrap();
      const data = res?.data;
      if (data?.scenes?.length) {
        setReelTitle(data.title || '');
        setHookText(data.hookText || '');
        setWorldMap(data.worldMap || null);
        setCodeChallenge(data.codeChallenge || null);
        setScenes(data.scenes);
        toast.success(
          `Planned ${data.scenes.length} ${mode === 'isometric_3d' ? '3D Isometric' : 'Remotion'} scenes`
        );
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to plan storyboard');
    }
  }, [script, durationSeconds, language, mode, visualStyle, dioramaEnvironment, brandHandle, createStoryboard]);

  const handleSceneFieldEdit = useCallback((idx, field, value) => {
    setScenes((prev) =>
      prev.map((scene, i) => (i === idx ? { ...scene, [field]: value } : scene))
    );
  }, []);

  const handleMotionPlanEdit = useCallback((idx, field, value) => {
    setScenes((prev) =>
      prev.map((scene, i) =>
        i === idx
          ? {
              ...scene,
              motionPlan: {
                ...(scene.motionPlan || {}),
                [field]: value,
              },
            }
          : scene
      )
    );
  }, []);

  const handleDioramaPlanEdit = useCallback((idx, field, value) => {
    setScenes((prev) =>
      prev.map((scene, i) => {
        if (i !== idx) return scene;
        const plan = scene.dioramaPlan || {};
        if (field === 'hudTitle' || field === 'hudPillTag') {
          return {
            ...scene,
            dioramaPlan: {
              ...plan,
              hudCard: {
                ...(plan.hudCard || {}),
                ...(field === 'hudTitle' ? { title: value } : { pillTag: value }),
              },
            },
          };
        }
        return {
          ...scene,
          dioramaPlan: {
            ...plan,
            [field]: value,
          },
        };
      })
    );
  }, []);

  const handleGenerateReel = useCallback(async () => {
    if ((!script.trim() || script.trim().length < 15) && scenes.length === 0) {
      toast.warning('Please write or generate a script first');
      return;
    }

    setResult(null);
    setErrorMsg('');
    setLogs([
      `Submitting ${mode === 'isometric_3d' ? '3D Isometric Diorama' : 'Tech Explainer'} Reel job...`,
    ]);
    setProgress(5);

    try {
      const res = await generateReel({
        script: script.trim() || undefined,
        title: reelTitle.trim() || undefined,
        hookText: hookText.trim() || undefined,
        scenes: scenes.length > 0 ? scenes : undefined,
        worldMap: mode === 'isometric_3d' && worldMap ? worldMap : undefined,
        codeChallenge: mode === 'code_challenge' && codeChallenge ? codeChallenge : undefined,
        durationSeconds,
        language,
        mode,
        visualStyle,
        dioramaEnvironment,
        voiceName,
        voiceStyle,
        brandHandle: brandHandle.trim() || undefined,
        captions,
        showProgressBar,
      }).unwrap();

      const createdJobId = res?.data?.job_id;
      if (!createdJobId) throw new Error('No job ID returned');

      setJobId(createdJobId);
      setJobStatus('pending');
      toast.info('Remotion Reel generation started!');
    } catch (err) {
      const msg = err?.data?.message || err?.message || 'Failed to queue AI Reel';
      setErrorMsg(msg);
      setJobStatus('failed');
      toast.error(msg);
    }
  }, [
    script,
    scenes,
    worldMap,
    codeChallenge,
    reelTitle,
    hookText,
    durationSeconds,
    language,
    mode,
    visualStyle,
    dioramaEnvironment,
    voiceName,
    voiceStyle,
    brandHandle,
    captions,
    showProgressBar,
    generateReel,
  ]);

  const handleReset = useCallback(() => {
    if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    setJobId(null);
    setJobStatus('idle');
    setProgress(0);
    setLogs([]);
    setResult(null);
    setErrorMsg('');
  }, []);

  const isRunning = jobStatus === 'pending' || jobStatus === 'processing';
  const finalVideoSrc = result?.video_url ? getApiUrl(result.video_url) : '';

  return {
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
  };
}
