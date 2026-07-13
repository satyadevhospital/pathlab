import { Router } from 'express';
import * as reportController from '../controllers/report.controller.js';
import * as categoryController from '../controllers/category.controller.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { updateReportSchema, createCategorySchema } from '../utils/validators.js';

const router = Router();

router.use(requireAdmin);

router.patch('/reports/:id', validateBody(updateReportSchema), reportController.updateReport);
router.delete('/reports/:id', reportController.deleteReport);

router.post('/categories', validateBody(createCategorySchema), categoryController.createCategory);

export default router;
