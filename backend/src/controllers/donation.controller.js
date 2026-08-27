import * as donationService from '../services/donation.service.js';
import * as campaignService from '../services/campaign.service.js';
import * as stripeService from '../services/stripe.service.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const list = asyncHandler(async (req, res) => {
  const result = await donationService.listDonations(req.user, {
    campaignId: req.query.campaignId,
    paymentStatus: req.query.paymentStatus,
    startDate: req.query.startDate,
    endDate: req.query.endDate,
    page: parseInt(req.query.page || '1', 10),
    limit: parseInt(req.query.limit || '50', 10),
  });
  res.json(result);
});

export const listByCampaign = asyncHandler(async (req, res) => {
  const donations = await donationService.listCampaignDonations(req.params.id, req.user);
  res.json({ donations });
});

export const createManual = asyncHandler(async (req, res) => {
  const donation = await donationService.createManualDonation(req.body, req.user);
  res.status(201).json({ donation });
});

export const createCheckoutSession = asyncHandler(async (req, res) => {
  const campaign = await campaignService.getPublicCampaignBySlug(req.params.slug);
  const result = await stripeService.createCheckoutSession(campaign, req.body);
  res.json(result);
});

export const getSessionStatus = asyncHandler(async (req, res) => {
  const result = await stripeService.getCheckoutSessionStatus(req.query.session_id);
  res.json(result);
});

export const exportCsv = asyncHandler(async (req, res) => {
  const result = await donationService.listDonations(req.user, {
    campaignId: req.query.campaignId,
    paymentStatus: req.query.paymentStatus,
    startDate: req.query.startDate,
    endDate: req.query.endDate,
    page: 1,
    limit: 10000,
  });

  const headers = ['ID', 'Donor Name', 'Email', 'Amount', 'Status', 'Campaign', 'Date', 'Source'];
  const rows = result.donations.map((d) => [
    d.id,
    d.isAnonymous ? 'Anonymous' : (d.donorName || ''),
    d.donorEmail || '',
    d.amount,
    d.paymentStatus,
    d.campaign?.title || '',
    d.createdAt,
    d.source,
  ]);

  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=donations.csv');
  res.send(csv);
});
