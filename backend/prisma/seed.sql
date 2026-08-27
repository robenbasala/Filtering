-- Seed data (run via sqlcmd when Prisma seed is unavailable)
DELETE FROM [AuditLog];
DELETE FROM [Donation];
DELETE FROM [DonationPreset];
DELETE FROM [WidgetBlock];
DELETE FROM [CampaignTeam];
DELETE FROM [Campaign];
DELETE FROM [User];
DELETE FROM [Organization];

DECLARE @orgId NVARCHAR(1000) = NEWID();
DECLARE @adminId NVARCHAR(1000) = NEWID();
DECLARE @fundraiserId NVARCHAR(1000) = NEWID();
DECLARE @camp1Id NVARCHAR(1000) = NEWID();
DECLARE @camp2Id NVARCHAR(1000) = NEWID();
DECLARE @camp3Id NVARCHAR(1000) = NEWID();

INSERT INTO [Organization] (id, name, email, website, phone, addressStreet, addressCity, addressState, addressZip, createdAt, updatedAt)
VALUES (@orgId, N'Chesed Foundation', N'info@chesedfoundation.org', N'https://chesedfoundation.org', N'555-0100', N'123 Main Street', N'Brooklyn', N'NY', N'11201', GETDATE(), GETDATE());

INSERT INTO [User] (id, name, email, passwordHash, role, organizationId, isActive, createdAt, updatedAt)
VALUES (@adminId, N'Super Admin', N'admin@example.com', N'$2b$12$LZJXLtszPIXu9rLefhU33eu8H77oh8DdbUYsGfrrIiSCwdcmgWyyC', N'SUPER_ADMIN', NULL, 1, GETDATE(), GETDATE());

INSERT INTO [User] (id, name, email, passwordHash, role, organizationId, phone, isActive, createdAt, updatedAt)
VALUES (@fundraiserId, N'Sarah Cohen', N'fundraiser@example.com', N'$2b$12$S2E/kldtJVGTvLJbHEhHceIoBoqOnD3ackPD/8BTIGY/d5t0KW8MW', N'ORG_ADMIN', @orgId, N'555-0101', 1, GETDATE(), GETDATE());

INSERT INTO [Campaign] (id, organizationId, createdByUserId, title, slug, goalAmount, bonusGoalAmount, shortStory, storyHtml, status, amountRaised, donationCount, confettiEnabled, fundraiserEmail, organizationDisplayName, minimumDonationAmount, createdAt, updatedAt)
VALUES (@camp1Id, @orgId, @fundraiserId, N'Help the Friedman Family', N'help-friedman-family', 50000, 75000, N'The Friedman family needs our community support during this difficult time.', N'<p>Please help us raise funds for medical expenses and daily needs.</p>', N'ACTIVE', 12500, 8, 1, N'fundraiser@example.com', N'Chesed Foundation', 18, GETDATE(), GETDATE());

INSERT INTO [Campaign] (id, organizationId, createdByUserId, title, slug, goalAmount, shortStory, storyHtml, status, primaryColor, secondaryColor, layoutType, amountRaised, donationCount, minimumDonationAmount, createdAt, updatedAt)
VALUES (@camp2Id, @orgId, @fundraiserId, N'New Community Center', N'new-community-center', 100000, N'Building a new community center for families in need.', N'<p>Our community deserves a safe, welcoming space.</p>', N'ACTIVE', N'#3b82f6', N'#10b981', N'CENTERED', 3200, 3, 10, GETDATE(), GETDATE());

INSERT INTO [Campaign] (id, organizationId, createdByUserId, title, slug, goalAmount, shortStory, status, createdAt, updatedAt)
VALUES (@camp3Id, @orgId, @fundraiserId, N'Summer Camp Scholarship Fund', N'summer-camp-scholarship', 25000, N'Draft campaign for summer camp scholarships.', N'DRAFT', GETDATE(), GETDATE());

INSERT INTO [DonationPreset] (id, campaignId, title, amount, sortOrder) VALUES
(NEWID(), @camp1Id, N'Bronze', 18, 0),
(NEWID(), @camp1Id, N'Silver', 54, 1),
(NEWID(), @camp1Id, N'Gold', 180, 2),
(NEWID(), @camp1Id, N'Platinum', 360, 3);

INSERT INTO [WidgetBlock] (id, campaignId, type, enabled, sortOrder)
SELECT NEWID(), c.id, t.type, 0, t.sortOrder
FROM [Campaign] c
CROSS JOIN (VALUES (N'WIDGET_1',0),(N'WIDGET_2',1),(N'PAYMENT_WIDGET',2),(N'TITLE_WIDGET',3)) t(type, sortOrder);

INSERT INTO [Donation] (id, campaignId, donorName, donorEmail, amount, totalAmount, isAnonymous, paymentStatus, source, createdAt, updatedAt) VALUES
(NEWID(), @camp1Id, N'David L.', N'david@example.com', 180, 180, 0, N'PAID', N'MANUAL', DATEADD(day,-1,GETDATE()), GETDATE()),
(NEWID(), @camp1Id, N'Anonymous', NULL, 360, 360, 1, N'PAID', N'STRIPE', DATEADD(day,-2,GETDATE()), GETDATE()),
(NEWID(), @camp1Id, N'Rachel M.', N'rachel@example.com', 54, 54, 0, N'PAID', N'MANUAL', DATEADD(day,-3,GETDATE()), GETDATE()),
(NEWID(), @camp2Id, N'Avi B.', N'avi@example.com', 500, 500, 0, N'PAID', N'MANUAL', DATEADD(day,-1,GETDATE()), GETDATE());

PRINT 'Seed completed.';
