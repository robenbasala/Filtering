import Stripe from 'stripe';
import { env } from './env.js';

export const stripe = env.stripeSecretKey
  ? new Stripe(env.stripeSecretKey)
  : null;

export function getStripeMode() {
  if (!env.stripeSecretKey) return 'not_configured';
  return env.stripeSecretKey.startsWith('sk_live') ? 'live' : 'test';
}
