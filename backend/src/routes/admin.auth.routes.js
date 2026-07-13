import { Router } from 'express';
import * as adminAuth from '../controllers/adminAuth.controller.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { adminLoginSchema } from '../utils/validators.js';

const router = Router();

router.post('/login', validateBody(adminLoginSchema), adminAuth.login);
router.get('/me', requireAdmin, adminAuth.me);

export default router;
