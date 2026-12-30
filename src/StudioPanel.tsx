import { useEffect, useState, type CSSProperties } from 'react';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { ImageDropzone, useImageUpload } from './ImageDropzone';
import { BOOST_CHIPS, DEFAULT_NEGATIVE_PROMPT, CREDIT_COST, FRAMES, ASPECT_DIMS } from '@/lib/types';
import type { AspectRatio, Duration, Mode } from '@/lib/types';

export interface StudioState {
  mode: Mode;
  prompt: string;
  negativePrompt: string;
  steps: number;
  duration: Duration;
  seed: string;
  aspect: AspectRatio;
  imageBase64: string | null;
}

interface StudioPanelProps {
  state: StudioState;
  onChange: (patch: Partial<StudioState>) => void;
}

const DURATIONS: Duration[] = [3, 5];

export function StudioPanel({ state, onChange }: StudioPanelProps) {
  const [advOpen, setAdvOpen] = useState(false);
  const upload = useImageUpload();

  useEffect(() => {
    onChange({ imageBase64: upload.image?.base64 ?? null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upload.image]);

  const addChip = (chip: string) => {
    const base = state.prompt.trimEnd();
    onChange({ prompt: base ? `${base}, ${chip.toLowerCase()}` : chip });
  };

  const ratioFill = ((state.steps - 15) / 15) * 100;

  return (
    <div className="space-y-5">
      {/* Mode switcher */}
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl glass">
        {(
          [
            { id: 't2v', label: 'Text to Video', hint: 'Create from scratch' },
            { id: 'i2v', label: 'Image to Video', hint: 'Animate a character' },
          ] as { id: Mode; label: string; hint: string }[]
        ).map((m) => (
          <button
            key={m.id}
            onClick={() => onChange({ mode: m.id })}
            className={`rounded-lg px-3 py-2.5 text-center transition-all duration-200 ${
              state.mode === m.id
                ? 'bg-glow-500/25 shadow-glow-sm'
                : 'hover:bg-white/5'
            }`}
          >
            <span className={`block text-sm font-semibold ${state.mode === m.id ? 'text-glow-100' : 'text-ink-dim'}`}>
              {m.label}
            </span>
            <span className="block text-[10px] text-ink-faint mt-0.5">{m.hint}</span>
          </button>
        ))}
      </div>

      {/* Prompt */}
      <div>
        <label className="label" htmlFor="prompt">Scene prompt</label>
        <textarea
          id="prompt"
          rows={4}
          className="input-field resize-none leading-relaxed"
          placeholder="Golden hour lighting, a 28-year-old Indian man walking slowly on a peaceful village road..."
          value={state.prompt}
          onChange={(e) => onChange({ prompt: e.target.value })}
        />
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {BOOST_CHIPS.map((chip) => (
            <button key={chip} type="button" onClick={() => addChip(chip)} className="chip">
              {chip}
            </button>
          ))}
        </div>
      </div>

      {/* Image upload (i2v only) */}
      {state.mode === 'i2v' && (
        <div className="animate-fade-up">
          <label className="label">Character photo</label>
          <ImageDropzone
            uploaded={upload.image}
            error={upload.error}
            onFile={upload.processFile}
            onClear={upload.clear}
            inputRef={upload.inputRef}
            onDropzoneClick={() => upload.inputRef.current?.click()}
          />
        </div>
      )}

      {/* Aspect ratio */}
      <div>
        <label className="label">Aspect ratio</label>
        <div className="grid grid-cols-2 gap-2">
          {(Object.keys(ASPECT_DIMS) as AspectRatio[]).map((r) => {
            const d = ASPECT_DIMS[r];
            const active = state.aspect === r;
            return (
              <button
                key={r}
                onClick={() => onChange({ aspect: r })}
                className={`rounded-xl border px-3 py-3 text-left transition-all duration-200 ${
                  active
                    ? 'border-glow-400/70 bg-glow-500/15 shadow-glow-sm'
                    : 'border-white/10 bg-obsidian-800/50 hover:border-white/25'
                }`}
              >
                <span className={`block text-sm font-bold ${active ? 'text-glow-200' : 'text-ink'}`}>{r}</span>
                <span className="block text-[11px] text-ink-faint mt-0.5">
                  {r === '9:16' ? 'Reels / Shorts' : 'YouTube / Film'} · {d.width}×{d.height}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Advanced settings */}
      <div className="rounded-xl border border-white/10 bg-obsidian-800/40 overflow-hidden">
        <button
          onClick={() => setAdvOpen((o) => !o)}
          className="w-full flex items-center justify-between px-4 py-3 text-sm font-medium text-ink-dim hover:text-ink transition-colors"
        >
          <span className="flex items-center gap-2">
            <SlidersHorizontal size={15} />
            Advanced Settings
          </span>
          <ChevronDown size={16} className={`transition-transform duration-200 ${advOpen ? 'rotate-180' : ''}`} />
        </button>
        {advOpen && (
          <div className="px-4 pb-4 space-y-4 animate-fade-up border-t border-white/[0.06] pt-4">
            <div>
              <label className="label" htmlFor="neg-prompt">Negative prompt</label>
              <textarea
                id="neg-prompt"
                rows={2}
                className="input-field resize-none text-xs leading-relaxed"
                value={state.negativePrompt}
                onChange={(e) => onChange({ negativePrompt: e.target.value })}
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0" htmlFor="steps">Inference steps</label>
                <span className="text-xs font-bold text-glow-300">{state.steps}</span>
              </div>
              <input
                id="steps"
                type="range"
                min={15}
                max={30}
                value={state.steps}
                style={{ '--fill': `${ratioFill}%` } as CSSProperties}
                className="w-full"
                onChange={(e) => onChange({ steps: Number(e.target.value) })}
              />
              <div className="flex justify-between text-[10px] text-ink-faint mt-1">
                <span>15 · faster</span>
                <span>30 · finer detail</span>
              </div>
            </div>

            <div>
              <label className="label">Duration / frames</label>
              <div className="grid grid-cols-2 gap-2">
                {DURATIONS.map((d) => {
                  const active = state.duration === d;
                  return (
                    <button
                      key={d}
                      onClick={() => onChange({ duration: d })}
                      className={`rounded-xl border px-3 py-2.5 text-center transition-all duration-200 ${
                        active
                          ? 'border-glow-400/70 bg-glow-500/15 shadow-glow-sm'
                          : 'border-white/10 bg-obsidian-900/50 hover:border-white/25'
                      }`}
                    >
                      <span className={`block text-sm font-bold ${active ? 'text-glow-200' : 'text-ink'}`}>
                        {d}s
                      </span>
                      <span className="block text-[10px] text-ink-faint mt-0.5">
                        {FRAMES[d]} frames · {CREDIT_COST[d]} credits
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="label" htmlFor="seed">Seed (optional)</label>
              <input
                id="seed"
                type="text"
                inputMode="numeric"
                className="input-field font-mono text-xs"
                placeholder="Leave blank for a random seed"
                value={state.seed}
                onChange={(e) => onChange({ seed: e.target.value.replace(/[^0-9]/g, '') })}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


