import { Router, raw } from 'express';
import { createSession, getStatus, handleWebhook } from '../controllers/paymentController';
import { paymentLimiter } from '../middleware/rateLimiter';
import { validateBody } from '../middleware/inputValidator';

const router = Router();

// Webhook must receive raw body for Stripe signature verification
router.post(
  '/webhook',
  raw({ type: 'application/json' }),
  handleWebhook,
);

router.post(
  '/create-session',
  paymentLimiter,
  validateBody({ email: 'email', didId: 'string', reservationId: 'string', successUrl: 'string', cancelUrl: 'string' }),
  createSession,
);

router.get('/status/:sessionId', getStatus);

export default router;
