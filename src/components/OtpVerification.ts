import { store, navigateTo } from '../state/appStore';
import { verifyOtp, sendOtp } from '../services/authService';
import { showToast } from './Notification';

const RESEND_COOLDOWN_S = 60;

function stepBar(active: number): string {
  return `<div class="step-bar">${[1,2,3,4,5].map(i =>
    `<div class="step-bar__item${i < active ? ' step-bar__item--done' : i === active ? ' step-bar__item--active' : ''}"></div>`
  ).join('')}</div>`;
}

export class OtpVerification {
  private container: HTMLElement | null = null;
  private cooldownInterval: ReturnType<typeof setInterval> | null = null;
  private cooldownRemaining = 0;

  mount(container: HTMLElement): void {
    this.container = container;
    this.render();
    this.startResendCooldown(RESEND_COOLDOWN_S);
  }

  unmount(): void {
    if (this.cooldownInterval) clearInterval(this.cooldownInterval);
    this.container = null;
  }

  private render(): void {
    if (!this.container) return;
    const email = store.getState().signupData.email ?? '';
    this.container.innerHTML = `
      <div class="card">
        ${stepBar(2)}
        <h1>Check your email</h1>
        <p class="subtitle">We sent a 6-digit code to <strong>${email}</strong>. Enter it below.</p>
        <div id="otp-error"></div>
        <div class="otp-inputs" id="otp-inputs">
          ${[0,1,2,3,4,5].map(i => `<input type="text" inputmode="numeric" maxlength="1" id="otp-${i}" aria-label="Digit ${i+1}" />`).join('')}
        </div>
        <button class="btn btn--primary" id="verify-btn" disabled>Verify Code</button>
        <div class="resend-row">
          Didn't receive it?
          <button class="resend-btn" id="resend-btn" disabled>Resend (<span id="resend-countdown">${RESEND_COOLDOWN_S}s</span>)</button>
        </div>
      </div>
    `;
    this.bindEvents();
  }

  private bindEvents(): void {
    for (let i = 0; i < 6; i++) {
      const input = document.getElementById(`otp-${i}`) as HTMLInputElement;
      input.addEventListener('input', () => this.handleInput(i));
      input.addEventListener('keydown', (e) => this.handleKeydown(e, i));
      input.addEventListener('paste', (e) => this.handlePaste(e));
    }
    document.getElementById('verify-btn')!.addEventListener('click', () => void this.handleVerify());
    document.getElementById('resend-btn')!.addEventListener('click', () => void this.handleResend());
  }

  private handleInput(index: number): void {
    const input = document.getElementById(`otp-${index}`) as HTMLInputElement;
    const val = input.value.replace(/\D/g, '').slice(-1);
    input.value = val;
    input.classList.toggle('otp--filled', !!val);

    if (val && index < 5) {
      (document.getElementById(`otp-${index + 1}`) as HTMLInputElement).focus();
    }
    this.updateVerifyButton();
  }

  private handleKeydown(e: KeyboardEvent, index: number): void {
    if (e.key === 'Backspace') {
      const input = document.getElementById(`otp-${index}`) as HTMLInputElement;
      if (!input.value && index > 0) {
        (document.getElementById(`otp-${index - 1}`) as HTMLInputElement).focus();
      }
    }
  }

  private handlePaste(e: ClipboardEvent): void {
    e.preventDefault();
    const text = e.clipboardData?.getData('text') ?? '';
    const digits = text.replace(/\D/g, '').slice(0, 6);
    digits.split('').forEach((d, i) => {
      const input = document.getElementById(`otp-${i}`) as HTMLInputElement;
      if (input) { input.value = d; input.classList.add('otp--filled'); }
    });
    this.updateVerifyButton();
  }

  private getOtpValue(): string {
    return [0,1,2,3,4,5].map(i => (document.getElementById(`otp-${i}`) as HTMLInputElement).value).join('');
  }

  private updateVerifyButton(): void {
    const btn = document.getElementById('verify-btn') as HTMLButtonElement;
    btn.disabled = this.getOtpValue().length < 6;
  }

  private async handleVerify(): Promise<void> {
    const otp = this.getOtpValue();
    const email = store.getState().signupData.email ?? '';
    const btn = document.getElementById('verify-btn') as HTMLButtonElement;

    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Verifying…';

    const result = await verifyOtp(email, otp);
    if (!result.verified) {
      const errEl = document.getElementById('otp-error') as HTMLElement;
      errEl.innerHTML = `<div class="alert alert--error">${result.error ?? 'Invalid code. Please try again.'}</div>`;
      btn.disabled = false;
      btn.textContent = 'Verify Code';
      return;
    }

    store.setState({ verifiedEmail: email });
    navigateTo('select-did');
  }

  private async handleResend(): Promise<void> {
    const email = store.getState().signupData.email ?? '';
    const btn = document.getElementById('resend-btn') as HTMLButtonElement;
    btn.disabled = true;

    const result = await sendOtp(email);
    if (!result.success) {
      showToast(result.error ?? 'Failed to resend code.', 'error');
    } else {
      showToast('A new code has been sent.', 'success');
      this.startResendCooldown(RESEND_COOLDOWN_S);
    }
  }

  private startResendCooldown(seconds: number): void {
    if (this.cooldownInterval) clearInterval(this.cooldownInterval);
    this.cooldownRemaining = seconds;
    this.updateCooldownUI();
    this.cooldownInterval = setInterval(() => {
      this.cooldownRemaining--;
      this.updateCooldownUI();
      if (this.cooldownRemaining <= 0) {
        clearInterval(this.cooldownInterval!);
        this.cooldownInterval = null;
      }
    }, 1000);
  }

  private updateCooldownUI(): void {
    const countdown = document.getElementById('resend-countdown');
    const btn = document.getElementById('resend-btn') as HTMLButtonElement | null;
    if (!btn) return;
    if (this.cooldownRemaining > 0) {
      // Only update the span text — avoids destroying the <span> element
      if (countdown) countdown.textContent = `${this.cooldownRemaining}s`;
      btn.disabled = true;
    } else {
      btn.innerHTML = 'Resend code';
      btn.disabled = false;
    }
  }
}
