import { Router } from 'express';
import adminAuthRoutes from './admin.auth.routes.js';
import adminPatientRoutes from './admin.patient.routes.js';
import adminReportRoutes from './admin.report.routes.js';
import patientAuthRoutes from './patient.auth.routes.js';
import patientRoutes from './patient.routes.js';
import categoryRoutes from './category.routes.js';

const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));

// Admin app
router.use('/admin/auth', adminAuthRoutes);
router.use('/admin/patients', adminPatientRoutes);
router.use('/admin', adminReportRoutes); // /admin/reports/:id, /admin/categories

// Patient app
router.use('/auth', patientAuthRoutes); // /auth/otp/request, /auth/otp/verify
router.use('/patient', patientRoutes);

// Shared
router.use('/categories', categoryRoutes);

export default router;
