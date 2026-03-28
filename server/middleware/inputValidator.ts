import type { Request, Response, NextFunction } from 'express';

/** Sanitize a string: strip HTML tags, trim whitespace */
function sanitize(value: unknown): string {
  if (typeof value !== 'string') return '';
  return value.replace(/<[^>]*>/g, '').trim();
}

/** Validate email format */
function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Middleware factory — validates and sanitizes request body fields */
export function validateBody(rules: Record<string, 'email' | 'string' | 'otp'>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: string[] = [];

    for (const [field, type] of Object.entries(rules)) {
      const raw = req.body[field];
      if (raw === undefined || raw === null || raw === '') {
        errors.push(`${field} is required`);
        continue;
      }

      const value = sanitize(raw);
      req.body[field] = value; // replace with sanitized value

      if (type === 'email' && !isValidEmail(value)) {
        errors.push(`${field} must be a valid email address`);
      } else if (type === 'otp' && !/^\d{6}$/.test(value)) {
        errors.push(`${field} must be a 6-digit code`);
      } else if (type === 'string' && value.length === 0) {
        errors.push(`${field} must not be empty`);
      }
    }

    if (errors.length > 0) {
      res.status(422).json({ error: errors.join('; ') });
      return;
    }

    next();
  };
}
