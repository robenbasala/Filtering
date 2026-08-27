import { z } from 'zod';

const amountSchema = z.union([
  z.number().positive(),
  z.string().regex(/^\d+(\.\d{1,2})?$/),
]);

export const createCheckoutSchema = z.object({
  amount: amountSchema,
  donorName: z.string().min(1).max(200).optional().nullable(),
  donorEmail: z.string().email().optional().nullable(),
  donorPhone: z.string().max(30).optional().nullable(),
  isAnonymous: z.boolean().optional().default(false),
  message: z.string().max(1000).optional().nullable(),
  coverProcessingFee: z.boolean().optional().default(false),
});

export const manualDonationSchema = z.object({
  campaignId: z.string().uuid(),
  donorName: z.string().min(1).max(200),
  donorEmail: z.string().email().optional().nullable(),
  donorPhone: z.string().max(30).optional().nullable(),
  amount: amountSchema,
  message: z.string().max(1000).optional().nullable(),
  createdAt: z.string().datetime().optional(),
});
