import type { Request, Response } from 'express';
import { userStore, reservationStore, transactionStore, paidSessionStore } from '../mocks/store';
import { getSessionStatus } from '../services/stripeService';
import { sendOnboardingEmail } from '../services/emailService';
import { MOCK_DID_NUMBERS } from '../mocks/didData';
import { env } from '../config/env';

async function retry<T>(
  fn: () => Promise<T>,
  maxAttempts: number,
  delayMs: number,
  label: string,
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      console.error(`[provisioning] ${label} attempt ${attempt} failed`, err);
      if (attempt < maxAttempts) {
        await new Promise(r => setTimeout(r, delayMs * attempt));
      }
    }
  }
  throw lastError;
}

export async function completeProvisioning(req: Request, res: Response): Promise<void> {
  const { email, name, password, didId, sessionId, reservationId } = req.body as {
    email: string;
    name: string;
    password: string;
    didId: string;
    sessionId: string;
    reservationId: string;
  };

  // 1. Confirm payment is actually complete (never trust frontend alone)
  let paymentConfirmed = paidSessionStore.has(sessionId);
  if (!paymentConfirmed) {
    try {
      const status = await getSessionStatus(sessionId);
      if (status.status === 'paid') {
        paidSessionStore.mark(sessionId);
        paymentConfirmed = true;
      }
    } catch {
      // fall through to error below
    }
  }

  if (!paymentConfirmed) {
    res.status(402).json({ error: 'Payment has not been confirmed. Please complete payment first.' });
    return;
  }

  // 2. Prevent duplicate provisioning for the same session
  if (userStore.findByEmail(email)) {
    const loginUrl = env.APP_LOGIN_URL;
    res.json({ success: true, loginUrl });
    return;
  }

  const did = MOCK_DID_NUMBERS.find(d => d.id === didId);
  if (!did) {
    res.status(404).json({ error: 'DID number not found.' });
    return;
  }

  // 3. Create user account (with retry)
  let user;
  try {
    user = await retry(
      async () => {
        // In a real system: hash password with bcrypt before storing
        // Here we store a placeholder since this is a mock
        return userStore.create({
          name,
          email: email.toLowerCase(),
          passwordHash: `hashed:${password}`, // REPLACE with bcrypt in production
        });
      },
      3,
      500,
      'createUser',
    );
  } catch {
    res.status(500).json({ error: 'Failed to create your account. Please contact support.' });
    return;
  }

  // 4. Store transaction (non-critical — log error but continue)
  let txId: string | undefined;
  try {
    const tx = await retry(
      async () => transactionStore.create({
        userId: user.id,
        didId,
        stripeSessionId: sessionId,
        amount: did.monthlyRate,
        status: 'complete',
      }),
      3,
      500,
      'storeTransaction',
    );
    txId = tx.id;
  } catch (err) {
    console.error('[provisioning] storeTransaction ultimately failed — continuing', err);
  }

  // 5. Release reservation (DID is now "purchased")
  try {
    reservationStore.release(reservationId);
  } catch (err) {
    console.error('[provisioning] releaseDid failed', err);
  }

  // 6. Send onboarding email (non-critical — failure doesn't block success response)
  const loginUrl = env.APP_LOGIN_URL;
  try {
    await retry(
      () => sendOnboardingEmail(email, name, did.number, loginUrl),
      3,
      1000,
      'sendOnboardingEmail',
    );
  } catch (err) {
    console.error('[provisioning] sendOnboardingEmail ultimately failed — user created, manual resend needed', err);
  }

  console.log(`[provisioning] Complete — user=${user.id} did=${didId} tx=${txId ?? 'n/a'}`);
  res.json({ success: true, loginUrl });
}
