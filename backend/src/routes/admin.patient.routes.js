import { Router } from 'express';
import * as patientController from '../controllers/patient.controller.js';
import * as reportController from '../controllers/report.controller.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { uploadReportImages } from '../middleware/upload.js';
import { createPatientSchema, updatePatientSchema, createReportSchema } from '../utils/validators.js';

const router = Router();

router.use(requireAdmin);

router.get('/', patientController.listPatients);
router.get('/:id', patientController.getPatient);
router.post('/', validateBody(createPatientSchema), patientController.createPatient);
router.patch('/:id', validateBody(updatePatientSchema), patientController.updatePatient);

router.get('/:patientId/reports', reportController.listReportsForPatient);
router.post(
  '/:patientId/reports',
  uploadReportImages,
  validateBody(createReportSchema.omit({ userId: true })),
  reportController.createReport
);

export default router;
