import type { Settings } from './types';
import { readJSON, writeJSON } from './storage';

const SETTINGS_KEY = 'settings';

export const DEFAULT_SETTINGS: Settings = {
  apiUrl: '',
  razorpayKeyId: '',
  supabaseUrl: '',
  supabaseAnonKey: '',
  pinEnabled: false,
  pinHash: null,
};

export function loadSettings(): Settings {
  return { ...DEFAULT_SETTINGS, ...readJSON<Partial<Settings>>(SETTINGS_KEY, {}) };
}

export function saveSettings(s: Settings): void {
  writeJSON(SETTINGS_KEY, s);
}

export type ConnStatus = 'idle' | 'checking' | 'ok' | 'slow' | 'fail';

export async function testConnection(
  apiUrl: string,
  signal?: AbortSignal
): Promise<{ status: ConnStatus; message: string }> {
  const url = apiUrl.replace(/\/$/, '');
  try {
    const res = await fetch(`${url}/health`, { signal, mode: 'cors' });
    if (res.ok) return { status: 'ok', message: 'Connected — backend is reachable.' };
    if (res.status >= 400 && res.status < 500) {
      // Endpoint exists but /health may not be implemented — treat as reachable.
      return { status: 'ok', message: `Backend responded (${res.status}) — URL looks valid.` };
    }
    return { status: 'slow', message: `Backend responded with ${res.status}. Check server logs.` };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { status: 'slow', message: 'No response in 10s — server may be cold-starting or unreachable.' };
    }
    return { status: 'fail', message: 'Could not reach the URL. Check the address, CORS, or your network.' };
  }
}
