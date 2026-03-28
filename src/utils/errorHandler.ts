export type ErrorCategory =
  | 'network'
  | 'validation'
  | 'auth'
  | 'payment'
  | 'provisioning'
  | 'unknown';

const USER_MESSAGES: Record<ErrorCategory, string> = {
  network: 'Connection error. Please check your internet and try again.',
  validation: 'Please check your input and try again.',
  auth: 'Authentication failed. Please verify your details and try again.',
  payment: 'Payment could not be completed. Please try again or use a different payment method.',
  provisioning: 'Account setup encountered an issue. Our team has been notified — please contact support if this persists.',
  unknown: 'Something went wrong. Please try again.',
};

export function classifyError(error: string, status: number): ErrorCategory {
  if (status === 0 || status >= 500) return 'network';
  if (status === 401 || status === 403) return 'auth';
  if (status === 422 || status === 400) return 'validation';
  if (error.toLowerCase().includes('payment') || error.toLowerCase().includes('stripe')) return 'payment';
  if (error.toLowerCase().includes('provision') || error.toLowerCase().includes('account')) return 'provisioning';
  return 'unknown';
}

export function getUserMessage(category: ErrorCategory): string {
  return USER_MESSAGES[category];
}

/** Only logs in non-production environments. Never sends stack traces to the UI. */
export function logError(context: string, error: unknown): void {
  if (import.meta.env.DEV) {
    console.error(`[${context}]`, error);
  }
}
