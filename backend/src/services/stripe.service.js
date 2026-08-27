import { stripe, getStripeMode } from '../config/stripe.js';
import { env } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import {
  createPendingDonation,
  validateDonationAmount,
  markDonationPaid,
  findDonationBySessionId,
} from './donation.service.js';
import { serializeDonation } from '../utils/money.js';

export { getStripeMode };

export async function createCheckoutSession(campaign, donorData) {
  if (!stripe) {
    throw new AppError('Stripe is not configured. Set STRIPE_SECRET_KEY.', 503);
  }

  const amount = await validateDonationAmount(campaign, donorData.amount);
  const donation = await createPendingDonation(campaign, { ...donorData, amount });

  const totalCents = Math.round(parseFloat(donation.totalAmount) * 100);

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    line_items: [
      {
        price_data: {
          currency: 'usd',
          product_data: {
            name: `Donation to ${campaign.title}`,
            description: donorData.message || undefined,
          },
          unit_amount: totalCents,
        },
        quantity: 1,
      },
    ],
    customer_email: donorData.donorEmail || undefined,
    metadata: {
      donationId: donation.id,
      campaignId: campaign.id,
      campaignSlug: campaign.slug,
    },
    success_url: `${env.clientUrl}/campaign/${campaign.slug}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${env.clientUrl}/campaign/${campaign.slug}/cancel`,
  });

  await stripe.checkout.sessions.update(session.id, {
    metadata: { donationId: donation.id },
  });

  const { prisma } = await import('../config/prisma.js');
  await prisma.donation.update({
    where: { id: donation.id },
    data: { stripeCheckoutSessionId: session.id },
  });

  return {
    sessionId: session.id,
    url: session.url,
    donation: serializeDonation(donation),
  };
}

export async function handleWebhookEvent(rawBody, signature) {
  if (!stripe) throw new AppError('Stripe not configured', 503);

  let event;
  try {
    event = stripe.webhooks.constructEvent(
      rawBody,
      signature,
      env.stripeWebhookSecret
    );
  } catch (err) {
    throw new AppError(`Webhook signature verification failed: ${err.message}`, 400);
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      if (session.payment_status === 'paid') {
        await processSuccessfulPayment(session);
      }
      break;
    }
    case 'checkout.session.async_payment_succeeded': {
      await processSuccessfulPayment(event.data.object);
      break;
    }
    case 'checkout.session.async_payment_failed': {
      const session = event.data.object;
      const { prisma } = await import('../config/prisma.js');
      if (session.metadata?.donationId) {
        await prisma.donation.update({
          where: { id: session.metadata.donationId },
          data: { paymentStatus: 'FAILED' },
        });
      }
      break;
    }
    default:
      break;
  }

  return { received: true };
}

async function processSuccessfulPayment(session) {
  const donationId = session.metadata?.donationId;
  let donation;

  if (donationId) {
    const { prisma } = await import('../config/prisma.js');
    donation = await prisma.donation.findUnique({ where: { id: donationId } });
  } else {
    donation = await findDonationBySessionId(session.id);
  }

  if (!donation) return;

  await markDonationPaid(donation.id, {
    sessionId: session.id,
    paymentIntentId: session.payment_intent,
    customerId: session.customer,
  });
}

export async function getCheckoutSessionStatus(sessionId) {
  if (!stripe) throw new AppError('Stripe not configured', 503);

  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const donation = await findDonationBySessionId(sessionId);

  return {
    status: session.payment_status,
    donation: donation ? serializeDonation(donation) : null,
    campaignSlug: session.metadata?.campaignSlug,
  };
}
