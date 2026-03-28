/** Returns an error message or null if valid. */
export function validateEmail(email: string): string | null {
  if (!email.trim()) return 'Email is required.';
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) return 'Please enter a valid email address.';
  return null;
}

/** Returns an array of unmet requirements (empty = valid). */
export function validatePassword(password: string): string[] {
  const errors: string[] = [];
  if (password.length < 8) errors.push('At least 8 characters');
  if (!/[A-Z]/.test(password)) errors.push('One uppercase letter');
  if (!/[0-9]/.test(password)) errors.push('One number');
  if (!/[^A-Za-z0-9]/.test(password)) errors.push('One special character');
  return errors;
}

/** Returns an error message or null if valid. */
export function validateName(name: string): string | null {
  if (!name.trim()) return 'Name is required.';
  if (name.trim().length < 2) return 'Name must be at least 2 characters.';
  if (name.trim().length > 100) return 'Name must be under 100 characters.';
  return null;
}

/** Returns an error message or null if valid. */
export function validateOtp(otp: string): string | null {
  if (!otp.trim()) return 'Verification code is required.';
  if (!/^\d{6}$/.test(otp)) return 'Code must be exactly 6 digits.';
  return null;
}
