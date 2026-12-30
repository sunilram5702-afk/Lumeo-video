import { AlertTriangle, RefreshCw, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';

interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  showUrlHint?: boolean;
}

export function ErrorBanner({ message, onRetry, retryLabel = 'Retry', showUrlHint }: ErrorBannerProps) {
  return (
    <div className="rounded-xl border border-danger/30 bg-danger-dim/60 px-4 py-3.5 animate-fade-up">
      <div className="flex items-start gap-3">
        <ShieldAlert size={18} className="text-danger shrink-0 mt-0.5" />
        <div className="min-w-0 flex-1">
          <p className="text-sm text-danger leading-relaxed">{message}</p>
          {showUrlHint && (
            <p className="text-xs text-ink-dim mt-1.5 leading-relaxed">
              No backend URL configured yet — open <span className="text-ink font-medium">Settings (gear icon)</span> and
              add your Modal API URL to enable real generation.
            </p>
          )}
          {onRetry && (
            <button
              onClick={onRetry}
              className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-danger hover:text-ink transition-colors"
            >
              <RefreshCw size={13} />
              {retryLabel}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export function InfoBanner({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-warn/25 bg-warn-dim/50 px-4 py-3">
      <div className="flex items-start gap-2.5">
        <AlertTriangle size={16} className="text-warn shrink-0 mt-0.5" />
        <div className="text-xs text-ink-dim leading-relaxed">{children}</div>
      </div>
    </div>
  );
}
