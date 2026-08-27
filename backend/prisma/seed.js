import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean existing data (order matters for FK constraints)
  await prisma.auditLog.deleteMany();
  await prisma.donation.deleteMany();
  await prisma.donationPreset.deleteMany();
  await prisma.widgetBlock.deleteMany();
  await prisma.campaignTeam.deleteMany();
  await prisma.campaign.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organization.deleteMany();

  const org = await prisma.organization.create({
    data: {
      name: 'Chesed Foundation',
      email: 'info@chesedfoundation.org',
      website: 'https://chesedfoundation.org',
      phone: '555-0100',
      addressStreet: '123 Main Street',
      addressCity: 'Brooklyn',
      addressState: 'NY',
      addressZip: '11201',
    },
  });

  const adminHash = await bcrypt.hash('Admin123!', 12);
  const fundraiserHash = await bcrypt.hash('Fundraiser123!', 12);

  const superAdmin = await prisma.user.create({
    data: {
      name: 'Super Admin',
      email: 'admin@example.com',
      passwordHash: adminHash,
      role: 'SUPER_ADMIN',
    },
  });

  const fundraiser = await prisma.user.create({
    data: {
      name: 'Sarah Cohen',
      email: 'fundraiser@example.com',
      passwordHash: fundraiserHash,
      role: 'ORG_ADMIN',
      organizationId: org.id,
      phone: '555-0101',
    },
  });

  const campaign1 = await prisma.campaign.create({
    data: {
      organizationId: org.id,
      createdByUserId: fundraiser.id,
      title: 'Help the Friedman Family',
      slug: 'help-friedman-family',
      goalAmount: 50000,
      bonusGoalAmount: 75000,
      shortStory: 'The Friedman family needs our community support during this difficult time.',
      storyHtml: '<p>Please help us raise funds for medical expenses and daily needs. Every donation makes a difference.</p>',
      status: 'ACTIVE',
      primaryColor: '#facc15',
      secondaryColor: '#22c55e',
      layoutType: 'HERO',
      confettiEnabled: true,
      amountRaised: 12500,
      donationCount: 8,
      fundraiserEmail: 'fundraiser@example.com',
      organizationDisplayName: 'Chesed Foundation',
      minimumDonationAmount: 18,
    },
  });

  const campaign2 = await prisma.campaign.create({
    data: {
      organizationId: org.id,
      createdByUserId: fundraiser.id,
      title: 'New Community Center',
      slug: 'new-community-center',
      goalAmount: 100000,
      shortStory: 'Building a new community center for families in need.',
      storyHtml: '<p>Our community deserves a safe, welcoming space. Join us in making this vision a reality.</p>',
      status: 'ACTIVE',
      primaryColor: '#3b82f6',
      secondaryColor: '#10b981',
      layoutType: 'CENTERED',
      amountRaised: 3200,
      donationCount: 3,
      minimumDonationAmount: 10,
    },
  });

  const draftCampaign = await prisma.campaign.create({
    data: {
      organizationId: org.id,
      createdByUserId: fundraiser.id,
      title: 'Summer Camp Scholarship Fund',
      slug: 'summer-camp-scholarship',
      goalAmount: 25000,
      shortStory: 'Draft campaign for summer camp scholarships.',
      status: 'DRAFT',
    },
  });

  // Presets for campaign 1
  await prisma.donationPreset.createMany({
    data: [
      { campaignId: campaign1.id, title: 'Bronze', amount: 18, sortOrder: 0 },
      { campaignId: campaign1.id, title: 'Silver', amount: 54, sortOrder: 1 },
      { campaignId: campaign1.id, title: 'Gold', amount: 180, sortOrder: 2 },
      { campaignId: campaign1.id, title: 'Platinum', amount: 360, sortOrder: 3 },
    ],
  });

  // Widgets
  const widgetTypes = ['WIDGET_1', 'WIDGET_2', 'PAYMENT_WIDGET', 'TITLE_WIDGET'];
  for (const [i, type] of widgetTypes.entries()) {
    await prisma.widgetBlock.create({
      data: { campaignId: campaign1.id, type, enabled: false, sortOrder: i },
    });
    await prisma.widgetBlock.create({
      data: { campaignId: campaign2.id, type, enabled: false, sortOrder: i },
    });
    await prisma.widgetBlock.create({
      data: { campaignId: draftCampaign.id, type, enabled: false, sortOrder: i },
    });
  }

  // Sample donations
  const donations = [
    { campaignId: campaign1.id, donorName: 'David L.', donorEmail: 'david@example.com', amount: 180, daysAgo: 1 },
    { campaignId: campaign1.id, donorName: 'Anonymous', donorEmail: null, amount: 360, isAnonymous: true, daysAgo: 2 },
    { campaignId: campaign1.id, donorName: 'Rachel M.', donorEmail: 'rachel@example.com', amount: 54, daysAgo: 3 },
    { campaignId: campaign1.id, donorName: 'Yosef K.', donorEmail: 'yosef@example.com', amount: 1000, daysAgo: 5 },
    { campaignId: campaign1.id, donorName: 'Miriam S.', donorEmail: 'miriam@example.com', amount: 18, daysAgo: 7 },
    { campaignId: campaign2.id, donorName: 'Avi B.', donorEmail: 'avi@example.com', amount: 500, daysAgo: 1 },
    { campaignId: campaign2.id, donorName: 'Leah G.', donorEmail: 'leah@example.com', amount: 250, daysAgo: 4 },
    { campaignId: campaign2.id, donorName: 'Chaim R.', donorEmail: 'chaim@example.com', amount: 100, daysAgo: 6 },
  ];

  for (const d of donations) {
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - d.daysAgo);

    await prisma.donation.create({
      data: {
        campaignId: d.campaignId,
        donorName: d.donorName,
        donorEmail: d.donorEmail,
        amount: d.amount,
        totalAmount: d.amount,
        isAnonymous: d.isAnonymous || false,
        paymentStatus: 'PAID',
        source: d.isAnonymous ? 'STRIPE' : 'MANUAL',
        createdAt,
      },
    });
  }

  await prisma.auditLog.create({
    data: {
      userId: superAdmin.id,
      entityType: 'Organization',
      entityId: org.id,
      action: 'SEED',
      metadataJson: JSON.stringify({ message: 'Initial seed data created' }),
    },
  });

  console.log('Seed completed!');
  console.log('  Super Admin: admin@example.com / Admin123!');
  console.log('  Fundraiser:  fundraiser@example.com / Fundraiser123!');
  console.log('  Campaigns:   help-friedman-family, new-community-center');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
