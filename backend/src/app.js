import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import { errorHandler } from './middleware/errorHandler.js';

import authRoutes from './routes/auth.routes.js';
import organizationRoutes from './routes/organization.routes.js';
import campaignRoutes from './routes/campaign.routes.js';
import donationRoutes from './routes/donation.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import stripeRoutes from './routes/stripe.routes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp() {
  const app = express();

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({
    origin: env.clientUrl,
    credentials: true,
  }));

  // Stripe webhook needs raw body — mount before json parser
  app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }));

  app.use(express.json({ limit: '2mb' }));
  app.use(express.urlencoded({ extended: true }));

  const uploadPath = path.resolve(__dirname, '../', env.uploadDir);
  app.use('/uploads', express.static(uploadPath));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/organizations', organizationRoutes);
  app.use('/api', campaignRoutes);
  app.use('/api', donationRoutes);
  app.use('/api', uploadRoutes);
  app.use('/api', stripeRoutes);

  app.use(errorHandler);

  return app;
}
