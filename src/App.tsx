import { useCallback, useEffect, useRef, useState } from 'react';
import { Header, type Tab } from '@/components/Header';
import { AuthModal } from '@/components/AuthModal';
import { SettingsModal } from '@/components/SettingsModal';
import { StudioPanel, type StudioState } from '@/components/StudioPanel';
import { ResultArea } from '@/components/ResultArea';
import { Gallery, downloadVideo } from '@/components/Gallery';
import { Pricing } from '@/components/Pricing';
import { useAuth, FREE_SIGNUP_CREDITS } from '@/lib/auth';
import { loadSettings, type Settings } from '@/lib/settings';
import { useGenerator } from '@/lib/useGenerator';
import { getAllVideos, deleteVideo } from '@/lib/videoStore';
import type { VideoMeta } from '@/lib/types';
import type { GalleryItem } from '@/lib/gallery';
import { DEFAULT_NEGATIVE_PROMPT } from '@/lib/types';

const INITIAL_STATE: StudioState = {
  mode: 't2v',
  prompt: '',
  negativePrompt: DEFAULT_NEGATIVE_PROMPT,
  steps: 20,
  duration: 3,
  seed: '',
  aspect: '9:16',
  imageBase64: null,
};

function App() {
  const auth = useAuth();
  const [tab, setTab] = useState<Tab>('studio');
  const [authOpen, setAuthOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<Settings>(() => loadSettings());
  const [studio, setStudio] = useState<StudioState>(INITIAL_STATE);
  const [result, setResult] = useState<{ meta: VideoMeta; url: string } | null>(null);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const resultUrlRef = useRef<string | null>(null);

  useEffect(() => {
    void getAllVideos().then((rows) =>
      setGallery(rows.map((r) => ({ meta: r.meta, url: URL.createObjectURL(r.blob), blob: r.blob })))
    );
  }, []);

  const onGeneratorResult = useCallback((meta: VideoMeta, blob: Blob) => {
    if (resultUrlRef.current) URL.revokeObjectURL(resultUrlRef.current);
    const url = URL.createObjectURL(blob);
    resultUrlRef.current = url;
    setResult({ meta, url });
    setGallery((g) => [{ meta, url, blob }, ...g]);
  }, []);

  const generator = useGenerator(auth, settings.apiUrl, studio, onGeneratorResult);

  const patchStudio = useCallback((patch: Partial<StudioState>) => {
    setStudio((s) => ({ ...s, ...patch }));
  }, []);

  const reusePrompt = useCallback(
    (prompt: string) => {
      patchStudio({ prompt });
      setTab('studio');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [patchStudio]
  );

  const generateAnother = useCallback(() => {
    if (resultUrlRef.current) {
      URL.revokeObjectURL(resultUrlRef.current);
      resultUrlRef.current = null;
    }
    setResult(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleDownload = useCallback(() => {
    if (!result) return;
    downloadVideo(result.meta, result.url);
  }, [result]);

  const deleteFromGallery = useCallback((id: string) => {
    void deleteVideo(id);
    setGallery((g) => g.filter((item) => item.meta.id !== id));
    setResult((r) => (r && r.meta.id === id ? null : r));
  }, []);

  const goToPricing = useCallback(() => setTab('pricing'), []);

  return (
    <div className="min-h-dvh flex flex-col bg-obsidian-950">
      {/* Ambient background glows */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden" aria-hidden>
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-glow-500/[0.07] blur-3xl" />
        <div className="absolute top-1/3 -right-32 w-[28rem] h-[28rem] rounded-full bg-violet-glow/[0.05] blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 rounded-full bg-glow-400/[0.04] blur-3xl" />
      </div>

      <div className="relative flex flex-col flex-1">
        <Header
          tab={tab}
          onTab={(t) => {
            setTab(t);
            if (t !== 'studio') generateAnother();
          }}
          auth={auth}
          onOpenAuth={() => setAuthOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6">
          {tab === 'studio' && (
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.1fr] gap-6 items-start">
              <section className="glass rounded-2xl p-5 shadow-card animate-fade-up">
                <div className="flex items-center justify-between mb-4">
                  <h1 className="font-display font-semibold">Smart Prompt Studio</h1>
                  <span className="text-[11px] px-2 py-0.5 rounded-full bg-glow-500/15 text-glow-300 font-semibold">
                    {studio.mode === 't2v' ? 'Text → Video' : 'Image → Video'}
                  </span>
                </div>
                <StudioPanel state={studio} onChange={patchStudio} />
                <button
                  onClick={() => void generator.run(goToPricing)}
                  disabled={generator.generating}
                  className="btn-primary w-full mt-6 py-3.5 text-sm disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  Generate Video · {studio.duration === 3 ? 2 : 4} Credits
                </button>
                <p className="text-center text-[11px] text-ink-faint mt-2">
                  {studio.aspect === '9:16' ? '704×1280' : '1280×704'} · HD MP4 · no watermark
                </p>
              </section>

              <section className="animate-fade-up" style={{ animationDelay: '120ms' }}>
                <ResultArea
                  result={result}
                  generating={
                    generator.generating
                      ? { elapsed: generator.elapsed, statusLine: generator.statusLine, aspect: studio.aspect }
                      : null
                  }
                  error={generator.error}
                  onCancel={generator.cancel}
                  onDismissError={generator.dismissError}
                  onReusePrompt={reusePrompt}
                  onGenerateAnother={generateAnother}
                  onDownload={handleDownload}
                />
              </section>
            </div>
          )}

          {tab === 'gallery' && (
            <div className="animate-fade-up">
              <div className="mb-5">
                <h1 className="font-display font-semibold text-lg">Recent Creations</h1>
                <p className="text-xs text-ink-faint mt-1">
                  Stored privately on this device — replay, copy the prompt, or re-download anytime.
                </p>
              </div>
              <Gallery
                items={gallery}
                onReusePrompt={reusePrompt}
                onDeleted={deleteFromGallery}
                onGoStudio={() => setTab('studio')}
              />
            </div>
          )}

          {tab === 'pricing' && (
            <Pricing auth={auth} settings={settings} onOpenAuth={() => setAuthOpen(true)} />
          )}
        </main>

        <footer className="border-t border-white/[0.05] py-6 text-center">
          <p className="text-[11px] text-ink-faint">
            Lumeo · Cinematic AI video, powered by Wan 2.2 TI2V-5B
          </p>
        </footer>
      </div>

      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} auth={auth} freeCredits={FREE_SIGNUP_CREDITS} />
      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onSaved={(s) => setSettings(s)}
      />
    </div>
  );
}

export default App;
