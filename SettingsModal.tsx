import { useEffect, useState } from 'react';
import { KeyRound, Lock, LockOpen, Globe, CreditCard, Database, Activity } from 'lucide-react';
import { Modal } from './Modal';
import { Spinner } from './Spinner';
import { loadSettings, saveSettings, testConnection, type ConnStatus } from '@/lib/settings';
import { hashPin } from '@/lib/storage';
import type { Settings } from '@/lib/types';
import { InfoBanner } from './ErrorBanner';

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  onSaved: (s: Settings) => void;
}

const STATUS_STYLES: Record<ConnStatus, { dot: string; text: string }> = {
  idle: { dot: 'bg-obsidian-500', text: 'text-ink-faint' },
  checking: { dot: 'bg-warn animate-pulse', text: 'text-warn' },
  ok: { dot: 'bg-success shadow-glow-sm', text: 'text-success' },
  slow: { dot: 'bg-warn animate-pulse', text: 'text-warn' },
  fail: { dot: 'bg-danger', text: 'text-danger' },
};

export function SettingsModal({ open, onClose, onSaved }: SettingsModalProps) {
  const [draft, setDraft] = useState<Settings>(() => loadSettings());
  const [pinPrompt, setPinPrompt] = useState(false);
  const [pinEntry, setPinEntry] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [newPin, setNewPin] = useState('');
  const [conn, setConn] = useState<ConnStatus>('idle');
  const [connMsg, setConnMsg] = useState('');
  const [testing, setTesting] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!open) return;
    setDraft(loadSettings());
    const s = loadSettings();
    setPinPrompt(s.pinEnabled && !!s.pinHash);
    setPinEntry('');
    setPinError(null);
    setConn('idle');
    setConnMsg('');
  }, [open]);

  const set = <K extends keyof Settings>(key: K, value: Settings[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  const verifyPin = () => {
    void (async () => {
      const h = await hashPin(pinEntry);
      if (h === draft.pinHash) {
        setPinPrompt(false);
        setPinError(null);
      } else {
        setPinError('Incorrect PIN.');
      }
    })();
  };

  const runTest = async () => {
    if (!draft.apiUrl.trim()) {
      setConn('fail');
      setConnMsg('Enter an API URL first.');
      return;
    }
    setTesting(true);
    setConn('checking');
    setConnMsg('Pinging backend…');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 10_000);
    const result = await testConnection(draft.apiUrl.trim(), ctrl.signal);
    clearTimeout(timer);
    setConn(result.status);
    setConnMsg(result.message);
    setTesting(false);
  };

  const save = () => {
    void (async () => {
      if (newPin.trim()) {
        if (!/^\d{4}$/.test(newPin)) {
          setPinError('PIN must be exactly 4 digits.');
          return;
        }
        set('pinHash', await hashPin(newPin));
        set('pinEnabled', true);
      }
      if (!draft.pinEnabled) set('pinHash', null);
      saveSettings(draft);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
      onSaved(draft);
    })();
  };

  const statusStyle = STATUS_STYLES[conn];

  return (
    <Modal open={open} onClose={onClose} title="Owner Settings">
      {pinPrompt ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-glow-400/25 bg-glow-500/10 px-4 py-3 flex items-center gap-2.5">
            <Lock size={16} className="text-glow-300" />
            <p className="text-xs text-glow-100">This area is protected by your Owner PIN.</p>
          </div>
          <div>
            <label className="label" htmlFor="pin-entry">Enter 4-digit PIN</label>
            <input
              id="pin-entry"
              type="password"
              inputMode="numeric"
              maxLength={4}
              className="input-field text-center text-xl tracking-[0.5em]"
              value={pinEntry}
              onChange={(e) => setPinEntry(e.target.value.replace(/\D/g, ''))}
              onKeyDown={(e) => e.key === 'Enter' && verifyPin()}
            />
          </div>
          {pinError && <p className="text-xs text-danger">{pinError}</p>}
          <button onClick={verifyPin} className="btn-primary w-full py-2.5 text-sm">Unlock</button>
        </div>
      ) : (
        <div className="space-y-5">
          <div>
            <label className="label flex items-center gap-1.5" htmlFor="api-url">
              <Globe size={12} /> Backend API URL (Modal)
            </label>
            <input
              id="api-url"
              className="input-field font-mono text-xs"
              placeholder="https://your-app.modal.run"
              value={draft.apiUrl}
              onChange={(e) => set('apiUrl', e.target.value)}
            />
            <div className="mt-2 flex items-center gap-2.5">
              <button onClick={runTest} disabled={testing} className="btn-ghost px-3 py-1.5 text-xs">
                {testing ? <Spinner size={12} /> : <Activity size={13} />}
                Test Connection
              </button>
              <span className={`flex items-center gap-1.5 text-xs ${statusStyle.text}`}>
                <span className={`w-2 h-2 rounded-full ${statusStyle.dot}`} />
                {connMsg || 'Not tested yet'}
              </span>
            </div>
          </div>

          <div>
            <label className="label flex items-center gap-1.5" htmlFor="rzp-key">
              <CreditCard size={12} /> Razorpay Public Key ID (optional)
            </label>
            <input
              id="rzp-key"
              className="input-field font-mono text-xs"
              placeholder="rzp_live_xxxxxxxx"
              value={draft.razorpayKeyId}
              onChange={(e) => set('razorpayKeyId', e.target.value)}
            />
          </div>

          <div>
            <label className="label flex items-center gap-1.5" htmlFor="sb-url">
              <Database size={12} /> Supabase URL &amp; Anon Key (optional)
            </label>
            <div className="space-y-2">
              <input
                id="sb-url"
                className="input-field font-mono text-xs"
                placeholder="https://xxxx.supabase.co"
                value={draft.supabaseUrl}
                onChange={(e) => set('supabaseUrl', e.target.value)}
              />
              <input
                id="sb-key"
                className="input-field font-mono text-xs"
                placeholder="eyJhbGciOi… (anon key)"
                value={draft.supabaseAnonKey}
                onChange={(e) => set('supabaseAnonKey', e.target.value)}
              />
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-obsidian-900/60 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {draft.pinEnabled ? <Lock size={15} className="text-glow-300" /> : <LockOpen size={15} className="text-ink-faint" />}
                <span className="text-sm font-medium">Owner PIN Lock</span>
              </div>
              <button
                role="switch"
                aria-checked={draft.pinEnabled}
                onClick={() => {
                  if (draft.pinEnabled) {
                    set('pinEnabled', false);
                    set('pinHash', null);
                    setNewPin('');
                  } else {
                    set('pinEnabled', true);
                  }
                }}
                className={`relative w-11 h-6 rounded-full transition-colors ${draft.pinEnabled ? 'bg-glow-500' : 'bg-obsidian-600'}`}
              >
                <span
                  className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${draft.pinEnabled ? 'translate-x-5' : ''}`}
                />
              </button>
            </div>
            {draft.pinEnabled && (
              <div>
                <label className="label" htmlFor="new-pin">Set / change PIN (4 digits)</label>
                <input
                  id="new-pin"
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  className="input-field text-center text-lg tracking-[0.5em]"
                  placeholder="••••"
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value.replace(/\D/g, ''))}
                />
                <p className="text-[11px] text-ink-faint mt-1.5">Leave blank to keep your existing PIN.</p>
              </div>
            )}
          </div>

          <InfoBanner>
            Keys are stored only on this device (browser storage). A live Razorpay key enables real checkout; without it,
            the Pricing page offers a safe demo top-up for testing.
          </InfoBanner>

          <button onClick={save} className="btn-primary w-full py-2.5 text-sm">
            {saved ? 'Saved!' : 'Save settings'}
          </button>
        </div>
      )}
    </Modal>
  );
}
