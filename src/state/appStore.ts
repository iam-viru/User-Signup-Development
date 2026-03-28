import type { AppState, FlowStep } from '../types';
import { saveFlowState, clearFlowState } from '../utils/storage';

const INITIAL_STATE: AppState = {
  step: 'signup',
  signupData: {},
  verifiedEmail: null,
  selectedDid: null,
  reservation: null,
  sessionId: null,
  error: null,
  loading: false,
};

type Listener = (state: AppState) => void;

class AppStore {
  private state: AppState = { ...INITIAL_STATE };
  private listeners: Map<string, Set<Listener>> = new Map();
  // '_any_' subscribers are notified on every setState call
  private globalListeners: Set<Listener> = new Set();

  getState(): Readonly<AppState> {
    return this.state;
  }

  setState(partial: Partial<AppState>): void {
    this.state = { ...this.state, ...partial };
    this.persist();
    this.notify(Object.keys(partial));
  }

  /** Subscribe to changes on a specific state key. Returns an unsubscribe function. */
  subscribe(key: keyof AppState, cb: Listener): () => void {
    if (!this.listeners.has(key)) {
      this.listeners.set(key, new Set());
    }
    this.listeners.get(key)!.add(cb);
    return () => this.listeners.get(key)?.delete(cb);
  }

  /** Subscribe to any state change. Returns an unsubscribe function. */
  subscribeAll(cb: Listener): () => void {
    this.globalListeners.add(cb);
    return () => this.globalListeners.delete(cb);
  }

  reset(): void {
    this.state = { ...INITIAL_STATE };
    clearFlowState();
    this.notify(Object.keys(INITIAL_STATE));
  }

  private persist(): void {
    const { step, signupData, verifiedEmail, selectedDid, reservation, sessionId } = this.state;
    // Never persist password
    const { password: _omit, ...safeSignupData } = signupData as { name?: string; email?: string; password?: string };
    if (step === 'complete') {
      clearFlowState();
    } else {
      saveFlowState({ step, signupData: safeSignupData, verifiedEmail, selectedDid, reservation, sessionId });
    }
  }

  private notify(changedKeys: string[]): void {
    for (const key of changedKeys) {
      this.listeners.get(key)?.forEach(cb => cb(this.state));
    }
    this.globalListeners.forEach(cb => cb(this.state));
  }
}

export const store = new AppStore();

/** Helper: navigate to the next step */
export function navigateTo(step: FlowStep): void {
  store.setState({ step, error: null });
}
