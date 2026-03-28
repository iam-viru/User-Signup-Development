import type { PersistedFlowState } from '../types';

const STORAGE_KEY = 'signup_flow_state';

/** Save safe (non-sensitive) flow state to sessionStorage. Passwords are never stored. */
export function saveFlowState(state: PersistedFlowState): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // sessionStorage may be unavailable in private browsing — fail silently
  }
}

/** Load previously saved flow state, or null if none exists. */
export function loadFlowState(): PersistedFlowState | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PersistedFlowState;
  } catch {
    return null;
  }
}

/** Clear all flow state (called on completion or logout). */
export function clearFlowState(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
}
