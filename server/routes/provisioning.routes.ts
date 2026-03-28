import { Router } from 'express';
import { completeProvisioning } from '../controllers/provisioningController';
import { validateBody } from '../middleware/inputValidator';

const router = Router();

router.post(
  '/complete',
  validateBody({ email: 'email', name: 'string', password: 'string', didId: 'string', sessionId: 'string', reservationId: 'string' }),
  completeProvisioning,
);

export default router;
