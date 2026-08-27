import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Download } from 'lucide-react';
import { toast } from 'sonner';
import { donationApi } from '../../api/donationApi';
import { campaignApi } from '../../api/campaignApi';
import { getErrorMessage } from '../../api/client';
import { formatMoney, formatDateTime } from '../../utils/formatMoney';
import { Button } from '../../components/ui/Button';
import { Select } from '../../components/ui/Select';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import { Modal } from '../../components/ui/Modal';

export default function DonationList() {
  const [campaignId, setCampaignId] = useState('');
  const [paymentStatus, setPaymentStatus] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selected, setSelected] = useState(null);

  const { data: campaigns } = useQuery({
    queryKey: ['campaigns'],
    queryFn: () => campaignApi.list().then((r) => r.data.campaigns),
  });

  const { data, isLoading } = useQuery({
    queryKey: ['donations', campaignId, paymentStatus, startDate, endDate],
    queryFn: () => donationApi.list({
      campaignId: campaignId || undefined,
      paymentStatus: paymentStatus || undefined,
      startDate: startDate || undefined,
      endDate: endDate || undefined,
    }).then((r) => r.data),
  });

  const handleExport = async () => {
    try {
      const { data: blob } = await donationApi.exportCsv({
        campaignId: campaignId || undefined,
        paymentStatus: paymentStatus || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'donations.csv';
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Export downloaded');
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const donations = data?.donations || [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Donations</h1>
          <p className="text-gray-500 text-sm mt-1">{data?.total || 0} total donations</p>
        </div>
        <Button variant="secondary" onClick={handleExport}>
          <Download size={18} /> Export CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <Select
          label="Campaign"
          value={campaignId}
          onChange={(e) => setCampaignId(e.target.value)}
          options={[
            { value: '', label: 'All campaigns' },
            ...(campaigns || []).map((c) => ({ value: c.id, label: c.title })),
          ]}
        />
        <Select
          label="Status"
          value={paymentStatus}
          onChange={(e) => setPaymentStatus(e.target.value)}
          options={[
            { value: '', label: 'All statuses' },
            { value: 'PAID', label: 'Paid' },
            { value: 'PENDING', label: 'Pending' },
            { value: 'FAILED', label: 'Failed' },
            { value: 'REFUNDED', label: 'Refunded' },
          ]}
        />
        <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
        <Input label="End Date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left px-4 py-3 font-medium text-gray-600">Donor</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Email</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Amount</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Campaign</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Date</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">Loading...</td></tr>
              ) : donations.length === 0 ? (
                <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-500">No donations found</td></tr>
              ) : (
                donations.map((d) => (
                  <tr
                    key={d.id}
                    className="border-b border-gray-50 hover:bg-gray-50/50 cursor-pointer"
                    onClick={() => setSelected(d)}
                  >
                    <td className="px-4 py-3 font-medium">{d.isAnonymous ? 'Anonymous' : d.donorName}</td>
                    <td className="px-4 py-3 text-gray-500">{d.donorEmail || '—'}</td>
                    <td className="px-4 py-3 font-semibold text-green-700">{formatMoney(d.totalAmount || d.amount)}</td>
                    <td className="px-4 py-3"><Badge status={d.paymentStatus} /></td>
                    <td className="px-4 py-3">{d.campaign?.title}</td>
                    <td className="px-4 py-3 text-gray-500">{formatDateTime(d.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={!!selected} onClose={() => setSelected(null)} title="Donation Details" size="md">
        {selected && (
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Donor</span><span>{selected.isAnonymous ? 'Anonymous' : selected.donorName}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Email</span><span>{selected.donorEmail || '—'}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Amount</span><span className="font-semibold">{formatMoney(selected.amount)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Processing Fee</span><span>{formatMoney(selected.processingFeeAmount)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Total</span><span className="font-semibold">{formatMoney(selected.totalAmount)}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Status</span><Badge status={selected.paymentStatus} /></div>
            <div className="flex justify-between"><span className="text-gray-500">Source</span><span>{selected.source}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Campaign</span><span>{selected.campaign?.title}</span></div>
            {selected.message && (
              <div><span className="text-gray-500">Message</span><p className="mt-1 p-3 bg-gray-50 rounded-lg">{selected.message}</p></div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
