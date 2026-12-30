import { useState, type FormEvent } from 'react';
import { Mail, Lock, Sparkles } from 'lucide-react';
import { Modal } from './Modal';
import { Spinner } from './Spinner';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  auth: {
    signUp: (email: string, password: string) => { ok: boolean; error?: string };
    logIn: (email: string, password: string) => { ok: boolean; error?: string };
  };
  freeCredits: number;
}

export function AuthModal({ open, onClose, auth, freeCredits }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const result = mode === 'signup' ? auth.signUp(email, password) : auth.logIn(email, password);
    setBusy(false);
    if (!result.ok) {
      setError(result.error ?? 'Something went wrong.');
      return;
    }
    setEmail('');
    setPassword('');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={mode === 'signup' ? 'Create your account' : 'Welcome back'}>
      <form onSubmit={submit} className="space-y-4">
        {mode === 'signup' && (
          <div className="rounded-xl border border-glow-400/25 bg-glow-500/10 px-4 py-3 flex items-start gap-2.5">
            <Sparkles size={16} className="text-glow-300 shrink-0 mt-0.5" />
            <p className="text-xs text-glow-100 leading-relaxed">
              Sign up now and get <span className="font-bold">{freeCredits} free demo credits</span> — enough for two 3s
              cinematic videos.
            </p>
          </div>
        )}

        <div>
          <label className="label" htmlFor="auth-email">Email</label>
          <div className="relative">
            <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              id="auth-email"
              type="email"
              autoComplete="email"
              className="input-field pl-10"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="auth-pass">Password</label>
          <div className="relative">
            <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-faint" />
            <input
              id="auth-pass"
              type="password"
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              className="input-field pl-10"
              placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>

        {error && <p className="text-xs text-danger leading-relaxed">{error}</p>}

        <button type="submit" disabled={busy} className="btn-primary w-full py-2.5 text-sm">
          {busy ? <Spinner size={16} /> : mode === 'signup' ? 'Create account' : 'Log in'}
        </button>

        <p className="text-center text-xs text-ink-faint">
          {mode === 'signup' ? 'Already have an account?' : 'New to Lumeo?'}{' '}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'signup' ? 'login' : 'signup');
              setError(null);
            }}
            className="text-glow-300 font-semibold hover:text-glow-200"
          >
            {mode === 'signup' ? 'Log in' : 'Create one free'}
          </button>
        </p>
      </form>
    </Modal>
  );
}
