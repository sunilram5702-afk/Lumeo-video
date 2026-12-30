import { useEffect, useRef, useState } from 'react';
import { LogOut, Settings, ChevronDown, Film } from 'lucide-react';
import { Logo, CreditPill } from './Brand';
import type { AuthApi } from '@/lib/auth';

export type Tab = 'studio' | 'gallery' | 'pricing';

interface HeaderProps {
  tab: Tab;
  onTab: (t: Tab) => void;
  auth: AuthApi;
  onOpenAuth: () => void;
  onOpenSettings: () => void;
}

const TABS: { id: Tab; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'pricing', label: 'Pricing' },
];

export function Header({ tab, onTab, auth, onOpenAuth, onOpenSettings }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-obsidian-950/80 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 h-14 flex items-center justify-between gap-2">
        <button onClick={() => onTab('studio')} className="flex items-center gap-2.5 shrink-0">
          <Logo />
          <span className="font-display font-bold text-lg tracking-tight leading-none">Lumeo</span>
          <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-glow-400/30 bg-glow-500/10 text-[10px] font-semibold text-glow-300 tracking-wide">
            <Film size={10} />
            Wan 2.2
          </span>
        </button>

        <nav className="flex items-center gap-1 rounded-full glass p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => onTab(t.id)}
              className={`px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 ${
                tab === t.id
                  ? 'bg-glow-500/25 text-glow-100 shadow-glow-sm'
                  : 'text-ink-dim hover:text-ink hover:bg-white/5'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {auth.user ? (
            <CreditPill credits={auth.credits} onClick={() => onTab('pricing')} />
          ) : (
            <CreditPill credits={0} onClick={() => onTab('pricing')} />
          )}

          <button
            onClick={onOpenSettings}
            className="p-2 rounded-xl text-ink-dim hover:text-ink hover:bg-white/5 transition-colors"
            aria-label="Settings"
            title="Settings"
          >
            <Settings size={18} />
          </button>

          {auth.user ? (
            <div className="relative" ref={menuRef}>
              <button
                onClick={() => setMenuOpen((o) => !o)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl glass hover:border-white/25 transition-colors text-sm text-ink-dim"
              >
                <span className="w-5 h-5 rounded-full bg-gradient-to-br from-glow-400 to-violet-glow flex items-center justify-center text-[10px] font-bold text-white">
                  {auth.user.email[0].toUpperCase()}
                </span>
                <ChevronDown size={14} className={`transition-transform ${menuOpen ? 'rotate-180' : ''}`} />
              </button>
              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 glass-strong rounded-xl shadow-card p-3 animate-scale-in">
                  <p className="text-sm text-ink font-medium truncate">{auth.user.email}</p>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-glow-300 font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-glow-400 animate-pulse-slow" />
                    {auth.credits} credits remaining
                  </div>
                  <button
                    onClick={() => {
                      setMenuOpen(false);
                      auth.logOut();
                    }}
                    className="mt-3 w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-obsidian-700/70 border border-white/10 text-sm text-ink-dim hover:text-danger hover:border-danger/40 transition-colors"
                  >
                    <LogOut size={14} />
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="btn-primary px-3.5 py-1.5 text-xs sm:text-sm"
            >
              Login / Sign Up
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
