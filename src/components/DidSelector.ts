import { store, navigateTo } from '../state/appStore';
import { fetchAvailableDids, reserveDid, releaseDid } from '../services/didService';
import { ReservationTimer } from './ReservationTimer';
import { showToast } from './Notification';
import type { DidNumber, DidType } from '../types';

function stepBar(active: number): string {
  return `<div class="step-bar">${[1,2,3,4,5].map(i =>
    `<div class="step-bar__item${i < active ? ' step-bar__item--done' : i === active ? ' step-bar__item--active' : ''}"></div>`
  ).join('')}</div>`;
}

export class DidSelector {
  private container: HTMLElement | null = null;
  private dids: DidNumber[] = [];
  private filteredDids: DidNumber[] = [];
  private selectedDid: DidNumber | null = null;
  private timer: ReservationTimer | null = null;

  mount(container: HTMLElement): void {
    this.container = container;
    const state = store.getState();
    this.selectedDid = state.selectedDid;
    this.render();
    void this.fetchAndRender();

    // Restore timer if reservation already exists (page refresh)
    if (state.reservation && state.selectedDid) {
      this.mountTimer(state.reservation.expiresAt);
    }
  }

  unmount(): void {
    this.timer?.unmount();
    this.timer = null;
    this.container = null;
  }

  private render(): void {
    if (!this.container) return;
    this.container.innerHTML = `
      <div class="card card--wide">
        ${stepBar(3)}
        <h1>Choose your DID number</h1>
        <p class="subtitle">Select a phone number. It will be reserved for 10 minutes while you complete payment.</p>
        <div id="timer-container"></div>
        <div class="did-filters">
          <input class="did-search" type="text" id="did-search" placeholder="Search by number or region…" />
          <select class="did-type-filter" id="did-type-filter">
            <option value="">All types</option>
            <option value="local">Local</option>
            <option value="toll-free">Toll-free</option>
            <option value="mobile">Mobile</option>
          </select>
        </div>
        <div class="did-grid" id="did-grid">
          <div class="did-empty"><span class="spinner"></span> Loading numbers…</div>
        </div>
        <button class="btn btn--primary" id="continue-btn" disabled>Continue to Payment</button>
      </div>
    `;
    this.bindEvents();
  }

  private bindEvents(): void {
    document.getElementById('did-search')!.addEventListener('input', (e) => {
      this.filterDids((e.target as HTMLInputElement).value, this.getTypeFilter());
    });
    document.getElementById('did-type-filter')!.addEventListener('change', (e) => {
      this.filterDids(this.getSearchQuery(), (e.target as HTMLSelectElement).value as DidType | '');
    });
    document.getElementById('continue-btn')!.addEventListener('click', () => this.handleContinue());
  }

  private getSearchQuery(): string {
    return (document.getElementById('did-search') as HTMLInputElement)?.value ?? '';
  }

  private getTypeFilter(): DidType | '' {
    return ((document.getElementById('did-type-filter') as HTMLSelectElement)?.value ?? '') as DidType | '';
  }

  private async fetchAndRender(): Promise<void> {
    this.dids = await fetchAvailableDids();
    this.filteredDids = [...this.dids];
    this.renderGrid();
  }

  private filterDids(query: string, type: DidType | ''): void {
    const q = query.toLowerCase();
    this.filteredDids = this.dids.filter(d => {
      const matchesQuery = !q || d.number.includes(q) || d.region.toLowerCase().includes(q);
      const matchesType = !type || d.type === type;
      return matchesQuery && matchesType;
    });
    this.renderGrid();
  }

  private renderGrid(): void {
    const grid = document.getElementById('did-grid');
    if (!grid) return;

    if (this.filteredDids.length === 0) {
      grid.innerHTML = '<div class="did-empty">No numbers match your search.</div>';
      return;
    }

    grid.innerHTML = this.filteredDids.map(did => `
      <div class="did-card${this.selectedDid?.id === did.id ? ' did-card--selected' : ''}"
           data-did-id="${did.id}" role="button" tabindex="0"
           aria-pressed="${this.selectedDid?.id === did.id}">
        <div>
          <div class="did-card__number">${did.number}</div>
          <div class="did-card__meta">${did.region}</div>
          <div class="did-card__price">$${did.monthlyRate.toFixed(2)}/mo</div>
        </div>
        <div class="did-card__badge">${did.type}</div>
      </div>
    `).join('');

    grid.querySelectorAll('.did-card').forEach(card => {
      card.addEventListener('click', () => void this.handleSelect(card.getAttribute('data-did-id')!));
      card.addEventListener('keydown', (e) => {
        if ((e as KeyboardEvent).key === 'Enter') void this.handleSelect(card.getAttribute('data-did-id')!);
      });
    });
  }

  private async handleSelect(didId: string): Promise<void> {
    const did = this.dids.find(d => d.id === didId);
    if (!did) return;

    // Release previous reservation if switching
    const prev = store.getState().reservation;
    if (prev && prev.didId !== didId) {
      this.timer?.unmount();
      this.timer = null;
      await releaseDid(prev.reservationId);
      store.setState({ reservation: null, selectedDid: null });
    }

    const reservation = await reserveDid(didId, store.getState().verifiedEmail ?? '');
    if (!reservation) {
      showToast('This number was just reserved. Please choose another.', 'error');
      void this.fetchAndRender(); // refresh list
      return;
    }

    this.selectedDid = did;
    store.setState({ selectedDid: did, reservation });
    this.renderGrid();
    this.mountTimer(reservation.expiresAt);

    const btn = document.getElementById('continue-btn') as HTMLButtonElement;
    btn.disabled = false;
  }

  private mountTimer(expiresAt: number): void {
    const timerContainer = document.getElementById('timer-container');
    if (!timerContainer) return;
    this.timer?.unmount();
    this.timer = new ReservationTimer();
    const reservation = store.getState().reservation;
    if (reservation) {
      this.timer.mount(timerContainer, reservation, () => this.handleExpiry());
    }
  }

  private handleExpiry(): void {
    store.setState({ reservation: null, selectedDid: null });
    this.selectedDid = null;
    const btn = document.getElementById('continue-btn') as HTMLButtonElement;
    if (btn) btn.disabled = true;
    this.renderGrid();
    void this.fetchAndRender();
  }

  private handleContinue(): void {
    const state = store.getState();
    if (!state.selectedDid || !state.reservation) {
      showToast('Please select a DID number first.', 'error');
      return;
    }
    if (state.reservation.expiresAt < Date.now()) {
      showToast('Your reservation expired. Please select again.', 'error');
      this.handleExpiry();
      return;
    }
    navigateTo('payment');
  }
}
