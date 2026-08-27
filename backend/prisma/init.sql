BEGIN TRY

BEGIN TRAN;

-- CreateSchema
IF NOT EXISTS (SELECT * FROM sys.schemas WHERE name = N'dbo') EXEC sp_executesql N'CREATE SCHEMA [dbo];';

-- CreateTable
CREATE TABLE [dbo].[User] (
    [id] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(1000) NOT NULL,
    [email] NVARCHAR(1000) NOT NULL,
    [passwordHash] NVARCHAR(1000) NOT NULL,
    [role] NVARCHAR(1000) NOT NULL CONSTRAINT [User_role_df] DEFAULT 'ORG_ADMIN',
    [organizationId] NVARCHAR(1000),
    [phone] NVARCHAR(1000),
    [isActive] BIT NOT NULL CONSTRAINT [User_isActive_df] DEFAULT 1,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [User_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [User_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [User_email_key] UNIQUE NONCLUSTERED ([email])
);

-- CreateTable
CREATE TABLE [dbo].[Organization] (
    [id] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(1000) NOT NULL,
    [logoUrl] NVARCHAR(1000),
    [website] NVARCHAR(1000),
    [email] NVARCHAR(1000),
    [phone] NVARCHAR(1000),
    [addressStreet] NVARCHAR(1000),
    [addressCity] NVARCHAR(1000),
    [addressState] NVARCHAR(1000),
    [addressZip] NVARCHAR(1000),
    [stripeAccountId] NVARCHAR(1000),
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Organization_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Organization_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Campaign] (
    [id] NVARCHAR(1000) NOT NULL,
    [organizationId] NVARCHAR(1000) NOT NULL,
    [createdByUserId] NVARCHAR(1000) NOT NULL,
    [title] NVARCHAR(1000) NOT NULL,
    [slug] NVARCHAR(1000) NOT NULL,
    [goalAmount] DECIMAL(18,2) NOT NULL,
    [bonusGoalAmount] DECIMAL(18,2),
    [shortStory] NVARCHAR(max),
    [storyHtml] NVARCHAR(max),
    [featuredImageUrl] NVARCHAR(1000),
    [status] NVARCHAR(1000) NOT NULL CONSTRAINT [Campaign_status_df] DEFAULT 'DRAFT',
    [startDate] DATETIME2,
    [endDate] DATETIME2,
    [amountRaised] DECIMAL(18,2) NOT NULL CONSTRAINT [Campaign_amountRaised_df] DEFAULT 0,
    [donationCount] INT NOT NULL CONSTRAINT [Campaign_donationCount_df] DEFAULT 0,
    [primaryColor] NVARCHAR(1000) NOT NULL CONSTRAINT [Campaign_primaryColor_df] DEFAULT '#facc15',
    [secondaryColor] NVARCHAR(1000) NOT NULL CONSTRAINT [Campaign_secondaryColor_df] DEFAULT '#22c55e',
    [layoutType] NVARCHAR(1000) NOT NULL CONSTRAINT [Campaign_layoutType_df] DEFAULT 'HERO',
    [presetTitle] NVARCHAR(1000),
    [recurringPresetTitle] NVARCHAR(1000),
    [showPresetImage] BIT NOT NULL CONSTRAINT [Campaign_showPresetImage_df] DEFAULT 0,
    [showTeamImage] BIT NOT NULL CONSTRAINT [Campaign_showTeamImage_df] DEFAULT 0,
    [sliderMode] NVARCHAR(1000),
    [sliderTime] NVARCHAR(1000),
    [sliderHeightSm] NVARCHAR(1000),
    [sliderHeightMd] NVARCHAR(1000),
    [sliderHeightLg] NVARCHAR(1000),
    [themeImagesJson] NVARCHAR(max),
    [customDomainEnabled] BIT NOT NULL CONSTRAINT [Campaign_customDomainEnabled_df] DEFAULT 0,
    [customDomain] NVARCHAR(1000),
    [hideAmountRaised] BIT NOT NULL CONSTRAINT [Campaign_hideAmountRaised_df] DEFAULT 0,
    [hideRecentDonationsBox] BIT NOT NULL CONSTRAINT [Campaign_hideRecentDonationsBox_df] DEFAULT 0,
    [campaignArchived] BIT NOT NULL CONSTRAINT [Campaign_campaignArchived_df] DEFAULT 0,
    [confettiEnabled] BIT NOT NULL CONSTRAINT [Campaign_confettiEnabled_df] DEFAULT 0,
    [processingFeeDiamondEnabled] BIT NOT NULL CONSTRAINT [Campaign_processingFeeDiamondEnabled_df] DEFAULT 1,
    [defaultDonationAmountEnabled] BIT NOT NULL CONSTRAINT [Campaign_defaultDonationAmountEnabled_df] DEFAULT 0,
    [defaultDonationAmount] DECIMAL(18,2),
    [matchersEnabled] BIT NOT NULL CONSTRAINT [Campaign_matchersEnabled_df] DEFAULT 0,
    [disableCampaignTitle] BIT NOT NULL CONSTRAINT [Campaign_disableCampaignTitle_df] DEFAULT 0,
    [disableSideBox] BIT NOT NULL CONSTRAINT [Campaign_disableSideBox_df] DEFAULT 0,
    [disableShare] BIT NOT NULL CONSTRAINT [Campaign_disableShare_df] DEFAULT 0,
    [disableAddTeam] BIT NOT NULL CONSTRAINT [Campaign_disableAddTeam_df] DEFAULT 0,
    [disablePreset] BIT NOT NULL CONSTRAINT [Campaign_disablePreset_df] DEFAULT 0,
    [disableDonors] BIT NOT NULL CONSTRAINT [Campaign_disableDonors_df] DEFAULT 0,
    [disableTeamList] BIT NOT NULL CONSTRAINT [Campaign_disableTeamList_df] DEFAULT 0,
    [disablePhoneDonations] BIT NOT NULL CONSTRAINT [Campaign_disablePhoneDonations_df] DEFAULT 0,
    [disableSlider] BIT NOT NULL CONSTRAINT [Campaign_disableSlider_df] DEFAULT 0,
    [fundraiserEmail] NVARCHAR(1000),
    [sendEmailToFundraiser] BIT NOT NULL CONSTRAINT [Campaign_sendEmailToFundraiser_df] DEFAULT 0,
    [fundraiserPhone] NVARCHAR(1000),
    [organizationDisplayName] NVARCHAR(1000),
    [organizationWebsite] NVARCHAR(1000),
    [specialInstructions] NVARCHAR(max),
    [minimumDonationAmount] DECIMAL(18,2) NOT NULL CONSTRAINT [Campaign_minimumDonationAmount_df] DEFAULT 5,
    [allowProcessingFeeCover] BIT NOT NULL CONSTRAINT [Campaign_allowProcessingFeeCover_df] DEFAULT 1,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Campaign_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Campaign_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Campaign_slug_key] UNIQUE NONCLUSTERED ([slug])
);

-- CreateTable
CREATE TABLE [dbo].[Donation] (
    [id] NVARCHAR(1000) NOT NULL,
    [campaignId] NVARCHAR(1000) NOT NULL,
    [donorName] NVARCHAR(1000),
    [donorEmail] NVARCHAR(1000),
    [donorPhone] NVARCHAR(1000),
    [amount] DECIMAL(18,2) NOT NULL,
    [processingFeeAmount] DECIMAL(18,2) NOT NULL CONSTRAINT [Donation_processingFeeAmount_df] DEFAULT 0,
    [totalAmount] DECIMAL(18,2) NOT NULL,
    [currency] NVARCHAR(1000) NOT NULL CONSTRAINT [Donation_currency_df] DEFAULT 'USD',
    [isAnonymous] BIT NOT NULL CONSTRAINT [Donation_isAnonymous_df] DEFAULT 0,
    [message] NVARCHAR(max),
    [paymentStatus] NVARCHAR(1000) NOT NULL CONSTRAINT [Donation_paymentStatus_df] DEFAULT 'PENDING',
    [source] NVARCHAR(1000) NOT NULL CONSTRAINT [Donation_source_df] DEFAULT 'STRIPE',
    [stripeCheckoutSessionId] NVARCHAR(1000),
    [stripePaymentIntentId] NVARCHAR(1000),
    [stripeCustomerId] NVARCHAR(1000),
    [receiptUrl] NVARCHAR(1000),
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Donation_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Donation_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[CampaignTeam] (
    [id] NVARCHAR(1000) NOT NULL,
    [campaignId] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(1000) NOT NULL,
    [email] NVARCHAR(1000),
    [phone] NVARCHAR(1000),
    [imageUrl] NVARCHAR(1000),
    [goalAmount] DECIMAL(18,2),
    [amountRaised] DECIMAL(18,2) NOT NULL CONSTRAINT [CampaignTeam_amountRaised_df] DEFAULT 0,
    [slug] NVARCHAR(1000),
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [CampaignTeam_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [CampaignTeam_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[DonationPreset] (
    [id] NVARCHAR(1000) NOT NULL,
    [campaignId] NVARCHAR(1000) NOT NULL,
    [title] NVARCHAR(1000) NOT NULL,
    [amount] DECIMAL(18,2) NOT NULL,
    [description] NVARCHAR(1000),
    [imageUrl] NVARCHAR(1000),
    [sortOrder] INT NOT NULL CONSTRAINT [DonationPreset_sortOrder_df] DEFAULT 0,
    [isRecurring] BIT NOT NULL CONSTRAINT [DonationPreset_isRecurring_df] DEFAULT 0,
    CONSTRAINT [DonationPreset_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[WidgetBlock] (
    [id] NVARCHAR(1000) NOT NULL,
    [campaignId] NVARCHAR(1000) NOT NULL,
    [type] NVARCHAR(1000) NOT NULL,
    [enabled] BIT NOT NULL CONSTRAINT [WidgetBlock_enabled_df] DEFAULT 0,
    [contentHtml] NVARCHAR(max),
    [sortOrder] INT NOT NULL CONSTRAINT [WidgetBlock_sortOrder_df] DEFAULT 0,
    CONSTRAINT [WidgetBlock_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[AuditLog] (
    [id] NVARCHAR(1000) NOT NULL,
    [userId] NVARCHAR(1000),
    [entityType] NVARCHAR(1000) NOT NULL,
    [entityId] NVARCHAR(1000),
    [action] NVARCHAR(1000) NOT NULL,
    [metadataJson] NVARCHAR(max),
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [AuditLog_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [AuditLog_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateIndex
CREATE NONCLUSTERED INDEX [User_organizationId_idx] ON [dbo].[User]([organizationId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [User_email_idx] ON [dbo].[User]([email]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Campaign_organizationId_idx] ON [dbo].[Campaign]([organizationId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Campaign_slug_idx] ON [dbo].[Campaign]([slug]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Campaign_status_idx] ON [dbo].[Campaign]([status]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Campaign_createdAt_idx] ON [dbo].[Campaign]([createdAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Donation_campaignId_idx] ON [dbo].[Donation]([campaignId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Donation_paymentStatus_idx] ON [dbo].[Donation]([paymentStatus]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [Donation_createdAt_idx] ON [dbo].[Donation]([createdAt]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [CampaignTeam_campaignId_idx] ON [dbo].[CampaignTeam]([campaignId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [DonationPreset_campaignId_idx] ON [dbo].[DonationPreset]([campaignId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [WidgetBlock_campaignId_idx] ON [dbo].[WidgetBlock]([campaignId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [AuditLog_userId_idx] ON [dbo].[AuditLog]([userId]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [AuditLog_entityType_idx] ON [dbo].[AuditLog]([entityType]);

-- CreateIndex
CREATE NONCLUSTERED INDEX [AuditLog_createdAt_idx] ON [dbo].[AuditLog]([createdAt]);

-- AddForeignKey
ALTER TABLE [dbo].[User] ADD CONSTRAINT [User_organizationId_fkey] FOREIGN KEY ([organizationId]) REFERENCES [dbo].[Organization]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Campaign] ADD CONSTRAINT [Campaign_organizationId_fkey] FOREIGN KEY ([organizationId]) REFERENCES [dbo].[Organization]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Campaign] ADD CONSTRAINT [Campaign_createdByUserId_fkey] FOREIGN KEY ([createdByUserId]) REFERENCES [dbo].[User]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Donation] ADD CONSTRAINT [Donation_campaignId_fkey] FOREIGN KEY ([campaignId]) REFERENCES [dbo].[Campaign]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[CampaignTeam] ADD CONSTRAINT [CampaignTeam_campaignId_fkey] FOREIGN KEY ([campaignId]) REFERENCES [dbo].[Campaign]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[DonationPreset] ADD CONSTRAINT [DonationPreset_campaignId_fkey] FOREIGN KEY ([campaignId]) REFERENCES [dbo].[Campaign]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[WidgetBlock] ADD CONSTRAINT [WidgetBlock_campaignId_fkey] FOREIGN KEY ([campaignId]) REFERENCES [dbo].[Campaign]([id]) ON DELETE CASCADE ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[AuditLog] ADD CONSTRAINT [AuditLog_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE SET NULL ON UPDATE NO ACTION;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
