import { store, navigateTo } from '../state/appStore';
import { validateEmail, validateName, validatePassword } from '../utils/validator';
import { sanitizeInput } from '../utils/sanitizer';
import { checkEmailExists, sendOtp } from '../services/authService';
import { showToast } from './Notification';

const STEP_INDEX = 1;

function stepBar(active: number): string {
  return `<div class="step-bar">${[1,2,3,4,5].map(i =>
    `<div class="step-bar__item${i < active ? ' step-bar__item--done' : i === active ? ' step-bar__item--active' : ''}"></div>`
  ).join('')}</div>`;
}

export class SignupForm {
  private container: HTMLElement | null = null;
  private emailCheckTimeout: ReturnType<typeof setTimeout> | null = null;

  mount(container: HTMLElement): void {
    this.container = container;
    this.render();
  }

  unmount(): void {
    if (this.emailCheckTimeout) clearTimeout(this.emailCheckTimeout);
    this.container = null;
  }

  private render(): void {
    if (!this.container) return;
    const state = store.getState();
    this.container.innerHTML = `
      <div class="card">
        ${stepBar(STEP_INDEX)}
        <h1>Create your account</h1>
        <p class="subtitle">Enter your details to get started.</p>
        <form id="signup-form" novalidate>
          <div class="form-group" id="name-group">
            <label for="name">Full name</label>
            <input type="text" id="name" name="name" autocomplete="name"
              value="${sanitizeInput(state.signupData.name ?? '')}" placeholder="Jane Smith" />
            <div class="field-error" id="name-error"></div>
          </div>
          <div class="form-group" id="email-group">
            <label for="email">Email address</label>
            <input type="email" id="email" name="email" autocomplete="email"
              value="${sanitizeInput(state.signupData.email ?? '')}" placeholder="jane@example.com" />
            <div class="field-error" id="email-error"></div>
          </div>
          <div class="form-group" id="password-group">
            <label for="password">Password</label>
            <input type="password" id="password" name="password" autocomplete="new-password"
              placeholder="Min 8 characters" />
            <div class="password-strength" id="pw-strength" style="display:none">
              <div class="strength-bar">
                <div class="strength-bar__segment" id="seg0"></div>
                <div class="strength-bar__segment" id="seg1"></div>
                <div class="strength-bar__segment" id="seg2"></div>
                <div class="strength-bar__segment" id="seg3"></div>
              </div>
              <div class="strength-label" id="strength-label"></div>
            </div>
            <div class="field-error" id="password-error"></div>
          </div>
          <button type="submit" class="btn btn--primary" id="submit-btn">
            Continue
          </button>
        </form>
      </div>
    `;
    this.bindEvents();
  }

  private bindEvents(): void {
    const form = document.getElementById('signup-form') as HTMLFormElement;
    const nameInput = document.getElementById('name') as HTMLInputElement;
    const emailInput = document.getElementById('email') as HTMLInputElement;
    const passwordInput = document.getElementById('password') as HTMLInputElement;

    nameInput.addEventListener('blur', () => this.validateNameField());
    emailInput.addEventListener('blur', () => this.validateEmailField());
    emailInput.addEventListener('input', () => this.scheduleEmailCheck());
    passwordInput.addEventListener('input', () => this.updatePasswordStrength());
    passwordInput.addEventListener('blur', () => this.validatePasswordField());
    form.addEventListener('submit', (e) => { e.preventDefault(); void this.handleSubmit(); });
  }

  private validateNameField(): boolean {
    const val = (document.getElementById('name') as HTMLInputElement).value;
    const error = validateName(val);
    this.setFieldError('name-error', 'name', error);
    return !error;
  }

  private validateEmailField(): boolean {
    const val = (document.getElementById('email') as HTMLInputElement).value;
    const error = validateEmail(val);
    this.setFieldError('email-error', 'email', error);
    return !error;
  }

  private validatePasswordField(): boolean {
    const val = (document.getElementById('password') as HTMLInputElement).value;
    const errors = validatePassword(val);
    const error = errors.length ? `Missing: ${errors.join(', ')}` : null;
    this.setFieldError('password-error', 'password', error);
    return errors.length === 0;
  }

  private setFieldError(errorId: string, inputId: string, error: string | null): void {
    const el = document.getElementById(errorId) as HTMLElement;
    const input = document.getElementById(inputId) as HTMLInputElement;
    el.textContent = error ?? '';
    input.classList.toggle('input--error', !!error);
    input.classList.toggle('input--success', !error && input.value.length > 0);
  }

  private scheduleEmailCheck(): void {
    if (this.emailCheckTimeout) clearTimeout(this.emailCheckTimeout);
    this.emailCheckTimeout = setTimeout(() => void this.checkEmail(), 500);
  }

  private async checkEmail(): Promise<void> {
    const email = (document.getElementById('email') as HTMLInputElement).value;
    if (!email || validateEmail(email)) return;
    const exists = await checkEmailExists(email);
    if (exists) {
      this.setFieldError('email-error', 'email', 'An account with this email already exists.');
    }
  }

  private updatePasswordStrength(): void {
    const val = (document.getElementById('password') as HTMLInputElement).value;
    const strengthEl = document.getElementById('pw-strength') as HTMLElement;
    if (!val) { strengthEl.style.display = 'none'; return; }
    strengthEl.style.display = '';

    const errors = validatePassword(val);
    const score = 4 - errors.length; // 0-4
    const levels = ['', 'weak', 'fair', 'fair', 'strong'];
    const labels = ['', 'Weak', 'Fair', 'Good', 'Strong'];
    const level = levels[score] || '';

    for (let i = 0; i < 4; i++) {
      const seg = document.getElementById(`seg${i}`) as HTMLElement;
      seg.className = `strength-bar__segment${i < score ? ` strength-bar__segment--${level}` : ''}`;
    }
    (document.getElementById('strength-label') as HTMLElement).textContent = labels[score] || '';
  }

  private async handleSubmit(): Promise<void> {
    const nameOk = this.validateNameField();
    const emailOk = this.validateEmailField();
    const pwOk = this.validatePasswordField();
    if (!nameOk || !emailOk || !pwOk) return;

    const name = sanitizeInput((document.getElementById('name') as HTMLInputElement).value);
    const email = sanitizeInput((document.getElementById('email') as HTMLInputElement).value);
    const password = (document.getElementById('password') as HTMLInputElement).value;

    const btn = document.getElementById('submit-btn') as HTMLButtonElement;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Sending code…';

    const exists = await checkEmailExists(email);
    if (exists) {
      this.setFieldError('email-error', 'email', 'An account with this email already exists.');
      btn.disabled = false;
      btn.textContent = 'Continue';
      return;
    }

    const result = await sendOtp(email);
    if (!result.success) {
      showToast(result.error ?? 'Failed to send verification email.', 'error');
      btn.disabled = false;
      btn.textContent = 'Continue';
      return;
    }

    store.setState({ signupData: { name, email, password } });
    navigateTo('verify-email');
  }
}
