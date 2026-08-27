import * as stripeService from '../services/stripe.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const webhook = asyncHandler(async (req, res) => {
  const signature = req.headers['stripe-signature'];
  const result = await stripeService.handleWebhookEvent(req.body, signature);
  res.json(result);
});

export const getMode = asyncHandler(async (_req, res) => {
  res.json({ mode: stripeService.getStripeMode() });
});
