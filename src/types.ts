// ─── Flow ────────────────────────────────────────────────────────────────────

export type FlowStep =
  | 'signup'
  | 'verify-email'
  | 'select-did'
  | 'payment'
  | 'provisioning'
  | 'complete';

// ─── Forms ───────────────────────────────────────────────────────────────────

export interface SignupFormData {
  name: string;
  email: string;
  password: string;
}

export interface OtpPayload {
  email: string;
  otp: string;
}

// ─── DID ─────────────────────────────────────────────────────────────────────

export type DidType = 'local' | 'toll-free' | 'mobile';

export interface DidNumber {
  id: string;
  number: string;       // e.g. "+1-555-123-4567"
  region: string;
  type: DidType;
  monthlyRate: number;
  available: boolean;
}

export interface DidReservation {
  reservationId: string;
  didId: string;
  expiresAt: number;    // Unix timestamp ms
}

// ─── Payment ─────────────────────────────────────────────────────────────────

export interface CheckoutSession {
  sessionId: string;
  checkoutUrl: string;
}

export type PaymentStatus = 'paid' | 'unpaid' | 'expired';

export interface SessionStatus {
  status: PaymentStatus;
  metadata?: Record<string, string>;
}

// ─── Provisioning ────────────────────────────────────────────────────────────

export interface ProvisioningResult {
  success: boolean;
  loginUrl?: string;
  error?: string;
}

// ─── App State ───────────────────────────────────────────────────────────────

export interface AppState {
  step: FlowStep;
  signupData: Partial<SignupFormData>;
  verifiedEmail: string | null;
  selectedDid: DidNumber | null;
  reservation: DidReservation | null;
  sessionId: string | null;
  error: string | null;
  loading: boolean;
}

/** Subset of AppState persisted to sessionStorage for the duration of the signup flow.
 *  Password is included so it survives the Stripe redirect. It is cleared on completion. */
export interface PersistedFlowState {
  step: FlowStep;
  signupData: { name?: string; email?: string; password?: string };
  verifiedEmail: string | null;
  selectedDid: DidNumber | null;
  reservation: DidReservation | null;
  sessionId: string | null;
}

// ─── API Client ───────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}
