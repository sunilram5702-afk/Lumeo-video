import { useCallback, useEffect, useState } from 'react';
import { readJSON, writeJSON, removeKey, uid } from './storage';
import type { User } from './types';

const USERS_KEY = 'users';
const SESSION_KEY = 'session';
const CREDITS_KEY = 'credits';

interface StoredUser extends User {
  password: string; // mock only — replaced by Supabase Auth in production
}

export const FREE_SIGNUP_CREDITS = 5;

function loadCredits(): Record<string, number> {
  return readJSON<Record<string, number>>(CREDITS_KEY, {});
}

export function useAuth() {
  const [user, setUser] = useState<User | null>(() => readJSON<User | null>(SESSION_KEY, null));
  const [credits, setCredits] = useState<number>(() => {
    const u = readJSON<User | null>(SESSION_KEY, null);
    if (!u) return 0;
    return loadCredits()[u.id] ?? 0;
  });

  useEffect(() => {
    writeJSON(SESSION_KEY, user);
    if (user) {
      const c = loadCredits();
      setCredits(c[user.id] ?? 0);
    }
  }, [user]);

  const getCreditsFor = useCallback((userId: string): number => {
    return loadCredits()[userId] ?? 0;
  }, []);

  const setCreditsFor = useCallback((userId: string, value: number) => {
    const c = loadCredits();
    c[userId] = Math.max(0, value);
    writeJSON(CREDITS_KEY, c);
    if (value <= 0) delete c[userId];
    writeJSON(CREDITS_KEY, c);
  }, []);

  const signUp = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      const clean = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return { ok: false, error: 'Enter a valid email address.' };
      if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters.' };
      const users = readJSON<StoredUser[]>(USERS_KEY, []);
      if (users.some((u) => u.email === clean)) return { ok: false, error: 'An account with this email already exists. Please log in.' };
      const newUser: StoredUser = { id: uid(), email: clean, password };
      users.push(newUser);
      writeJSON(USERS_KEY, users);
      setCreditsFor(newUser.id, FREE_SIGNUP_CREDITS);
      setUser({ id: newUser.id, email: newUser.email });
      return { ok: true };
    },
    [setCreditsFor]
  );

  const logIn = useCallback(
    (email: string, password: string): { ok: boolean; error?: string } => {
      const clean = email.trim().toLowerCase();
      const users = readJSON<StoredUser[]>(USERS_KEY, []);
      const found = users.find((u) => u.email === clean);
      if (!found || found.password !== password) return { ok: false, error: 'Invalid email or password.' };
      setUser({ id: found.id, email: found.email });
      return { ok: true };
    },
    []
  );

  const logOut = useCallback(() => {
    setUser(null);
    setCredits(0);
    removeKey(SESSION_KEY);
  }, []);

  const spendCredits = useCallback(
    (amount: number): boolean => {
      if (!user) return false;
      const current = loadCredits()[user.id] ?? 0;
      if (current < amount) return false;
      setCreditsFor(user.id, current - amount);
      setCredits(current - amount);
      return true;
    },
    [user, setCreditsFor]
  );

  const refundCredits = useCallback(
    (amount: number) => {
      if (!user) return;
      const current = loadCredits()[user.id] ?? 0;
      setCreditsFor(user.id, current + amount);
      setCredits(current + amount);
    },
    [user, setCreditsFor]
  );

  const addCredits = useCallback(
    (amount: number) => {
      if (!user) return;
      const current = loadCredits()[user.id] ?? 0;
      setCreditsFor(user.id, current + amount);
      setCredits(current + amount);
    },
    [user, setCreditsFor]
  );

  return { user, credits, signUp, logIn, logOut, spendCredits, refundCredits, addCredits, getCreditsFor };
}

export type AuthApi = ReturnType<typeof useAuth>;
