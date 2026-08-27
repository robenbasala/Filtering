import { Router } from 'express';
import * as donationController from '../controllers/donation.controller.js';
import { validate } from '../middleware/validate.js';
import { createCheckoutSchema, manualDonationSchema } from '../schemas/donation.schema.js';
import { authenticate, attachUser } from '../middleware/auth.js';
import { donationSessionLimiter } from '../middleware/rateLimit.js';

const router = Router();

// Public
router.post(
  '/public/campaigns/:slug/create-checkout-session',
  donationSessionLimiter,
  validate(createCheckoutSchema),
  donationController.createCheckoutSession
);

router.get('/public/checkout-session', donationController.getSessionStatus);

// Protected
router.use(authenticate, attachUser);

router.get('/donations', donationController.list);
router.get('/donations/export', donationController.exportCsv);
router.get('/campaigns/:id/donations', donationController.listByCampaign);
router.post('/donations/manual', validate(manualDonationSchema), donationController.createManual);

export default router;
