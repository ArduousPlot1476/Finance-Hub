// Persistence layer — STUB.
//
// For the prototype this reads/writes localStorage so a user can leave and return
// with their answers intact. Claude Code: replace these with real calls to a
// backend / database (load on auth, debounced save, conflict handling). The rest
// of the app only depends on this module's signatures, so swapping the body here
// is all that's required.

import type { ProfileData, SkipState } from '../types';

const DATA_KEY = 'finance_hub_intake_data';
const SKIP_KEY = 'finance_hub_intake_skipped';

export function loadProfile(): ProfileData {
  try {
    const raw = localStorage.getItem(DATA_KEY);
    return raw ? (JSON.parse(raw) as ProfileData) : {};
  } catch {
    return {};
  }
}

export function saveProfile(data: ProfileData): void {
  // STUB: persist to backend instead of localStorage in production.
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
}

export function loadSkipState(): SkipState {
  try {
    const raw = localStorage.getItem(SKIP_KEY);
    return raw ? (JSON.parse(raw) as SkipState) : {};
  } catch {
    return {};
  }
}

export function saveSkipState(skipped: SkipState): void {
  // STUB: persist alongside the profile in production.
  localStorage.setItem(SKIP_KEY, JSON.stringify(skipped));
}

export function clearProfile(): void {
  // STUB: clear server-side profile in production.
  localStorage.removeItem(DATA_KEY);
  localStorage.removeItem(SKIP_KEY);
}
