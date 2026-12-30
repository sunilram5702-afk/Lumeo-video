import { useEffect, useRef } from 'react';
import { Download, RotateCcw, Wand2, Sparkles } from 'lucide-react';
import { Spinner } from './Spinner';
import type { VideoMeta } from '@/lib/types';
import type { ActiveGeneration, GenerationError } from '@/lib/useGenerator';
import { ErrorBanner } from './ErrorBanner';

interface ResultAreaProps {
  result: { meta: VideoMeta; url: string } | null;
  generating: ActiveGeneration | null;
  error: GenerationError | null;
  onCancel: () => void;
  onDismissError: () => void;
  onReusePrompt: (prompt: string) => void;
  onGenerateAnother: () => void;
  onDownload: () => void;
}

const STEPS = [
  { title: 'Describe your scene', body: 'Write a prompt or tap a cinematic boost chip.' },
  { title: 'Pick format & duration', body: 'Choose Reels (9:16) or Film (16:9), 3s or 5s.' },
  { title: 'Generate & download', body: 'Your HD video appears here — no watermark.' },
];

export function ResultArea({
  result,
  generating,
  error,
  onCancel,
  onDismissError,
  onReusePrompt,
  onGenerateAnother,
  onDownload,
}: ResultAreaProps) {
  const prevUrlRef = useRef<string | null>(null);
  useEffect(() => {
    return () => {
      if (prevUrlRef.current) URL.revokeObjectURL(prevUrlRef.current);
    };
  }, []);
  useEffect(() => {
    if (result && prevUrlRef.current && prevUrlRef.current !== result.url) {
      URL.revokeObjectURL(prevUrlRef.current);
    }
    if (result) prevUrlRef.current = result.url;
  }, [result]);

  if (error) {
    return (
      <div className="space-y-4 animate-fade-up">
        <ErrorBanner
          message={error.message}
          showUrlHint={error.showUrlHint}
          onRetry={error.retry}
          retryLabel={error.showUrlHint ? 'Open settings from the header gear icon' : 'Retry generation'}
        />
        <button onClick={onDismissError} className="btn-ghost w-full py-2.5 text-sm">
          Back to prompt
        </button>
      </div>
    );
  }

  if (generating) {
    const mm = Math.floor(generating.elapsed / 60);
    const ss = String(generating.elapsed % 60).padStart(2, '0');
    return (
      <div
        className={`relative rounded-2xl overflow-hidden border border-glow-400/30 bg-obsidian-900 shadow-glow ${
          generating.aspect === '9:16' ? 'aspect-[9/16] max-w-[320px] mx-auto' : 'aspect-video'
        }`}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-glow-500/15 via-transparent to-violet-glow/15 animate-pulse-slow" />
        <div className="relative h-full flex flex-col items-center justify-center gap-4 px-6 text-center">
          <span className="p-4 rounded-full bg-glow-500/20">
            <Spinner size={30} className="animate-spin-slow" />
          </span>
          <p className="text-sm text-ink font-medium leading-relaxed">{generating.statusLine}</p>
          <div className="font-mono text-2xl font-bold text-glow-300 tabular-nums">
            {mm}:{ss}
          </div>
          <button onClick={onCancel} className="btn-danger px-4 py-2 text-xs">
            Cancel generation
          </button>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-4 animate-fade-up">
        <video
          key={result.meta.id}
          controls
          autoPlay
          loop
          playsInline
          className={`w-full rounded-2xl border border-white/10 shadow-card bg-black ${
            result.meta.aspect === '9:16' ? 'max-w-[320px] mx-auto aspect-[9/16] object-cover' : 'aspect-video'
          }`}
          src={result.url}
        />
        <p className="text-xs text-ink-faint line-clamp-2 text-center px-2">{result.meta.prompt}</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <button onClick={onDownload} className="btn-primary py-2.5 text-sm">
            <Download size={15} />
            Download MP4
          </button>
          <button onClick={() => onReusePrompt(result.meta.prompt)} className="btn-ghost py-2.5 text-sm">
            <RotateCcw size={15} />
            Reuse Prompt
          </button>
          <button onClick={onGenerateAnother} className="btn-ghost py-2.5 text-sm">
            <Wand2 size={15} />
            Generate Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-obsidian-800/40 p-6 sm:p-8 text-center animate-fade-in">
      <span className="inline-flex p-3.5 rounded-2xl bg-glow-500/15 text-glow-300 mb-4 animate-float">
        <Sparkles size={24} />
      </span>
      <h3 className="font-display font-semibold text-ink">Your cinematic scene starts here</h3>
      <p className="text-sm text-ink-dim mt-1.5 leading-relaxed max-w-sm mx-auto">
        Three quick steps and Lumeo renders your HD video, watermark-free.
      </p>
      <div className="mt-6 space-y-3 text-left max-w-sm mx-auto">
        {STEPS.map((s, i) => (
          <div key={s.title} className="flex items-start gap-3 rounded-xl bg-obsidian-900/60 border border-white/[0.06] px-4 py-3">
            <span className="w-6 h-6 shrink-0 rounded-full bg-glow-500/20 text-glow-300 text-xs font-bold flex items-center justify-center">
              {i + 1}
            </span>
            <div>
              <p className="text-sm font-semibold text-ink">{s.title}</p>
              <p className="text-xs text-ink-faint mt-0.5">{s.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
