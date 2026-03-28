import { Router } from 'express';
import { checkEmail, sendOtp, verifyOtp } from '../controllers/authController';
import { otpLimiter } from '../middleware/rateLimiter';
import { validateBody } from '../middleware/inputValidator';

const router = Router();

router.post('/check-email', validateBody({ email: 'email' }), checkEmail);
router.post('/send-otp', otpLimiter, validateBody({ email: 'email' }), sendOtp);
router.post('/verify-otp', otpLimiter, validateBody({ email: 'email', otp: 'otp' }), verifyOtp);

export default router;
