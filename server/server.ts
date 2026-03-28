import express from 'express';
import cors from 'cors';
import { env } from './config/env';
import { generalLimiter } from './middleware/rateLimiter';
import authRoutes from './routes/auth.routes';
import didRoutes from './routes/did.routes';
import paymentRoutes from './routes/payment.routes';
import provisioningRoutes from './routes/provisioning.routes';

const app = express();

// CORS — only allow the configured frontend origin
app.use(cors({ origin: env.FRONTEND_URL, credentials: true }));

// Raw body parser for Stripe webhooks (must be before express.json)
// Webhook route registers its own raw() middleware in payment.routes.ts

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
