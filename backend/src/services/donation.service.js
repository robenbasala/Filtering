import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { calculateProcessingFee, serializeDonation } from '../utils/money.js';

function buildDonationWhere(user, filters = {}) {
  const where = {};

  if (user.role !== 'SUPER_ADMIN') {
    where.campaign = { organizationId: user.organizationId };
  }

  if (filters.campaignId) where.campaignId = filters.campaignId;
  if (filters.paymentStatus) where.paymentStatus = filters.paymentStatus;
  if (filters.startDate || filters.endDate) {
    where.createdAt = {};
    if (filters.startDate) where.createdAt.gte = new Date(filters.startDate);
    if (filters.endDate) where.createdAt.lte = new Date(filters.endDate);
  }

  return where;
}

export async function listDonations(user, filters = {}) {
  const { page = 1, limit = 50 } = filters;
  const where = buildDonationWhere(user, filters);

  const [donations, total] = await Promise.all([
    prisma.donation.findMany({
      where,
      include: {
        campaign: { select: { id: true, title: true, slug: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.donation.count({ where }),
  ]);

  return {
    donations: donations.map(serializeDonation),
    total,
    page,
    limit,
  };
}

export async function listCampaignDonations(campaignId, user) {
  const campaign = await prisma.campaign.findUnique({ where: { id: campaignId } });
  if (!campaign) throw new AppError('Campaign not found', 404);

  if (user.role !== 'SUPER_ADMIN' && campaign.organizationId !== user.organizationId) {
    throw new AppError('Access denied', 403);
  }

  const donations = await prisma.donation.findMany({
    where: { campaignId },
    orderBy: { createdAt: 'desc' },
  });

  return donations.map(serializeDonation);
}

export async function createManualDonation(data, user) {
  const campaign = await prisma.campaign.findUnique({ where: { id: data.campaignId } });
  if (!campaign) throw new AppError('Campaign not found', 404);

  if (user.role !== 'SUPER_ADMIN' && campaign.organizationId !== user.organizationId) {
    throw new AppError('Access denied', 403);
  }

  const amount = parseFloat(data.amount);
  if (amount <= 0) throw new AppError('Amount must be positive', 400);

  const donation = await prisma.$transaction(async (tx) => {
    const created = await tx.donation.create({
      data: {
        campaignId: data.campaignId,
        donorName: data.donorName,
        donorEmail: data.donorEmail || null,
        donorPhone: data.donorPhone || null,
        amount,
        processingFeeAmount: 0,
        totalAmount: amount,
        message: data.message || null,
        paymentStatus: 'PAID',
        source: 'MANUAL',
        createdAt: data.createdAt ? new Date(data.createdAt) : undefined,
      },
    });

    await tx.campaign.update({
      where: { id: data.campaignId },
      data: {
        amountRaised: { increment: amount },
        donationCount: { increment: 1 },
      },
    });

    return created;
  });

  return serializeDonation(donation);
}

export async function validateDonationAmount(campaign, amount) {
  const min = parseFloat(campaign.minimumDonationAmount?.toString() || '5');
  const parsed = parseFloat(amount);

  if (isNaN(parsed) || parsed < min) {
    throw new AppError(`Minimum donation amount is $${min.toFixed(2)}`, 400);
  }

  return parsed;
}

export function computeDonationTotals(amount, coverProcessingFee) {
  const processingFee = coverProcessingFee ? calculateProcessingFee(amount) : 0;
  const totalAmount = Math.round((amount + processingFee) * 100) / 100;
  return { amount, processingFeeAmount: processingFee, totalAmount };
}

export async function createPendingDonation(campaign, donorData) {
  const { amount, processingFeeAmount, totalAmount } = computeDonationTotals(
    donorData.amount,
    donorData.coverProcessingFee
  );

  return prisma.donation.create({
    data: {
      campaignId: campaign.id,
      donorName: donorData.isAnonymous ? 'Anonymous' : (donorData.donorName || 'Donor'),
      donorEmail: donorData.donorEmail || null,
      donorPhone: donorData.donorPhone || null,
      amount,
      processingFeeAmount,
      totalAmount,
      isAnonymous: donorData.isAnonymous ?? false,
      message: donorData.message || null,
      paymentStatus: 'PENDING',
      source: 'STRIPE',
    },
  });
}

export async function markDonationPaid(donationId, stripeData = {}) {
  return prisma.$transaction(async (tx) => {
    const donation = await tx.donation.findUnique({ where: { id: donationId } });
    if (!donation) throw new AppError('Donation not found', 404);
    if (donation.paymentStatus === 'PAID') return donation;

    const updated = await tx.donation.update({
      where: { id: donationId },
      data: {
        paymentStatus: 'PAID',
        stripeCheckoutSessionId: stripeData.sessionId || donation.stripeCheckoutSessionId,
        stripePaymentIntentId: stripeData.paymentIntentId || donation.stripePaymentIntentId,
        stripeCustomerId: stripeData.customerId || donation.stripeCustomerId,
        receiptUrl: stripeData.receiptUrl || donation.receiptUrl,
      },
    });

    await tx.campaign.update({
      where: { id: donation.campaignId },
      data: {
        amountRaised: { increment: parseFloat(donation.amount) },
        donationCount: { increment: 1 },
      },
    });

    return updated;
  });
}

export async function findDonationBySessionId(sessionId) {
  return prisma.donation.findFirst({
    where: { stripeCheckoutSessionId: sessionId },
    include: { campaign: true },
  });
}
