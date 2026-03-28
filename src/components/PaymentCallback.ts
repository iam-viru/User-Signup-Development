import { store, navigateTo } from '../state/appStore';
import { getSessionStatus } from '../services/paymentService';
import type { PaymentStatus } from '../types';

export class PaymentCallback {
  private container: HTMLElement | null = null;

  mount(container: HTMLElement, sessionId: string, paymentResult: 'success' | 'cancel'): void {
    this.container = container;
    if (paymentResult === 'cancel') {
      this.renderCancelled();
      return;
    }
    this.renderVerifying();
    void this.verifyPayment(sessionId);
  }

  unmount(): void {
    this.container = null;
  }

  private renderVerifying(): void {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="card" style="text-align:center;padding:48px 32px">
        <span class="spinner" style="width:36px;height:36px;border-width:4px"></span>
        <h2 style="margin-top:20px">Verifying payment…</h2>
        <p class="subtitle">Please wait while we confirm your payment.</p>
      </div>
    `;
  }

  private renderCancelled(): void {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="card" style="text-align:center">
        <div style="font-size:2.5rem;margin-bottom:12px">✕</div>
        <h2>Payment cancelled</h2>
        <p class="subtitle" style="margin-bottom:24px">No charge was made. You can try again or choose a different number.</p>
        <button class="btn btn--primary" id="retry-btn">Try again</button>
        <button class="btn btn--secondary" style="margin-top:10px" id="change-btn">Choose a different number</button>
      </div>
    `;
    document.getElementById('retry-btn')!.addEventListener('click', () => navigateTo('payment'));
    document.getElementById('change-btn')!.addEventListener('click', () => navigateTo('select-did'));
  }

  private renderFailed(message: string): void {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="card" style="text-align:center">
        <div class="alert alert--error">${message}</div>
        <button class="btn btn--primary" style="margin-top:16px" id="retry-btn">Try again</button>
      </div>
    `;
    document.getElementById('retry-btn')!.addEventListener('click', () => navigateTo('payment'));
  }

  private async verifyPayment(sessionId: string): Promise<void> {
    let status: PaymentStatus = 'unpaid';
    let attempts = 0;
    const maxAttempts = 6;

    // Poll until confirmed or max attempts reached (handles slight Stripe delay)
    while (attempts < maxAttempts) {
      const result = await getSessionStatus(sessionId);
      status = result.status;
      if (status === 'paid') break;
      if (status === 'expired') break;
      attempts++;
      await new Promise(r => setTimeout(r, 1500));
    }

    if (status === 'paid') {
      store.setState({ sessionId });
      navigateTo('provisioning');
    } else if (status === 'expired') {
      this.renderFailed('Your payment session expired. Please start a new payment.');
    } else {
      this.renderFailed('Payment could not be confirmed. If you were charged, please contact support.');
    }
  }
}
