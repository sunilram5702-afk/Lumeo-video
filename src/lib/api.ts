import { DEFAULT_NEGATIVE_PROMPT } from './types';
import type { AspectRatio, Duration, Mode } from './types';

export interface GeneratePayload {
  prompt: string;
  negative_prompt: string;
  aspect_ratio: AspectRatio;
  width: number;
  height: number;
  num_frames: number;
  steps: number;
  seed: number | null;
  image_base64: string | null;
}

export type GenerateResult =
  | { kind: 'blob'; blob: Blob; mime: string }
  | { kind: 'error'; code: 'timeout' | 'network' | 'server' | 'bad-response'; message: string; retryable: boolean };

export const TIMEOUT_MS = 300_000; // 5 minutes — Modal GPU cold starts can take 1–3 mins

export function buildPayload(opts: {
  prompt: string;
  negativePrompt: string;
  aspect: AspectRatio;
  width: number;
  height: number;
  duration: Duration;
  steps: number;
  seed: number | null;
  imageBase64: string | null;
}): GeneratePayload {
  return {
    prompt: opts.prompt,
    negative_prompt: opts.negativePrompt || DEFAULT_NEGATIVE_PROMPT,
    aspect_ratio: opts.aspect,
    width: opts.width,
    height: opts.height,
    num_frames: opts.duration === 3 ? 73 : 121,
    steps: opts.steps,
    seed: opts.seed,
    image_base64: opts.imageBase64,
  };
}

export function stripDataUrlPrefix(dataUrl: string): string {
  const idx = dataUrl.indexOf('base64,');
  return idx !== -1 ? dataUrl.slice(idx + 7) : dataUrl;
}

export async function generateVideo(
  apiUrl: string,
  payload: GeneratePayload,
  signal: AbortSignal
): Promise<GenerateResult> {
  const url = `${apiUrl.replace(/\/$/, '')}/generate`;
  let res: Response;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return {
        kind: 'error',
        code: 'timeout',
        message:
          'The request was cancelled — the GPU took longer than 5 minutes (cold start). Please try again; warm runs are much faster.',
        retryable: true,
      };
    }
    return {
      kind: 'error',
      code: 'network',
      message: 'Could not reach the backend. Check the API URL in Settings, CORS on the server, and your connection.',
      retryable: true,
    };
  }

  if (!res.ok) {
    let detail = '';
    try {
      const txt = await res.text();
      try {
        const j = JSON.parse(txt) as { error?: string; message?: string; detail?: string };
        detail = j.error || j.message || j.detail || txt.slice(0, 140);
      } catch {
        detail = txt.slice(0, 140);
      }
    } catch {
      /* noop */
    }
    return {
      kind: 'error',
      code: 'server',
      message: `The server returned an error (${res.status}).${detail ? ` ${detail}` : ''}`,
      retryable: true,
    };
  }

  const contentType = res.headers.get('content-type') ?? '';

  if (contentType.includes('video/mp4') || contentType.startsWith('video/')) {
    const blob = await res.blob();
    if (blob.size === 0) {
      return { kind: 'error', code: 'bad-response', message: 'The server returned an empty video file.', retryable: true };
    }
    return { kind: 'blob', blob, mime: contentType.split(';')[0] || 'video/mp4' };
  }

  try {
    const json = (await res.json()) as { video_url?: string; video_base64?: string };
    if (json.video_base64) {
      const cleaned = stripDataUrlPrefix(json.video_base64);
      const bin = atob(cleaned);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return { kind: 'blob', blob: new Blob([bytes], { type: 'video/mp4' }), mime: 'video/mp4' };
    }
    if (json.video_url) {
      try {
        const vRes = await fetch(json.video_url, { signal });
        const blob = await vRes.blob();
        return { kind: 'blob', blob, mime: blob.type || 'video/mp4' };
      } catch {
        return {
          kind: 'error',
          code: 'network',
          message: 'Video URL received, but the download failed. The link may have expired — try generating again.',
          retryable: true,
        };
      }
    }
    return {
      kind: 'error',
      code: 'bad-response',
      message: 'Unexpected server response. Expected a video file, video_url, or video_base64.',
      retryable: true,
    };
  } catch {
    return { kind: 'error', code: 'bad-response', message: 'Could not parse the server response.', retryable: true };
  }
}
