/**
 * In-memory mock store — replace with a real database (Postgres, MongoDB, etc.)
 * when moving beyond MVP.
 */

export interface StoredUser {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: number;
}

export interface StoredReservation {
  reservationId: string;
  didId: string;
  email: string;
  expiresAt: number;
}

export interface StoredTransaction {
  id: string;
  userId: string;
  didId: string;
  stripeSessionId: string;
  amount: number;
  status: 'pending' | 'complete' | 'failed';
  createdAt: number;
}

export interface OtpRecord {
  otp: string;
  expiresAt: number;
  attempts: number;
}

// ── Stores ──────────────────────────────────────────────────────────────────

const users = new Map<string, StoredUser>();           // email → user
const reservations = new Map<string, StoredReservation>(); // reservationId → reservation
const reservedDids = new Map<string, string>();        // didId → reservationId
const transactions = new Map<string, StoredTransaction>(); // id → transaction
const otpStore = new Map<string, OtpRecord>();         // email → OtpRecord
// Tracks paid Stripe session IDs to prevent duplicate provisioning
const paidSessions = new Set<string>();

// ── Users ───────────────────────────────────────────────────────────────────

export const userStore = {
  findByEmail(email: string): StoredUser | undefined {
    return users.get(email.toLowerCase());
  },
  create(user: Omit<StoredUser, 'id' | 'createdAt'>): StoredUser {
    const newUser: StoredUser = {
      ...user,
      id: `user-${Date.now()}`,
      createdAt: Date.now(),
    };
    users.set(user.email.toLowerCase(), newUser);
    return newUser;
  },
};

// ── OTPs ────────────────────────────────────────────────────────────────────

export const otpStore_ = {
  set(email: string, otp: string): void {
    otpStore.set(email.toLowerCase(), {
      otp,
      expiresAt: Date.now() + 5 * 60 * 1000, // 5 minutes
      attempts: 0,
    });
  },
  get(email: string): OtpRecord | undefined {
    return otpStore.get(email.toLowerCase());
  },
  incrementAttempts(email: string): void {
    const record = otpStore.get(email.toLowerCase());
    if (record) record.attempts++;
  },
  delete(email: string): void {
    otpStore.delete(email.toLowerCase());
  },
};

// ── Reservations ─────────────────────────────────────────────────────────────

export const reservationStore = {
  create(reservation: StoredReservation): void {
    reservations.set(reservation.reservationId, reservation);
    reservedDids.set(reservation.didId, reservation.reservationId);
  },
  findById(reservationId: string): StoredReservation | undefined {
    return reservations.get(reservationId);
  },
  isDidReserved(didId: string): boolean {
    const rId = reservedDids.get(didId);
    if (!rId) return false;
    const r = reservations.get(rId);
    if (!r) return false;
    // Expired reservations don't count
    if (r.expiresAt < Date.now()) {
      reservations.delete(rId);
      reservedDids.delete(didId);
      return false;
    }
    return true;
  },
  release(reservationId: string): boolean {
    const r = reservations.get(reservationId);
    if (!r) return false;
    reservedDids.delete(r.didId);
    reservations.delete(reservationId);
    return true;
  },
};

// ── Transactions ─────────────────────────────────────────────────────────────

export const transactionStore = {
  create(tx: Omit<StoredTransaction, 'id' | 'createdAt'>): StoredTransaction {
    const newTx: StoredTransaction = { ...tx, id: `tx-${Date.now()}`, createdAt: Date.now() };
    transactions.set(newTx.id, newTx);
    return newTx;
  },
  update(id: string, patch: Partial<StoredTransaction>): void {
    const tx = transactions.get(id);
    if (tx) transactions.set(id, { ...tx, ...patch });
  },
};

// ── Paid Sessions ─────────────────────────────────────────────────────────────

export const paidSessionStore = {
  mark(sessionId: string): void { paidSessions.add(sessionId); },
  has(sessionId: string): boolean { return paidSessions.has(sessionId); },
};
