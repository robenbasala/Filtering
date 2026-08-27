import { Router } from 'express';
import * as orgController from '../controllers/organization.controller.js';
import { authenticate, attachUser } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';

const router = Router();

router.use(authenticate, attachUser);

router.get('/', orgController.list);
router.post('/', orgController.create);
router.get('/:id', orgController.getById);
router.put('/:id', orgController.update);
router.delete('/:id', requireRole('SUPER_ADMIN'), orgController.remove);

export default router;
