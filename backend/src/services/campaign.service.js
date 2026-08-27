import { prisma } from '../config/prisma.js';
import { AppError } from '../middleware/errorHandler.js';
import { generateUniqueSlug } from '../utils/slugify.js';
import { sanitizeStoryHtml } from '../utils/sanitizeHtml.js';
import { serializeCampaign } from '../utils/money.js';

const campaignInclude = {
  organization: true,
  presets: { orderBy: { sortOrder: 'asc' } },
  widgetBlocks: { orderBy: { sortOrder: 'asc' } },
  teamMembers: true,
  createdBy: { select: { id: true, name: true, email: true } },
};

function buildCampaignWhere(user) {
  if (user.role === 'SUPER_ADMIN') return {};
  return { organizationId: user.organizationId };
}

export async function listCampaigns(user, { status, search, page = 1, limit = 20 } = {}) {
  const where = {
    ...buildCampaignWhere(user),
    ...(status ? { status } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search } },
            { slug: { contains: search } },
          ],
        }
      : {}),
  };

  const [campaigns, total] = await Promise.all([
    prisma.campaign.findMany({
      where,
      include: {
        organization: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.campaign.count({ where }),
  ]);

  return {
    campaigns: campaigns.map(serializeCampaign),
    total,
    page,
    limit,
  };
}

export async function getCampaignById(id, user) {
  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: campaignInclude,
  });

  if (!campaign) throw new AppError('Campaign not found', 404);
  assertCampaignAccess(campaign, user);
  return serializeCampaign(campaign);
}

export async function getPublicCampaignBySlug(slug) {
  const campaign = await prisma.campaign.findFirst({
    where: { slug, status: 'ACTIVE' },
    include: {
      organization: { select: { id: true, name: true, logoUrl: true } },
      presets: { orderBy: { sortOrder: 'asc' } },
      widgetBlocks: { orderBy: { sortOrder: 'asc' } },
      teamMembers: true,
      donations: {
        where: { paymentStatus: 'PAID' },
        orderBy: { createdAt: 'desc' },
        take: 10,
        select: {
          id: true,
          donorName: true,
          amount: true,
          isAnonymous: true,
          message: true,
          createdAt: true,
        },
      },
    },
  });

  if (!campaign) throw new AppError('Campaign not found', 404);
  return serializeCampaign(campaign);
}

export async function createCampaign(data, user) {
  const organizationId = user.role === 'SUPER_ADMIN' && data.organizationId
    ? data.organizationId
    : user.organizationId;

  if (!organizationId) {
    throw new AppError('Organization is required to create a campaign', 400);
  }

  const slug = data.slug
    ? data.slug
    : await generateUniqueSlug(prisma, data.title);

  const existingSlug = await prisma.campaign.findUnique({ where: { slug } });
  if (existingSlug) throw new AppError('Slug already in use', 409);

  const campaign = await prisma.campaign.create({
    data: {
      organizationId,
      createdByUserId: user.id,
      title: data.title,
      slug,
      goalAmount: data.goalAmount,
      bonusGoalAmount: data.bonusGoalAmount || null,
      shortStory: data.shortStory || null,
      storyHtml: sanitizeStoryHtml(data.storyHtml),
      featuredImageUrl: data.featuredImageUrl || null,
    },
    include: campaignInclude,
  });

  await seedDefaultWidgets(campaign.id);

  const full = await prisma.campaign.findUnique({
    where: { id: campaign.id },
    include: campaignInclude,
  });

  return serializeCampaign(full);
}

