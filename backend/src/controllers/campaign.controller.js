import * as campaignService from '../services/campaign.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const result = await campaignService.listCampaigns(req.user, {
    status: req.query.status,
    search: req.query.search,
    page: parseInt(req.query.page || '1', 10),
    limit: parseInt(req.query.limit || '20', 10),
  });
  res.json(result);
});

export const getById = asyncHandler(async (req, res) => {
  const campaign = await campaignService.getCampaignById(req.params.id, req.user);
  res.json({ campaign });
});

export const getPublicBySlug = asyncHandler(async (req, res) => {
  const campaign = await campaignService.getPublicCampaignBySlug(req.params.slug);
  res.json({ campaign });
});

export const create = asyncHandler(async (req, res) => {
  const campaign = await campaignService.createCampaign(req.body, req.user);
  res.status(201).json({ campaign });
});

export const update = asyncHandler(async (req, res) => {
  const campaign = await campaignService.updateCampaign(req.params.id, req.body, req.user);
  res.json({ campaign });
});

export const remove = asyncHandler(async (req, res) => {
  const result = await campaignService.deleteCampaign(req.params.id, req.user);
  res.json(result);
});

export const publish = asyncHandler(async (req, res) => {
  const campaign = await campaignService.publishCampaign(req.params.id, req.user);
  res.json({ campaign });
});

export const archive = asyncHandler(async (req, res) => {
  const campaign = await campaignService.archiveCampaign(req.params.id, req.user);
  res.json({ campaign });
});

export const dashboardStats = asyncHandler(async (req, res) => {
  const stats = await campaignService.getDashboardStats(req.user);
  res.json(stats);
});

export const checkSlug = asyncHandler(async (req, res) => {
  const { prisma } = await import('../config/prisma.js');
  const slug = req.query.slug;
  const excludeId = req.query.excludeId;

  const existing = await prisma.campaign.findFirst({
    where: {
      slug,
      ...(excludeId ? { NOT: { id: excludeId } } : {}),
    },
  });

  res.json({ available: !existing, slug });
});
