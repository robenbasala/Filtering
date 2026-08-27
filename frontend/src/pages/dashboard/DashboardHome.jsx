import { useQuery } from '@tanstack/react-query';
import { Heart, TrendingUp, Megaphone, DollarSign } from 'lucide-react';
import { campaignApi } from '../../api/campaignApi';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { formatMoney, formatDateTime } from '../../utils/formatMoney';

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <Card>
      <CardContent className="flex items-center gap-4 py-5">
        <div className={`p-3 rounded-xl ${color}`}>
          <Icon size={22} />
        </div>
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function DashboardHome() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => campaignApi.dashboardStats().then((r) => r.data),
  });

  if (isLoading) {
    return <div className="animate-pulse space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => <div key={i} className="h-24 bg-gray-200 rounded-xl" />)}
      </div>
    </div>;
  }

  const stats = data || {};

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your fundraising activity</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={DollarSign} label="Total Raised" value={formatMoney(stats.totalRaised)} color="bg-green-100 text-green-700" />
        <StatCard icon={Heart} label="Total Donations" value={stats.totalDonations || 0} color="bg-red-100 text-red-700" />
        <StatCard icon={Megaphone} label="Active Campaigns" value={stats.activeCampaigns || 0} color="bg-blue-100 text-blue-700" />
        <StatCard icon={TrendingUp} label="Avg. Donation" value={formatMoney(stats.averageDonation)} color="bg-amber-100 text-amber-700" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Recent Donations</CardTitle></CardHeader>
          <CardContent>
            {stats.recentDonations?.length ? (
              <div className="space-y-3">
                {stats.recentDonations.map((d) => (
                  <div key={d.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium">{d.isAnonymous ? 'Anonymous' : d.donorName}</p>
                      <p className="text-xs text-gray-500">{d.campaign?.title}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-green-700">{formatMoney(d.amount)}</p>
                      <p className="text-xs text-gray-400">{formatDateTime(d.createdAt)}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No donations yet</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Top Campaigns</CardTitle></CardHeader>
          <CardContent>
            {stats.topCampaigns?.length ? (
              <div className="space-y-3">
                {stats.topCampaigns.map((c) => (
                  <div key={c.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-medium">{c.title}</p>
                      <Badge status={c.status} />
                    </div>
                    <p className="text-sm font-semibold">{formatMoney(c.amountRaised)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500">No campaigns yet</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
