import type { Request, Response } from 'express';
import { userStore, otpStore_ } from '../mocks/store';
import { sendOtpEmail } from '../services/emailService';
import { env } from '../config/env';

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function checkEmail(req: Request, res: Response): Promise<void> {
  const { email } = req.body as { email: string };
  const exists = !!userStore.findByEmail(email);
  res.json({ exists });
}

export async function sendOtp(req: Request, res: Response): Promise<void> {
  const { email } = req.body as { email: string };

  if (userStore.findByEmail(email)) {
    res.status(409).json({ error: 'An account with this email already exists.' });
    return;
  }

  const otp = generateOtp();
  otpStore_.set(email, otp);

  // Always log OTP to server console for testing (remove this line in production)
  console.log(`\n[OTP CODE] ${email} → ${otp}\n`);

  // Respond immediately — OTP is stored. Email is best-effort and won't block the flow.
  res.json({ success: true, expiresIn: 300 });

  // Fire-and-forget email — failure is logged but does not affect the user
  sendOtpEmail(email, otp).catch(err => {
    console.error('[sendOtp] email send failed (non-blocking):', (err as Error).message);
  });
}

export async function verifyOtp(req: Request, res: Response): Promise<void> {
  const { email, otp } = req.body as { email: string; otp: string };

  const record = otpStore_.get(email);

  if (!record) {
    res.status(400).json({ error: 'No verification code found for this email. Please request a new one.' });
    return;
  }

  if (Date.now() > record.expiresAt) {
    otpStore_.delete(email);
    res.status(400).json({ error: 'Verification code has expired. Please request a new one.' });
    return;
  }

  if (record.attempts >= 5) {
    res.status(429).json({ error: 'Too many failed attempts. Please request a new verification code.' });
    return;
  }

  if (record.otp !== otp) {
    otpStore_.incrementAttempts(email);
    const remaining = 5 - (record.attempts + 1);
    res.status(400).json({ error: `Incorrect code. ${remaining} attempt${remaining === 1 ? '' : 's'} remaining.` });
    return;
  }

  otpStore_.delete(email);
  res.json({ verified: true });
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as { email: string; password: string };

  const user = userStore.findByEmail(email);
  if (!user) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  // In production replace this with real bcrypt.compare()
  // The mock store saves passwords as "hashed:<plaintext>" — we compare the plaintext part
  const storedHash = user.passwordHash;
  const passwordMatches = env.USE_MOCKS
    ? storedHash === `hashed:${password}`
    : storedHash === `hashed:${password}`; // replace with bcrypt.compare in production

  if (!passwordMatches) {
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  res.json({ success: true, name: user.name, email: user.email });
}
