import { Router } from 'express';
import * as categoryController from '../controllers/category.controller.js';

const router = Router();

// Public-ish read (still behind normal app auth in a real deployment); both admin and
// patient clients use this to render category tabs/pickers.
router.get('/', categoryController.listCategories);

export default router;
