import { sanitizeInput } from '../utils/sanitizer';
import { validateEmail } from '../utils/validator';
import { showToast } from './Notification';
import { api } from '../services/apiClient';
import { clearFlowState } from '../utils/storage';

export class LoginForm {
  private container: HTMLElement | null = null;

  mount(container: HTMLElement): void {
    this.container = container;
    clearFlowState(); // ensure any leftover signup state is wiped
    this.render();
  }

  unmount(): void {
    this.container = null;
  }

  private render(): void {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="card">
        <h1>Welcome back</h1>
        <p class="subtitle">Sign in to your account.</p>
        <div id="login-alert"></div>
        <form id="login-form" novalidate>
          <div class="form-group">
            <label for="login-email">Email address</label>
            <input type="email" id="login-email" autocomplete="email" placeholder="jane@example.com" />
            <div class="field-error" id="login-email-error"></div>
          </div>
          <div class="form-group">
            <label for="login-password">Password</label>
            <input type="password" id="login-password" autocomplete="current-password" placeholder="Your password" />
            <div class="field-error" id="login-password-error"></div>
          </div>
          <button type="submit" class="btn btn--primary" id="login-btn">Log In</button>
        </form>
        <p style="text-align:center;font-size:.875rem;color:var(--color-text-muted);margin-top:16px">
          Don't have an account?
          <a href="/" style="color:var(--color-primary);font-weight:600">Sign up</a>
        </p>
      </div>
    `;
    document.getElementById('login-form')!.addEventListener('submit', (e) => {
      e.preventDefault();
      void this.handleSubmit();
    });
  }

  private async handleSubmit(): Promise<void> {
    const email = sanitizeInput((document.getElementById('login-email') as HTMLInputElement).value);
    const password = (document.getElementById('login-password') as HTMLInputElement).value;

    // Client-side validation
    const emailErr = validateEmail(email);
    (document.getElementById('login-email-error') as HTMLElement).textContent = emailErr ?? '';
    (document.getElementById('login-email') as HTMLInputElement).classList.toggle('input--error', !!emailErr);
    if (emailErr) return;

    if (!password) {
      (document.getElementById('login-password-error') as HTMLElement).textContent = 'Password is required.';
      (document.getElementById('login-password') as HTMLInputElement).classList.add('input--error');
      return;
    }

    const btn = document.getElementById('login-btn') as HTMLButtonElement;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Signing in…';

    const res = await api.post<{ success: boolean; message?: string }>(
      '/api/auth/login',
      { email, password },
    );

    if (res.error || !res.data?.success) {
      const alertEl = document.getElementById('login-alert') as HTMLElement;
      alertEl.innerHTML = `<div class="alert alert--error">${res.error ?? res.data?.message ?? 'Invalid email or password.'}</div>`;
      btn.disabled = false;
      btn.textContent = 'Log In';
      return;
    }

    showToast('Signed in successfully!', 'success');
    // Redirect to dashboard or home after login
    setTimeout(() => { window.location.href = '/'; }, 1000);
  }
}
