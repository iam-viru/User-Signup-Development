import { store } from './state/appStore';
import type { FlowStep } from './types';
import { SignupForm } from './components/SignupForm';
import { OtpVerification } from './components/OtpVerification';
import { DidSelector } from './components/DidSelector';
import { PaymentGateway } from './components/PaymentGateway';
import { PaymentCallback } from './components/PaymentCallback';
import { ProvisioningStatus } from './components/ProvisioningStatus';

type Mountable = {
  mount(container: HTMLElement, ...args: unknown[]): void;
  unmount(): void;
};

/** Guard rules: what state must exist to enter a step */
const GUARDS: Partial<Record<FlowStep, () => FlowStep | null>> = {
  'verify-email': () => {
    const { signupData } = store.getState();
    return signupData.email ? null : 'signup';
  },
  'select-did': () => {
    const { verifiedEmail } = store.getState();
    return verifiedEmail ? null : 'signup';
  },
  'payment': () => {
    const { reservation } = store.getState();
    return reservation ? null : 'select-did';
  },
  'provisioning': () => {
    const { sessionId } = store.getState();
    return sessionId ? null : 'payment';
  },
};

let currentComponent: Mountable | null = null;

function getContainer(): HTMLElement {
  return document.getElementById('app-container') as HTMLElement;
}

function mount(step: FlowStep): void {
  const guard = GUARDS[step];
  if (guard) {
    const redirect = guard();
    if (redirect) {
      store.setState({ step: redirect });
      return;
    }
  }

  currentComponent?.unmount();
  const container = getContainer();
  container.innerHTML = '';

  switch (step) {
    case 'signup':
      currentComponent = new SignupForm();
      currentComponent.mount(container);
      break;
    case 'verify-email':
      currentComponent = new OtpVerification();
      currentComponent.mount(container);
      break;
    case 'select-did':
      currentComponent = new DidSelector();
      currentComponent.mount(container);
      break;
    case 'payment':
      currentComponent = new PaymentGateway();
      currentComponent.mount(container);
      break;
    case 'provisioning':
      currentComponent = new ProvisioningStatus();
      currentComponent.mount(container);
      break;
    case 'complete':
      // ProvisioningStatus renders the complete screen in place
      break;
  }
}

export function initRouter(): void {
  // Handle Stripe redirect callbacks
  const params = new URLSearchParams(window.location.search);
  const paymentResult = params.get('payment') as 'success' | 'cancel' | null;
  const sessionId = params.get('session_id');

  if (paymentResult && sessionId) {
    // Clean URL without triggering a reload
    window.history.replaceState({}, '', window.location.pathname);
    currentComponent?.unmount();
    const container = getContainer();
    container.innerHTML = '';
    const callback = new PaymentCallback();
    currentComponent = callback;
    callback.mount(container, sessionId, paymentResult);
    return;
  }

  if (paymentResult === 'cancel') {
    window.history.replaceState({}, '', window.location.pathname);
    currentComponent?.unmount();
    const container = getContainer();
    container.innerHTML = '';
    const callback = new PaymentCallback();
    currentComponent = callback;
    callback.mount(container, '', 'cancel');
    return;
  }

  // Subscribe to step changes
  store.subscribe('step', (state) => mount(state.step));

  // Mount initial step
  mount(store.getState().step);
}
