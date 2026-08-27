const CAMPAIGN_FIELDS = [
  'title', 'slug', 'goalAmount', 'bonusGoalAmount', 'shortStory', 'storyHtml',
  'featuredImageUrl', 'status', 'startDate', 'endDate', 'primaryColor', 'secondaryColor',
  'layoutType', 'presetTitle', 'recurringPresetTitle', 'showPresetImage', 'showTeamImage',
  'sliderMode', 'sliderTime', 'sliderHeightSm', 'sliderHeightMd', 'sliderHeightLg',
  'themeImagesJson', 'customDomainEnabled', 'customDomain', 'hideAmountRaised',
  'hideRecentDonationsBox', 'campaignArchived', 'confettiEnabled', 'processingFeeDiamondEnabled',
  'defaultDonationAmountEnabled', 'defaultDonationAmount', 'matchersEnabled',
  'minimumDonationAmount', 'allowProcessingFeeCover', 'disableCampaignTitle', 'disableSideBox',
  'disableShare', 'disableAddTeam', 'disablePreset', 'disableDonors', 'disableTeamList',
  'disablePhoneDonations', 'disableSlider', 'fundraiserEmail', 'sendEmailToFundraiser',
  'fundraiserPhone', 'organizationDisplayName', 'organizationWebsite', 'specialInstructions',
  'presets', 'widgets',
];

function emptyToNull(value) {
  if (value === '' || value === undefined) return null;
  return value;
}

export function buildCampaignPayload(form) {
  const payload = {};

  for (const field of CAMPAIGN_FIELDS) {
    if (form[field] !== undefined) {
      payload[field] = form[field];
    }
  }

  payload.goalAmount = form.goalAmount;
  payload.bonusGoalAmount = emptyToNull(form.bonusGoalAmount);
  payload.defaultDonationAmount = emptyToNull(form.defaultDonationAmount);
  payload.fundraiserEmail = emptyToNull(form.fundraiserEmail);
  payload.startDate = form.startDate ? new Date(form.startDate).toISOString() : null;
  payload.endDate = form.endDate ? new Date(form.endDate).toISOString() : null;
  payload.presets = (form.presets || []).map((p) => ({
    ...p,
    amount: p.amount?.toString?.() || p.amount,
    description: emptyToNull(p.description),
    imageUrl: emptyToNull(p.imageUrl),
  }));
  payload.widgets = form.widgets || form.widgetBlocks || [];

  return payload;
}
