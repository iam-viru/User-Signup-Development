import { Router } from 'express';
import { getAvailableDids, reserveDid, releaseDid } from '../controllers/didController';
import { validateBody } from '../middleware/inputValidator';

const router = Router();

router.get('/available', getAvailableDids);
router.post('/reserve', validateBody({ didId: 'string', email: 'email' }), reserveDid);
router.post('/release', releaseDid);

export default router;
