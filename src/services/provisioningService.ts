import { api } from './apiClient';
import type { ProvisioningResult } from '../types';

export async function completeProvisioning(params: {
  email: string;
  name: string;
  password: string;
  didId: string;
  sessionId: string;
  reservationId: string;
}): Promise<ProvisioningResult> {
  const res = await api.post<ProvisioningResult>('/api/provisioning/complete', params, {
    retries: 2,
    retryDelay: 1500,
    timeout: 30000, // provisioning can take a few seconds
  });
  if (res.error) return { success: false, error: res.error };
  return res.data ?? { success: false, error: 'No response from server.' };
}
