import { Router } from 'express';
import * as reportController from '../controllers/report.controller.js';
import { requirePatient } from '../middleware/auth.js';

const router = Router();

router.use(requirePatient);

router.get('/profile', (req, res) => {
  const { id, mobileNumber, name, age, gender, address } = req.patient;
  res.json({ user: { id, mobileNumber, name, age, gender, address } });
});

router.get('/reports', reportController.listOwnReportsGrouped);
router.get('/reports/:id', reportController.getOwnReport);

export default router;
