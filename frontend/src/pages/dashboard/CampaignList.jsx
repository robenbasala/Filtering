import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Plus, Search, ExternalLink, Copy, Archive, Pencil } from 'lucide-react';
import { toast } from 'sonner';
import { campaignApi } from '../../api/campaignApi';
import { getErrorMessage } from '../../api/client';
import { buildCampaignUrl } from '../../utils/buildCampaignUrl';
import { formatMoney, formatDate } from '../../utils/formatMoney';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';

export default function CampaignList() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['campaigns', search, status],
    queryFn: () => campaignApi.list({ search, status: status || undefined }).then((r) => r.data),
  });

  const archiveMutation = useMutation({
    mutationFn: (id) => campaignApi.archive(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Campaign archived');
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const copyLink = (slug) => {
    navigator.clipboard.writeText(buildCampaignUrl(slug));
    toast.success('Link copied!');
  };

  const campaigns = data?.campaigns || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Campaigns</h1>
          <p className="text-gray-500 text-sm mt-1">Manage your fundraising campaigns</p>
        </div>
        <Link to="/dashboard/campaigns/new">
          <Button variant="brand"><Plus size={18} /> New Campaign</Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <Input
            placeholder="Search campaigns..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={[
            { value: '', label: 'All statuses' },
            { value: 'DRAFT', label: 'Draft' },
            { value: 'ACTIVE', label: 'Active' },
            { value: 'ARCHIVED', label: 'Archived' },
          ]}
          className="w-full sm:w-48"
        />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 font-medium text-gray-600">Title</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Goal</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Raised</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Created</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : campaigns.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No campaigns found</td></tr>
              ) : (
                campaigns.map((c) => (
                  <tr key={c.id} className="border-b border-gray-50 hover:bg-gray-50/50">
                    <td className="px-4 py-3 font-medium">{c.title}</td>
                    <td className="px-4 py-3">{formatMoney(c.goalAmount)}</td>
                    <td className="px-4 py-3 text-green-700 font-medium">{formatMoney(c.amountRaised)}</td>
                    <td className="px-4 py-3"><Badge status={c.status} /></td>
                    <td className="px-4 py-3 text-gray-500">{formatDate(c.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <Link to={`/dashboard/campaigns/${c.id}`}>
                          <Button variant="ghost" size="sm"><Pencil size={16} /></Button>
                        </Link>
                        {c.status === 'ACTIVE' && (
                          <>
                            <a href={buildCampaignUrl(c.slug)} target="_blank" rel="noopener noreferrer">
                              <Button variant="ghost" size="sm"><ExternalLink size={16} /></Button>
                            </a>
                            <Button variant="ghost" size="sm" onClick={() => copyLink(c.slug)}>
                              <Copy size={16} />
                            </Button>
                          </>
                        )}
                        {c.status !== 'ARCHIVED' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => archiveMutation.mutate(c.id)}
                          >
                            <Archive size={16} />
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
