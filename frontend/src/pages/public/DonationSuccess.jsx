import { useEffect } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import confetti from 'canvas-confetti';
import { CheckCircle } from 'lucide-react';
import { donationApi } from '../../api/donationApi';
import { campaignApi } from '../../api/campaignApi';
import { formatMoney } from '../../utils/formatMoney';
import { Button } from '../../components/ui/Button';

export default function DonationSuccess() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');

  const { data: campaign } = useQuery({
    queryKey: ['public-campaign', slug],
    queryFn: () => campaignApi.getPublic(slug).then((r) => r.data.campaign),
  });

  const { data: sessionData } = useQuery({
    queryKey: ['checkout-session', sessionId],
    queryFn: () => donationApi.getSessionStatus(sessionId).then((r) => r.data),
    enabled: !!sessionId,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      return status === 'paid' ? false : 2000;
    },
  });

  useEffect(() => {
    if (campaign?.confettiEnabled) {
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    }
  }, [campaign?.confettiEnabled]);

  const donation = sessionData?.donation;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div className="max-w-md w-full text-center bg-white rounded-2xl shadow-lg p-8">
        <div
          className="mx-auto w-16 h-16 rounded-full flex items-center justify-center mb-6"
          style={{ backgroundColor: `${campaign?.primaryColor || '#facc15'}30` }}
        >
          <CheckCircle size={36} style={{ color: campaign?.secondaryColor || '#22c55e' }} />
        </div>

        <h1 className="text-2xl font-bold text-gray-900">Thank You!</h1>
        <p className="text-gray-500 mt-2">
          Your generous donation{donation ? ` of ${formatMoney(donation.totalAmount || donation.amount)}` : ''} has been received.
        </p>

        {campaign && (
          <p className="text-sm text-gray-400 mt-4">
            Supporting: <span className="font-medium text-gray-600">{campaign.title}</span>
          </p>
        )}

        <p className="text-xs text-gray-400 mt-6">
          A receipt will be sent to your email if provided.
        </p>

        <Link to={`/campaign/${slug}`} className="block mt-8">
          <Button variant="brand" className="w-full" style={{ backgroundColor: campaign?.primaryColor }}>
            Back to Campaign
          </Button>
        </Link>
      </div>
    </div>
  );
}
