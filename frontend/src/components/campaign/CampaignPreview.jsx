import { ProgressBar } from '../ui/ProgressBar';
import { formatMoney } from '../../utils/formatMoney';

export function CampaignPreview({ campaign }) {
  if (!campaign) return null;

  const layout = campaign.layoutType || 'HERO';

  return (
    <div className="rounded-xl border border-gray-200 overflow-hidden bg-white text-sm">
      <div className="px-3 py-2 bg-gray-50 border-b border-gray-100 text-xs text-gray-500 font-medium">
        Live Preview
      </div>

      {layout === 'HERO' && campaign.featuredImageUrl && (
        <div className="h-32 bg-gray-100">
          <img src={campaign.featuredImageUrl} alt="" className="w-full h-full object-cover" />
        </div>
      )}

      <div className="p-4 space-y-3" style={{ '--primary': campaign.primaryColor, '--secondary': campaign.secondaryColor }}>
        {!campaign.disableCampaignTitle && (
          <h3 className="font-bold text-base leading-tight">{campaign.title || 'Campaign Title'}</h3>
        )}

        {campaign.shortStory && (
          <p className="text-gray-600 text-xs leading-relaxed">{campaign.shortStory}</p>
        )}

        {!campaign.hideAmountRaised && (
          <ProgressBar
            raised={campaign.amountRaised || 0}
            goal={campaign.goalAmount}
            bonusGoal={campaign.bonusGoalAmount}
            primaryColor={campaign.primaryColor}
            secondaryColor={campaign.secondaryColor}
          />
        )}

        {!campaign.disablePreset && campaign.presets?.length > 0 && (
          <div className="grid grid-cols-2 gap-1.5">
            {campaign.presets.slice(0, 4).map((p) => (
              <div
                key={p.id || p.title}
                className="py-2 text-center rounded-lg border text-xs font-medium"
                style={{ borderColor: campaign.primaryColor, color: campaign.secondaryColor }}
              >
                {formatMoney(p.amount)}
              </div>
            ))}
          </div>
        )}

        <div
          className="h-8 rounded-lg flex items-center justify-center text-xs font-semibold"
          style={{ backgroundColor: campaign.primaryColor }}
        >
          Donate Now
        </div>
      </div>
    </div>
  );
}
