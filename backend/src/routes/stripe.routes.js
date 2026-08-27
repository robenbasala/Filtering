import { Router } from 'express';
import * as stripeController from '../controllers/stripe.controller.js';
import { authenticate, attachUser } from '../middleware/auth.js';

const router = Router();

router.post('/stripe/webhook', stripeController.webhook);
router.get('/stripe/mode', authenticate, attachUser, stripeController.getMode);

export default router;
