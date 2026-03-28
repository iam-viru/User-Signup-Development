import { api } from './apiClient';
import type { DidNumber, DidReservation, DidType } from '../types';

export async function fetchAvailableDids(filters?: { region?: string; type?: DidType }): Promise<DidNumber[]> {
  const params = new URLSearchParams();
  if (filters?.region) params.set('region', filters.region);
  if (filters?.type) params.set('type', filters.type);
  const query = params.toString() ? `?${params}` : '';
  const res = await api.get<{ dids: DidNumber[] }>(`/api/did/available${query}`);
  return res.data?.dids ?? [];
}

export async function reserveDid(didId: string, email: string): Promise<DidReservation | null> {
  const res = await api.post<{ reservationId: string; expiresAt: number }>(
    '/api/did/reserve',
    { didId, email },
  );
  if (res.error || !res.data) return null;
  return { reservationId: res.data.reservationId, didId, expiresAt: res.data.expiresAt };
}

export async function releaseDid(reservationId: string): Promise<boolean> {
  const res = await api.post<{ released: boolean }>('/api/did/release', { reservationId });
  return res.data?.released ?? false;
}
