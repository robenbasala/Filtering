import { z } from 'zod';

function emptyToNull(val) {
  if (val === '' || val === undefined) return null;
  return val;
}

const decimalString = z.union([
  z.number().positive(),
  z.string().regex(/^\d+(\.\d{1,2})?$/),
]);

const optionalDecimal = z.preprocess(
  emptyToNull,
  z.union([
    z.number().positive(),
    z.string().regex(/^\d+(\.\d{1,2})?$/),
    z.null(),
  ]).optional()
);

const optionalEmail = z.preprocess(
  emptyToNull,
  z.string().email().nullable().optional()
);

const optionalString = z.preprocess(
  emptyToNull,
  z.string().nullable().optional()
);

export const createCampaignSchema = z.object({
  title: z.string().min(3).max(200),
  slug: z.string().min(3).max(100).regex(/^[a-z0-9-]+$/).optional(),
  goalAmount: decimalString,
  bonusGoalAmount: optionalDecimal,
  shortStory: optionalString.pipe(z.string().max(5000).nullable().optional()),
  storyHtml: optionalString,
  featuredImageUrl: optionalString,
  organizationId: z.string().uuid().optional(),
});

export const updateCampaignSchema = z.object({
  title: z.string().min(3).max(200).optional(),
  slug: z.string().min(3).max(100).regex(/^[a-z0-9-]+$/).optional(),
  goalAmount: decimalString.optional(),
  bonusGoalAmount: optionalDecimal,
  shortStory: optionalString.pipe(z.string().max(5000).nullable().optional()),
  storyHtml: optionalString,
  featuredImageUrl: optionalString,
  status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']).optional(),
  startDate: z.string().datetime().optional().nullable(),
  endDate: z.string().datetime().optional().nullable(),
  primaryColor: z.string().optional(),
  secondaryColor: z.string().optional(),
  layoutType: z.enum(['HERO', 'CENTERED', 'GRID', 'MINIMAL']).optional(),
  presetTitle: optionalString,
  recurringPresetTitle: optionalString,
  showPresetImage: z.boolean().optional(),
  showTeamImage: z.boolean().optional(),
  sliderMode: optionalString,
  sliderTime: optionalString,
  sliderHeightSm: optionalString,
  sliderHeightMd: optionalString,
  sliderHeightLg: optionalString,
  themeImagesJson: optionalString,
  customDomainEnabled: z.boolean().optional(),
  customDomain: optionalString,
  hideAmountRaised: z.boolean().optional(),
  hideRecentDonationsBox: z.boolean().optional(),
  campaignArchived: z.boolean().optional(),
  confettiEnabled: z.boolean().optional(),
  processingFeeDiamondEnabled: z.boolean().optional(),
  defaultDonationAmountEnabled: z.boolean().optional(),
  defaultDonationAmount: optionalDecimal,
  matchersEnabled: z.boolean().optional(),
  disableCampaignTitle: z.boolean().optional(),
  disableSideBox: z.boolean().optional(),
  disableShare: z.boolean().optional(),
  disableAddTeam: z.boolean().optional(),
  disablePreset: z.boolean().optional(),
  disableDonors: z.boolean().optional(),
  disableTeamList: z.boolean().optional(),
  disablePhoneDonations: z.boolean().optional(),
  disableSlider: z.boolean().optional(),
  fundraiserEmail: optionalEmail,
  sendEmailToFundraiser: z.boolean().optional(),
  fundraiserPhone: optionalString,
  organizationDisplayName: optionalString,
  organizationWebsite: optionalString,
  specialInstructions: optionalString,
  minimumDonationAmount: decimalString.optional(),
  allowProcessingFeeCover: z.boolean().optional(),
  presets: z.array(z.object({
    id: z.string().uuid().optional(),
    title: z.string().min(1),
    amount: decimalString,
    description: optionalString,
    imageUrl: optionalString,
    sortOrder: z.number().int().optional(),
    isRecurring: z.boolean().optional(),
  })).optional(),
  widgets: z.array(z.object({
    id: z.string().uuid().optional(),
    type: z.enum(['WIDGET_1', 'WIDGET_2', 'PAYMENT_WIDGET', 'TITLE_WIDGET']),
    enabled: z.boolean().optional(),
    contentHtml: optionalString,
    sortOrder: z.number().int().optional(),
  })).optional(),
});
