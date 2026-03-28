import type { Request, Response } from 'express';
import { createCheckoutSession, getSessionStatus, constructWebhookEvent } from '../services/stripeService';
import { reservationStore, paidSessionStore } from '../mocks/store';
import { MOCK_DID_NUMBERS } from '../mocks/didData';
import { env } from '../config/env';

export async function createSession(req: Request, res: Response): Promise<void> {
  const { email, didId, reservationId, successUrl, cancelUrl } = req.body as {
    email: string;
    didId: string;
    reservationId: string;
    successUrl: string;
    cancelUrl: string;
  };

  // Validate reservation is still valid
  const reservation = reservationStore.findById(reservationId);
  if (!reservation || reservation.expiresAt < Date.now()) {
    res.status(400).json({ error: 'Reservation has expired. Please select a DID number again.' });
    return;
  }
  if (reservation.didId !== didId) {
    res.status(400).json({ error: 'Reservation does not match the selected DID number.' });
    return;
  }

  const did = MOCK_DID_NUMBERS.find(d => d.id === didId);
  if (!did) {
    res.status(404).json({ error: 'DID number not found.' });
    return;
  }

  try {
    const session = await createCheckoutSession({
      email,
      didId,
      didNumber: did.number,
      reservationId,
      monthlyRate: did.monthlyRate,
      successUrl,
      cancelUrl,
    });
    res.json(session);
  } catch (err) {
    console.error('[createSession]', err);
    res.status(500).json({ error: 'Failed to create payment session. Please try again.' });
  }
}

export async function getStatus(req: Request, res: Response): Promise<void> {
  const { sessionId } = req.params;

  // If the webhook already confirmed this session as paid, return immediately
  // without making another Stripe API call.
  if (paidSessionStore.has(sessionId)) {
    res.json({ status: 'paid' });
    return;
  }

  try {
    const result = await getSessionStatus(sessionId);
    // Cache confirmed paid sessions so future calls don't hit the Stripe API
    if (result.status === 'paid') paidSessionStore.mark(sessionId);
    res.json(result);
  } catch (err) {
    console.error('[getStatus]', err);
    res.status(500).json({ error: 'Failed to retrieve payment status.' });
  }
}

export async function handleWebhook(req: Request, res: Response): Promise<void> {
  const signature = req.headers['stripe-signature'] as string;

  if (env.USE_MOCKS) {
    // In mock mode, webhooks are not expected
    res.json({ received: true });
    return;
  }

  let event;
  try {
    event = constructWebhookEvent(req.body as Buffer, signature);
  } catch (err) {
    console.error('[webhook] signature verification failed', err);
    res.status(400).json({ error: 'Webhook signature verification failed.' });
    return;
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object;
    const sessionId = session.id;

    if (!paidSessionStore.has(sessionId)) {
      paidSessionStore.mark(sessionId);
      // The frontend's PaymentCallback component handles provisioning via
      // POST /api/provisioning/complete. The webhook serves as a backup signal.
      console.log(`[webhook] Payment confirmed for session ${sessionId}`);
    }
  }

  res.json({ received: true });
}
