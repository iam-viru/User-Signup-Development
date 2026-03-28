import Stripe from 'stripe';
import { env } from '../config/env';

// Only instantiate Stripe when not mocking
const stripe = env.STRIPE_SECRET_KEY
  ? new Stripe(env.STRIPE_SECRET_KEY, { apiVersion: '2024-06-20' })
  : null;

interface CreateSessionParams {
  email: string;
  didId: string;
  didNumber: string;
  reservationId: string;
  monthlyRate: number;
  successUrl: string;
  cancelUrl: string;
}

export interface StripeCheckoutSession {
  sessionId: string;
  checkoutUrl: string;
}

export async function createCheckoutSession(
  params: CreateSessionParams,
): Promise<StripeCheckoutSession> {
  if (env.USE_MOCKS || !stripe) {
    // Return a mock session that redirects back with a fake session ID
    const mockSessionId = `mock_session_${Date.now()}`;
    const successUrl = new URL(params.successUrl);
    successUrl.searchParams.set('session_id', mockSessionId);
    console.log(`[stripeService MOCK] Created session ${mockSessionId}`);
    return { sessionId: mockSessionId, checkoutUrl: successUrl.toString() };
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    mode: 'payment',
    customer_email: params.email,
    line_items: [
      {
        price_data: {
          currency: 'usd',
          unit_amount: Math.round(params.monthlyRate * 100),
          product_data: {
            name: `DID Number: ${params.didNumber}`,
            description: 'Monthly DID number subscription',
          },
        },
        quantity: 1,
      },
    ],
    metadata: {
      user_email: params.email,
      did_id: params.didId,
      did_number: params.didNumber,
      reservation_id: params.reservationId,
    },
    success_url: `${params.successUrl}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: params.cancelUrl,
  });

  return {
    sessionId: session.id,
    checkoutUrl: session.url!,
  };
}

export interface SessionStatusResult {
  status: 'paid' | 'unpaid' | 'expired';
  metadata?: Record<string, string>;
}

export async function getSessionStatus(sessionId: string): Promise<SessionStatusResult> {
  if (env.USE_MOCKS || !stripe) {
    // Mock sessions starting with "mock_session_" are always "paid"
    if (sessionId.startsWith('mock_session_')) {
      return { status: 'paid', metadata: {} };
    }
    return { status: 'unpaid' };
  }

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const status =
    session.payment_status === 'paid'
      ? 'paid'
      : session.status === 'expired'
        ? 'expired'
        : 'unpaid';

  return {
    status,
    metadata: session.metadata as Record<string, string> | undefined,
  };
}

export function constructWebhookEvent(payload: Buffer, signature: string): Stripe.Event {
  if (!stripe) throw new Error('Stripe not initialized');
  return stripe.webhooks.constructEvent(payload, signature, env.STRIPE_WEBHOOK_SECRET);
}
