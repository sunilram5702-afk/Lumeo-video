import { useCallback, useEffect, useRef, useState } from 'react';
import { buildPayload, generateVideo, stripDataUrlPrefix, TIMEOUT_MS } from './api';
import { ASPECT_DIMS, CREDIT_COST, FRAMES, DEFAULT_NEGATIVE_PROMPT } from './types';
import type { VideoMeta } from './types';
import { uid } from './storage';
import { putVideo } from './videoStore';
import type { AuthApi } from './auth';
import type { StudioState } from '@/components/StudioPanel';

export interface ActiveGeneration {
  elapsed: number;
  statusLine: string;
  aspect: AspectRatio;
}

export interface GenerationError {
  message: string;
  showUrlHint: boolean;
  retry: () => void;
}

export function useGenerator(
  auth: AuthApi,
  settingsUrl: string,
  state: StudioState,
  onResult: (meta: VideoMeta, blob: Blob) => void
) {
  const [generating, setGenerating] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<GenerationError | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    if (!generating) return;
    const iv = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(iv);
  }, [generating]);

  const statusLine =
    elapsed < 20
      ? 'Waking up GPU & preparing scene...'
      : 'Lumeo is rendering your video in HD... (cold starts may take 1–3 mins)';

  const validate = useCallback((): string | null => {
    if (!stateRef.current.prompt.trim()) return 'Please write a scene prompt first.';
    if (!auth.user) return 'Please log in to generate videos.';
    const cost = CREDIT_COST[stateRef.current.duration];
    if (auth.credits < cost) return `Not enough credits — this scene needs ${cost}. Top up on the Pricing page.`;
    if (stateRef.current.mode === 'i2v' && !stateRef.current.imageBase64) {
      return 'Upload your character photo for Image to Video mode.';
    }
    if (!settingsUrl.trim()) return 'NO_API_URL';
    return null;
  }, [auth, settingsUrl]);

  const run = useCallback(
    async (onNeedCredits: () => void) => {
      const problem = validate();
      if (problem) {
        if (problem === 'NO_API_URL') {
          setError({
            message: 'No backend API URL configured. Open Settings (gear icon) and add your Modal endpoint.',
            showUrlHint: true,
            retry: () => setError(null),
          });
        } else if (problem.startsWith('Not enough credits')) {
          setError({ message: problem, showUrlHint: false, retry: onNeedCredits });
        } else {
          setError({ message: problem, showUrlHint: false, retry: () => setError(null) });
        }
        return;
      }

      const s = stateRef.current;
      const cost = CREDIT_COST[s.duration];
      if (!auth.spendCredits(cost)) {
        setError({ message: `Not enough credits — this scene needs ${cost}.`, showUrlHint: false, retry: onNeedCredits });
        return;
      }

      const dims = ASPECT_DIMS[s.aspect];
      const seedNum = s.seed.trim() ? Number(s.seed.trim()) : null;
      const imageBase64 =
        s.mode === 'i2v' && s.imageBase64 ? stripDataUrlPrefix(s.imageBase64) : null;

      const payload = buildPayload({
        prompt: s.prompt.trim(),
        negativePrompt: s.negativePrompt || DEFAULT_NEGATIVE_PROMPT,
        aspect: s.aspect,
        width: dims.width,
        height: dims.height,
        duration: s.duration,
        steps: s.steps,
        seed: seedNum,
        imageBase64,
      });

      setGenerating(true);
      setElapsed(0);
      setError(null);

      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const timeout = setTimeout(() => ctrl.abort(), TIMEOUT_MS);

      const refund = () => auth.refundCredits(cost);

      try {
        const result = await generateVideo(settingsUrl.trim(), payload, ctrl.signal);
        if (result.kind === 'error') {
          refund();
          setError({
            message: result.message,
            showUrlHint: false,
            retry: () => {
              setError(null);
              void run(onNeedCredits);
            },
          });
          return;
        }
        const meta: VideoMeta = {
          id: uid(),
          prompt: s.prompt.trim(),
          mode: s.mode,
          aspect: s.aspect,
          width: dims.width,
          height: dims.height,
          duration: s.duration,
          frames: FRAMES[s.duration],
          steps: s.steps,
          seed: seedNum,
          negativePrompt: s.negativePrompt || DEFAULT_NEGATIVE_PROMPT,
          createdAt: Date.now(),
          mime: result.mime,
          sizeBytes: result.blob.size,
          imageUrl: s.mode === 'i2v' && s.imageBase64 ? s.imageBase64 : undefined,
        };
        void putVideo(meta, result.blob);
        onResult(meta, result.blob);
      } catch {
        refund();
        setError({
          message: 'Something unexpected went wrong while generating. Your credits were refunded — please try again.',
          showUrlHint: false,
          retry: () => setError(null),
        });
      } finally {
        clearTimeout(timeout);
        abortRef.current = null;
        setGenerating(false);
      }
    },
    [auth, settingsUrl, validate, onResult]
  );

  const cancel = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const dismissError = useCallback(() => setError(null), []);

  return { generating, elapsed, statusLine, error, run, cancel, dismissError };
}
