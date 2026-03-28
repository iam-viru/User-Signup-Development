import dotenv from 'dotenv';
dotenv.config();

function required(key: string): string {
  const val = process.env[key];
  if (!val) throw new Error(`Missing required environment variable: ${key}`);
  return val;
}

function optional(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const env = {
  PORT: parseInt(optional('PORT', '3000'), 10),
  FRONTEND_URL: optional('FRONTEND_URL', 'http://localhost:5173'),

  // Stripe — required in production, can be empty when USE_MOCKS=true
  STRIPE_SECRET_KEY: optional('STRIPE_SECRET_KEY', ''),
  STRIPE_WEBHOOK_SECRET: optional('STRIPE_WEBHOOK_SECRET', ''),
  STRIPE_DID_PRICE_ID: optional('STRIPE_DID_PRICE_ID', ''),

  // SendGrid
  SENDGRID_API_KEY: optional('SENDGRID_API_KEY', ''),
  SENDGRID_FROM_EMAIL: optional('SENDGRID_FROM_EMAIL', 'no-reply@example.com'),
  SENDGRID_FROM_NAME: optional('SENDGRID_FROM_NAME', 'DID Signup'),

  // DID provider
  DID_API_BASE_URL: optional('DID_API_BASE_URL', ''),
  DID_API_KEY: optional('DID_API_KEY', ''),

  APP_LOGIN_URL: optional('APP_LOGIN_URL', 'http://localhost:5173/login'),

  /** When true, mock DB and email/stripe calls are used — no live keys needed */
  USE_MOCKS: optional('USE_MOCKS', 'true') === 'true',
};
