import { api } from './apiClient';

export async function checkEmailExists(email: string): Promise<boolean> {
  const res = await api.post<{ exists: boolean }>('/api/auth/check-email', { email });
  return res.data?.exists ?? false;
}

export async function sendOtp(email: string): Promise<{ success: boolean; error?: string }> {
  const res = await api.post<{ success: boolean }>('/api/auth/send-otp', { email });
  if (res.error) return { success: false, error: res.error };
  return { success: true };
}

export async function verifyOtp(email: string, otp: string): Promise<{ verified: boolean; error?: string }> {
  const res = await api.post<{ verified: boolean }>('/api/auth/verify-otp', { email, otp });
  if (res.error) return { verified: false, error: res.error };
  return { verified: res.data?.verified ?? false };
}
