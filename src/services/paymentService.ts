import { api } from './apiClient';
import type { CheckoutSession, SessionStatus } from '../types';

export async function createCheckoutSession(params: {
  email: string;
  didId: string;
  reservationId: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<CheckoutSession | null> {
  const res = await api.post<CheckoutSession>('/api/payment/create-session', params);
  if (res.error || !res.data) return null;
  return res.data;
}

export async function getSessionStatus(sessionId: string): Promise<SessionStatus> {
  const res = await api.get<SessionStatus>(`/api/payment/status/${sessionId}`);
  return res.data ?? { status: 'unpaid' };
}
