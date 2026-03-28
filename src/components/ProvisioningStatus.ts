import { store, navigateTo } from '../state/appStore';
import { completeProvisioning } from '../services/provisioningService';
import { showToast } from './Notification';

type StepStatus = 'pending' | 'running' | 'done' | 'error';

interface ProvisionStep {
  id: string;
  label: string;
  status: StepStatus;
}

const STEPS: ProvisionStep[] = [
  { id: 'account', label: 'Creating your account', status: 'pending' },
  { id: 'did', label: 'Assigning your DID number', status: 'pending' },
  { id: 'record', label: 'Recording transaction', status: 'pending' },
  { id: 'email', label: 'Sending welcome email', status: 'pending' },
];

const ICONS: Record<StepStatus, string> = {
  pending: '○',
  running: '…',
  done: '✓',
  error: '✕',
};

export class ProvisioningStatus {
  private container: HTMLElement | null = null;
  private steps: ProvisionStep[] = STEPS.map(s => ({ ...s }));

  mount(container: HTMLElement): void {
    this.container = container;
    const state = store.getState();
    if (!state.sessionId) { navigateTo('payment'); return; }
    this.render();
    void this.runProvisioning();
  }

  unmount(): void {
    this.container = null;
  }

  private render(): void {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="card">
        <div style="text-align:center;margin-bottom:24px">
          <span class="spinner" style="width:36px;height:36px;border-width:4px;color:var(--color-primary)"></span>
          <h2 style="margin-top:16px">Setting up your account</h2>
          <p class="subtitle">This only takes a moment…</p>
        </div>
        <ul class="provision-steps" id="provision-steps">
          ${this.renderSteps()}
        </ul>
      </div>
    `;
  }

  private renderSteps(): string {
    return this.steps.map(step => `
      <li class="provision-step provision-step--${step.status}" id="step-${step.id}">
        <div class="provision-step__icon">${step.status === 'running' ? '<span class="spinner" style="width:14px;height:14px;border-width:2px"></span>' : ICONS[step.status]}</div>
        <span>${step.label}</span>
      </li>
    `).join('');
  }

  private updateStep(id: string, status: StepStatus): void {
    const step = this.steps.find(s => s.id === id);
    if (step) step.status = status;

    const el = document.getElementById(`step-${id}`);
    if (!el) return;
    el.className = `provision-step provision-step--${status}`;
    el.querySelector('.provision-step__icon')!.innerHTML =
      status === 'running'
        ? '<span class="spinner" style="width:14px;height:14px;border-width:2px"></span>'
        : ICONS[status];
  }

  private renderComplete(loginUrl: string): void {
    if (!this.container) return;
    const state = store.getState();
    this.container.innerHTML = `
      <div class="card" style="text-align:center">
        <div class="complete-icon">✓</div>
        <h1>You're all set!</h1>
        <p class="subtitle">Your account has been created and your number is ready.</p>
        <div class="complete-did">${state.selectedDid?.number ?? ''}</div>
        <p style="font-size:.875rem;color:var(--color-text-muted);margin-bottom:24px">
          A welcome email has been sent to <strong>${state.signupData.email ?? ''}</strong>.
        </p>
        <a href="${loginUrl}" class="btn btn--primary">Log In to Your Account →</a>
      </div>
    `;
  }

  private async runProvisioning(): Promise<void> {
    const state = store.getState();
    const { signupData, selectedDid, sessionId, reservation } = state;

    this.updateStep('account', 'running');

    const result = await completeProvisioning({
      email: signupData.email ?? '',
      name: signupData.name ?? '',
      password: signupData.password ?? '',
      didId: selectedDid?.id ?? '',
      sessionId: sessionId ?? '',
      reservationId: reservation?.reservationId ?? '',
    });

    // Simulate visible step progression for UX
    this.updateStep('account', result.success ? 'done' : 'error');

    if (!result.success) {
      showToast(result.error ?? 'Account setup failed. Please contact support.', 'error');
      return;
    }

    this.updateStep('did', 'done');
    await new Promise(r => setTimeout(r, 300));
    this.updateStep('record', 'done');
    await new Promise(r => setTimeout(r, 300));
    this.updateStep('email', 'done');

    store.setState({ step: 'complete' });
    this.renderComplete(result.loginUrl ?? '#');
  }
}
