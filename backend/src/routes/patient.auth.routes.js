import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import * as patientAuth from '../controllers/patientAuth.controller.js';
import { validateBody } from '../middleware/validate.js';
import { requestOtpSchema, verifyOtpSchema } from '../utils/validators.js';

const router = Router();

// Basic brute-force / spam protection on OTP endpoints.
const otpLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });

router.post('/otp/request', otpLimiter, validateBody(requestOtpSchema), patientAuth.requestOtp);
router.post('/otp/verify', otpLimiter, validateBody(verifyOtpSchema), patientAuth.verifyOtp);

export default router;
