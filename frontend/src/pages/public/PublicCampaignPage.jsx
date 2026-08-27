import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { campaignApi } from '../../api/campaignApi';
import { PublicCampaignLayout } from '../../components/layout/PublicCampaignLayout';
import { DonationForm } from '../../components/forms/DonationForm';
import { ProgressBar } from '../../components/ui/ProgressBar';
import { RecentDonations } from '../../components/public/RecentDonations';
import { ShareButtons } from '../../components/public/ShareButtons';
import { formatMoney } from '../../utils/formatMoney';

function HeroLayout({ campaign }) {
  return (
    <>
      {campaign.featuredImageUrl && !campaign.disableSlider && (
        <div className="w-full h-48 sm:h-64 md:h-80 lg:h-96 bg-gray-100">
          <img src={campaign.featuredImageUrl} alt={campaign.title} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="max-w-6xl mx-auto px-4 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
          <div className="lg:col-span-3 space-y-6">
            <CampaignContent campaign={campaign} />
          </div>
          <div className="lg:col-span-2">
            <DonationSidebar campaign={campaign} />
          </div>
        </div>
      </div>
    </>
  );
}

function CenteredLayout({ campaign }) {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 lg:py-12">
      {campaign.featuredImageUrl && (
        <img src={campaign.featuredImageUrl} alt="" className="w-full rounded-2xl mb-8 object-cover max-h-80" />
      )}
      <CampaignContent campaign={campaign} centered />
      <div className="mt-8">
        <DonationSidebar campaign={campaign} />
      </div>
    </div>
  );
}

function GridLayout({ campaign }) {
  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <CampaignContent campaign={campaign} />
        </div>
        <DonationSidebar campaign={campaign} />
      </div>
    </div>
  );
}

function MinimalLayout({ campaign }) {
  return (
    <div className="max-w-lg mx-auto px-4 py-12">
      {!campaign.disableCampaignTitle && (
        <h1 className="text-2xl font-bold text-center mb-2">{campaign.title}</h1>
      )}
      {!campaign.hideAmountRaised && (
        <div className="mb-6">
          <ProgressBar
            raised={campaign.amountRaised}
            goal={campaign.goalAmount}
            bonusGoal={campaign.bonusGoalAmount}
            primaryColor={campaign.primaryColor}
            secondaryColor={campaign.secondaryColor}
          />
        </div>
      )}
      <DonationSidebar campaign={campaign} />
    </div>
  );
}

function CampaignContent({ campaign, centered }) {
  return (
    <>
      {!campaign.disableCampaignTitle && (
        <h1 className={`font-bold text-gray-900 ${centered ? 'text-3xl text-center' : 'text-3xl lg:text-4xl'}`}>
          {campaign.title}
        </h1>
      )}

      {campaign.organization && (
        <p className={`text-gray-500 ${centered ? 'text-center' : ''}`}>
          {campaign.organizationDisplayName || campaign.organization.name}
        </p>
      )}

      {!campaign.hideAmountRaised && (
        <ProgressBar
          raised={campaign.amountRaised}
          goal={campaign.goalAmount}
          bonusGoal={campaign.bonusGoalAmount}
          primaryColor={campaign.primaryColor}
          secondaryColor={campaign.secondaryColor}
        />
      )}

      {campaign.bonusGoalAmount && parseFloat(campaign.amountRaised) >= parseFloat(campaign.goalAmount) && (
        <p className="text-sm font-medium" style={{ color: campaign.secondaryColor }}>
          Bonus goal: {formatMoney(campaign.bonusGoalAmount)}
        </p>
      )}

      {campaign.shortStory && (
        <p className={`text-lg text-gray-600 leading-relaxed ${centered ? 'text-center' : ''}`}>
          {campaign.shortStory}
        </p>
      )}

      {campaign.storyHtml && (
        <div
          className="prose prose-gray max-w-none"
          dangerouslySetInnerHTML={{ __html: campaign.storyHtml }}
        />
      )}

      {campaign.widgetBlocks?.filter((w) => w.enabled && w.type === 'WIDGET_1').map((w) => (
        <div key={w.id} className="p-4 rounded-xl bg-gray-50" dangerouslySetInnerHTML={{ __html: w.contentHtml }} />
      ))}

      {!campaign.disableShare && (
        <ShareButtons slug={campaign.slug} title={campaign.title} />
      )}
    </>
  );
}

function DonationSidebar({ campaign }) {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6 sticky top-6">
        <h2 className="text-xl font-bold mb-4" style={{ color: campaign.secondaryColor }}>
          Make a Donation
        </h2>
        <DonationForm campaign={campaign} />
      </div>

      {!campaign.hideRecentDonationsBox && !campaign.disableDonors && (
        <div className="bg-white rounded-2xl border border-gray-200 p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Recent Donations</h3>
          <RecentDonations
            donations={campaign.donations}
            primaryColor={campaign.primaryColor}
          />
        </div>
      )}

      {!campaign.disableSideBox && campaign.organization && (
        <div className="bg-gray-50 rounded-2xl p-6 text-sm">
          <p className="font-semibold">{campaign.organizationDisplayName || campaign.organization.name}</p>
          {campaign.organizationWebsite && (
            <a href={campaign.organizationWebsite} className="text-blue-600 hover:underline text-xs" target="_blank" rel="noopener noreferrer">
              {campaign.organizationWebsite}
            </a>
          )}
          {campaign.specialInstructions && (
            <p className="text-gray-500 mt-2 text-xs">{campaign.specialInstructions}</p>
          )}
        </div>
      )}
    </div>
  );
}

const layouts = {
  HERO: HeroLayout,
  CENTERED: CenteredLayout,
  GRID: GridLayout,
  MINIMAL: MinimalLayout,
};

export default function PublicCampaignPage() {
  const { slug } = useParams();

  const { data: campaign, isLoading, error } = useQuery({
    queryKey: ['public-campaign', slug],
    queryFn: () => campaignApi.getPublic(slug).then((r) => r.data.campaign),
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin h-10 w-10 border-2 border-gray-300 border-t-gray-900 rounded-full" />
      </div>
    );
  }

  if (error || !campaign) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Campaign Not Found</h1>
          <p className="text-gray-500 mt-2">This campaign may be inactive or does not exist.</p>
        </div>
      </div>
    );
  }

  const Layout = layouts[campaign.layoutType] || HeroLayout;

  return (
    <PublicCampaignLayout campaign={campaign}>
      <Layout campaign={campaign} />
    </PublicCampaignLayout>
  );
}
