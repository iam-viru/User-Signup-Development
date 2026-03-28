import type { Request, Response } from 'express';
import { userStore, otpStore_ } from '../mocks/store';
import { sendOtpEmail } from '../services/emailService';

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

  // In mock mode there is no real email — log the OTP so you can use it for testing
  console.log(`[OTP] ${email} → ${otp}`);

  try {
    await sendOtpEmail(email, otp);
    res.json({ success: true, expiresIn: 300 });
  } catch (err) {
    console.error('[sendOtp] email send failed', err);
    res.status(500).json({ error: 'Failed to send verification email. Please try again.' });
  }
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