export async function updateCampaign(id, data, user) {
  const existing = await prisma.campaign.findUnique({ where: { id } });
  if (!existing) throw new AppError('Campaign not found', 404);
  assertCampaignAccess(existing, user);

  if (data.slug && data.slug !== existing.slug) {
    if (existing.status === 'ACTIVE') {
      throw new AppError(
        'Cannot change slug of an active campaign. Archive it first or contact support.',
        400
      );
    }
    const slugTaken = await prisma.campaign.findFirst({
      where: { slug: data.slug, NOT: { id } },
    });
    if (slugTaken) throw new AppError('Slug already in use', 409);
  }

  const { presets, widgets, storyHtml, ...campaignData } = data;

  if (storyHtml !== undefined) {
    campaignData.storyHtml = sanitizeStoryHtml(storyHtml);
  }

  await prisma.campaign.update({
    where: { id },
    data: campaignData,
  });

  if (presets) {
    await prisma.donationPreset.deleteMany({ where: { campaignId: id } });
    if (presets.length > 0) {
      await prisma.donationPreset.createMany({
        data: presets.map((p, i) => ({
          campaignId: id,
          title: p.title,
          amount: p.amount,
          description: p.description || null,
          imageUrl: p.imageUrl || null,
          sortOrder: p.sortOrder ?? i,
          isRecurring: p.isRecurring ?? false,
        })),
      });
    }
  }

  if (widgets) {
    for (const widget of widgets) {
      const existingWidget = await prisma.widgetBlock.findFirst({
        where: { campaignId: id, type: widget.type },
      });

      const widgetData = {
        enabled: widget.enabled ?? false,
        contentHtml: widget.contentHtml ? sanitizeStoryHtml(widget.contentHtml) : null,
        sortOrder: widget.sortOrder ?? 0,
      };

      if (existingWidget) {
        await prisma.widgetBlock.update({
          where: { id: existingWidget.id },
          data: widgetData,
        });
      } else {
        await prisma.widgetBlock.create({
          data: { campaignId: id, type: widget.type, ...widgetData },
        });
      }
    }
  }

  const updated = await prisma.campaign.findUnique({
    where: { id },
    include: campaignInclude,
  });

  return serializeCampaign(updated);
}

export async function deleteCampaign(id, user) {
  const existing = await prisma.campaign.findUnique({ where: { id } });
  if (!existing) throw new AppError('Campaign not found', 404);
  assertCampaignAccess(existing, user);

  await prisma.campaign.delete({ where: { id } });
  return { success: true };
}

export async function publishCampaign(id, user) {
  const existing = await prisma.campaign.findUnique({ where: { id } });
  if (!existing) throw new AppError('Campaign not found', 404);
  assertCampaignAccess(existing, user);

  const updated = await prisma.campaign.update({
    where: { id },
    data: { status: 'ACTIVE', campaignArchived: false },
    include: campaignInclude,
  });

  return serializeCampaign(updated);
}

export async function archiveCampaign(id, user) {
  const existing = await prisma.campaign.findUnique({ where: { id } });
  if (!existing) throw new AppError('Campaign not found', 404);
  assertCampaignAccess(existing, user);

  const updated = await prisma.campaign.update({
    where: { id },
    data: { status: 'ARCHIVED', campaignArchived: true },
    include: campaignInclude,
  });

  return serializeCampaign(updated);
}

export async function getDashboardStats(user) {
  const where = buildCampaignWhere(user);
  const campaignIds = (
    await prisma.campaign.findMany({ where, select: { id: true } })
  ).map((c) => c.id);

  const [campaigns, donations, recentDonations] = await Promise.all([
    prisma.campaign.findMany({
      where,
      select: {
        id: true,
        title: true,
        amountRaised: true,
        donationCount: true,
        status: true,
        goalAmount: true,
      },
      orderBy: { amountRaised: 'desc' },
    }),
    prisma.donation.findMany({
      where: {
        campaignId: { in: campaignIds },
        paymentStatus: 'PAID',
      },
      select: { amount: true, createdAt: true, donorName: true, campaignId: true },
    }),
    prisma.donation.findMany({
      where: {
        campaignId: { in: campaignIds },
        paymentStatus: 'PAID',
      },
      include: {
        campaign: { select: { title: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 10,
    }),
  ]);

  const totalRaised = donations.reduce((sum, d) => sum + parseFloat(d.amount), 0);
  const totalDonations = donations.length;
  const activeCampaigns = campaigns.filter((c) => c.status === 'ACTIVE').length;
  const avgDonation = totalDonations > 0 ? totalRaised / totalDonations : 0;

  return {
    totalRaised: totalRaised.toFixed(2),
    totalDonations,
    activeCampaigns,
    averageDonation: avgDonation.toFixed(2),
    topCampaigns: campaigns.slice(0, 5).map(serializeCampaign),
    recentDonations: recentDonations.map((d) => ({
      ...d,
      amount: d.amount.toString(),
    })),
  };
}

function assertCampaignAccess(campaign, user) {
  if (user.role === 'SUPER_ADMIN') return;
  if (campaign.organizationId !== user.organizationId) {
    throw new AppError('Access denied', 403);
  }
}

async function seedDefaultWidgets(campaignId) {
  const types = ['WIDGET_1', 'WIDGET_2', 'PAYMENT_WIDGET', 'TITLE_WIDGET'];
  await prisma.widgetBlock.createMany({
    data: types.map((type, i) => ({
      campaignId,
      type,
      enabled: false,
      sortOrder: i,
    })),
  });
}
