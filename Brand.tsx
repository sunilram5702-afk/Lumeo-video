import { Zap } from 'lucide-react';

export function Logo({ size = 30 }: { size?: number }) {
  return (
    <span className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <span className="absolute inset-0 rounded-full bg-glow-500/25 blur-md" />
      <svg viewBox="0 0 32 32" width={size} height={size} className="relative">
        <defs>
          <linearGradient id="lumeo-lg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#818cf8" />
            <stop offset="100%" stopColor="#8b5cf6" />
          </linearGradient>
        </defs>
        <circle cx="16" cy="16" r="9" fill="none" stroke="url(#lumeo-lg)" strokeWidth="2.5" />
        <circle cx="16" cy="16" r="3.2" fill="url(#lumeo-lg)" />
      </svg>
    </span>
  );
}

export function CreditPill({ credits, onClick }: { credits: number; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-1.5 pl-2.5 pr-3 py-1.5 rounded-full glass hover:border-glow-400/50 transition-all duration-200 text-sm font-semibold text-glow-200"
      title="Buy credits"
    >
      <Zap size={14} className="text-glow-300" fill="currentColor" />
      {credits} {credits === 1 ? 'Credit' : 'Credits'}
    </button>
  );
}
