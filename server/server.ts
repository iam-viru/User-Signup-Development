import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { generalLimiter } from './middleware/rateLimiter';
import authRoutes from './routes/auth.routes';
import didRoutes from './routes/did.routes';
import paymentRoutes from './routes/payment.routes';
import provisioningRoutes from './routes/provisioning.routes';
import { handleWebhook } from './controllers/paymentController';

const app = express();

// CORS — only allow the configured frontend origin
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));

// Stripe webhook MUST be registered before express.json() so it receives the raw body.
// express.json() would parse and discard the raw bytes needed for signature verification.
app.post('/api/payment/webhook', express.raw({ type: 'application/json' }), handleWebhook);

app.use(express.json());
app.use(generalLimiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/did', didRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/provisioning', provisioningRoutes);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', mocks: env.USE_MOCKS });
});

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT} (mocks=${env.USE_MOCKS})`);
});

export default app;
