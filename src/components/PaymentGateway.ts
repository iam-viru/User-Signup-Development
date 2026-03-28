import { store, navigateTo } from '../state/appStore';
import { createCheckoutSession } from '../services/paymentService';
import { showToast } from './Notification';

function stepBar(active: number): string {
  return `<div class="step-bar">${[1,2,3,4,5].map(i =>
    `<div class="step-bar__item${i < active ? ' step-bar__item--done' : i === active ? ' step-bar__item--active' : ''}"></div>`
  ).join('')}</div>`;
}

export class PaymentGateway {
  private container: HTMLElement | null = null;

  mount(container: HTMLElement): void {
    this.container = container;
    const state = store.getState();
    if (!state.selectedDid || !state.reservation) {
      navigateTo('select-did');
      return;
    }
    this.render();
  }

  unmount(): void {
    this.container = null;
  }

  private render(): void {
    if (!this.container) return;
    const { selectedDid, signupData } = store.getState();
    if (!selectedDid) return;

    this.container.innerHTML = `
      <div class="card">
        ${stepBar(4)}
        <h1>Complete payment</h1>
        <p class="subtitle">Review your selection and pay securely via Stripe.</p>
        <div class="payment-summary">
          <div class="payment-summary__row">
            <span class="payment-summary__label">DID number</span>
            <span class="payment-summary__value" style="font-family:monospace">${selectedDid.number}</span>
          </div>
          <div class="payment-summary__row">
            <span class="payment-summary__label">Region</span>
            <span class="payment-summary__value">${selectedDid.region}</span>
          </div>
          <div class="payment-summary__row">
            <span class="payment-summary__label">Type</span>
            <span class="payment-summary__value" style="text-transform:capitalize">${selectedDid.type}</span>
          </div>
          <div class="payment-summary__row">
            <span class="payment-summary__label">Account email</span>
            <span class="payment-summary__value">${signupData.email ?? ''}</span>
          </div>
          <div class="payment-summary__row payment-summary__total">
            <span class="payment-summary__label">Total today</span>
            <span class="payment-summary__value">$${selectedDid.monthlyRate.toFixed(2)}</span>
          </div>
        </div>
        <div id="payment-error"></div>
        <button class="btn btn--primary" id="pay-btn">
          Pay with Stripe
        </button>
        <button class="btn btn--secondary" id="back-btn" style="margin-top:10px">
          ← Change number
        </button>
        <p style="font-size:.75rem;color:var(--color-text-muted);text-align:center;margin-top:14px">
          Secured by Stripe. We never store your card details.
        </p>
      </div>
    `;

    document.getElementById('pay-btn')!.addEventListener('click', () => void this.handleStripeCheckout());
    document.getElementById('back-btn')!.addEventListener('click', () => navigateTo('select-did'));
  }

  private async handleStripeCheckout(): Promise<void> {
    const state = store.getState();
    if (!state.selectedDid || !state.reservation) { navigateTo('select-did'); return; }

    const btn = document.getElementById('pay-btn') as HTMLButtonElement;
    btn.disabled = true;
    btn.innerHTML = '<span class="spinner"></span> Redirecting…';

    const origin = window.location.origin;
    const session = await createCheckoutSession({
      email: state.signupData.email ?? '',
      didId: state.selectedDid.id,
      reservationId: state.reservation.reservationId,
      successUrl: `${origin}/?payment=success`,
      cancelUrl: `${origin}/?payment=cancel`,
    });

    if (!session) {
      const errEl = document.getElementById('payment-error') as HTMLElement;
      errEl.innerHTML = '<div class="alert alert--error">Could not start payment. Please try again.</div>';
      btn.disabled = false;
      btn.textContent = 'Pay with Stripe';
      return;
    }

    // Navigate to Stripe hosted checkout
    window.location.href = session.checkoutUrl;
  }
}
