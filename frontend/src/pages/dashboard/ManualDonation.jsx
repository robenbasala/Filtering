import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { donationApi } from '../../api/donationApi';
import { campaignApi } from '../../api/campaignApi';
import { getErrorMessage } from '../../api/client';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Textarea } from '../../components/ui/Textarea';
import { Select } from '../../components/ui/Select';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';

export default function ManualDonation() {
  const [form, setForm] = useState({
    campaignId: '',
    donorName: '',
    donorEmail: '',
    amount: '',
    message: '',
    createdAt: new Date().toISOString().slice(0, 10),
  });
  const queryClient = useQueryClient();

  const { data: campaigns } = useQuery({
    queryKey: ['campaigns'],
    queryFn: () => campaignApi.list().then((r) => r.data.campaigns),
  });

  const mutation = useMutation({
    mutationFn: (data) => donationApi.createManual({
      ...data,
      createdAt: new Date(data.createdAt).toISOString(),
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['donations'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      queryClient.invalidateQueries({ queryKey: ['campaigns'] });
      toast.success('Manual donation recorded');
      setForm({ campaignId: form.campaignId, donorName: '', donorEmail: '', amount: '', message: '', createdAt: new Date().toISOString().slice(0, 10) });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(form);
  };

  return (
    <div className="space-y-6 max-w-xl">
      <div>
        <h1 className="text-2xl font-bold">Manual Donations</h1>
        <p className="text-gray-500 text-sm mt-1">Record offline or manual donations</p>
      </div>

      <Card>
        <CardHeader><CardTitle>Add Manual Donation</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Select
              label="Campaign"
              value={form.campaignId}
              onChange={update('campaignId')}
              required
              options={[
                { value: '', label: 'Select campaign' },
                ...(campaigns || []).map((c) => ({ value: c.id, label: c.title })),
              ]}
            />
            <Input label="Donor Name" value={form.donorName} onChange={update('donorName')} required />
            <Input label="Email" type="email" value={form.donorEmail} onChange={update('donorEmail')} />
            <Input label="Amount ($)" type="number" min="1" step="0.01" value={form.amount} onChange={update('amount')} required />
            <Textarea label="Note" value={form.message} onChange={update('message')} />
            <Input label="Date" type="date" value={form.createdAt} onChange={update('createdAt')} />
            <Button type="submit" loading={mutation.isPending} className="w-full">
              Record Donation
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
