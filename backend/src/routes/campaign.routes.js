import { Router } from 'express';
import * as campaignController from '../controllers/campaign.controller.js';
import { validate } from '../middleware/validate.js';
import { createCampaignSchema, updateCampaignSchema } from '../schemas/campaign.schema.js';
import { authenticate, attachUser } from '../middleware/auth.js';

const router = Router();

// Public routes
router.get('/public/campaigns/:slug', campaignController.getPublicBySlug);

// Protected routes
router.use(authenticate, attachUser);

router.get('/dashboard/stats', campaignController.dashboardStats);
router.get('/campaigns/check-slug', campaignController.checkSlug);
router.get('/campaigns', campaignController.list);
router.post('/campaigns', validate(createCampaignSchema), campaignController.create);
router.get('/campaigns/:id', campaignController.getById);
router.put('/campaigns/:id', validate(updateCampaignSchema), campaignController.update);
router.delete('/campaigns/:id', campaignController.remove);
router.post('/campaigns/:id/publish', campaignController.publish);
router.post('/campaigns/:id/archive', campaignController.archive);

export default router;
