import { createCountdown, formatCountdown } from '../utils/timer';
import type { Countdown } from '../utils/timer';
import type { DidReservation } from '../types';

export class ReservationTimer {
  private countdown: Countdown | null = null;

  mount(container: HTMLElement, reservation: DidReservation, onExpire: () => void): void {
    this.render(container);
    this.countdown = createCountdown(
      reservation.expiresAt,
      (ms) => this.onTick(ms),
      () => {
        this.showExpired(container);
        onExpire();
      },
    );
    this.countdown.start();
  }

  unmount(): void {
    this.countdown?.stop();
    this.countdown = null;
  }

  private render(container: HTMLElement): void {
    container.innerHTML = `
      <div class="reservation-timer" id="res-timer">
        <span>⏱</span>
        <span>Number reserved for</span>
        <span class="reservation-timer__time" id="res-time">10:00</span>
      </div>
    `;
  }

  private onTick(ms: number): void {
    const el = document.getElementById('res-time');
    const timer = document.getElementById('res-timer');
    if (!el || !timer) return;
    el.textContent = formatCountdown(ms);
    if (ms < 60_000) timer.classList.add('reservation-timer--urgent');
  }

  private showExpired(container: HTMLElement): void {
    container.innerHTML = `
      <div class="alert alert--error">
        Your reservation expired. Please select a new DID number.
      </div>
    `;
  }
}
