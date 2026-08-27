import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Switch } from '../ui/Switch';
import { formatMoney } from '../../utils/formatMoney';
import { donationApi } from '../../api/donationApi';
import { getErrorMessage } from '../../api/client';
import { cn } from '../../utils/cn';

function calculateFee(amount) {
  const amt = parseFloat(amount) || 0;
  return Math.round((amt * 0.029 + 0.3) * 100) / 100;
}

export function DonationForm({ campaign, onSuccess }) {
  const [amount, setAmount] = useState(
    campaign.defaultDonationAmountEnabled && campaign.defaultDonationAmount
      ? campaign.defaultDonationAmount
      : ''
  );
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorPhone, setDonorPhone] = useState('');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [message, setMessage] = useState('');
  const [coverFee, setCoverFee] = useState(false);
  const [loading, setLoading] = useState(false);

  const presets = campaign.presets || [];
  const minAmount = parseFloat(campaign.minimumDonationAmount || 5);
  const fee = calculateFee(amount);
  const total = coverFee ? parseFloat(amount || 0) + fee : parseFloat(amount || 0);

  const handlePreset = (preset) => {
    setAmount(preset.amount);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const parsed = parseFloat(amount);
    if (!parsed || parsed < minAmount) {
      toast.error(`Minimum donation is ${formatMoney(minAmount)}`);
      return;
    }
    if (!isAnonymous && !donorName.trim()) {
      toast.error('Please enter your name or donate anonymously');
      return;
    }

    setLoading(true);
    try {
      const { data } = await donationApi.createCheckout(campaign.slug, {
        amount: parsed,
        donorName: isAnonymous ? null : donorName,
        donorEmail: donorEmail || null,
        donorPhone: donorPhone || null,
        isAnonymous,
        message: message || null,
        coverProcessingFee: coverFee && campaign.processingFeeDiamondEnabled,
      });

      if (data.url) {
        window.location.href = data.url;
      } else {
        toast.error('Could not create checkout session');
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {!campaign.disablePreset && presets.length > 0 && (
        <div>
          <p className="text-sm font-medium text-gray-700 mb-3">
            {campaign.presetTitle || 'Choose an amount'}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handlePreset(preset)}
                className={cn(
                  'py-3 px-2 rounded-xl border-2 text-center transition-all font-semibold',
                  parseFloat(amount) === parseFloat(preset.amount)
                    ? 'border-current shadow-md'
                    : 'border-gray-200 hover:border-gray-300'
                )}
                style={{
                  color: parseFloat(amount) === parseFloat(preset.amount) ? campaign.secondaryColor : undefined,
                  borderColor: parseFloat(amount) === parseFloat(preset.amount) ? campaign.primaryColor : undefined,
                  backgroundColor: parseFloat(amount) === parseFloat(preset.amount) ? `${campaign.primaryColor}15` : undefined,
                }}
              >
                <div className="text-lg">{formatMoney(preset.amount)}</div>
                <div className="text-xs text-gray-500 font-normal">{preset.title}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      <Input
        label="Donation Amount"
        type="number"
        min={minAmount}
        step="0.01"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        placeholder={`Min ${formatMoney(minAmount)}`}
      />

      <Switch
        label="Donate anonymously"
        checked={isAnonymous}
        onChange={setIsAnonymous}
      />

      {!isAnonymous && (
        <>
          <Input
            label="Your Name"
            value={donorName}
            onChange={(e) => setDonorName(e.target.value)}
            required={!isAnonymous}
          />
          <Input
            label="Email"
            type="email"
            value={donorEmail}
            onChange={(e) => setDonorEmail(e.target.value)}
          />
          <Input
            label="Phone (optional)"
            type="tel"
            value={donorPhone}
            onChange={(e) => setDonorPhone(e.target.value)}
          />
        </>
      )}

      <Textarea
        label="Message (optional)"
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        rows={3}
      />

      {campaign.processingFeeDiamondEnabled && campaign.allowProcessingFeeCover !== false && (
        <Switch
          label={`Cover processing fee (${formatMoney(fee)})`}
          description="Help ensure 100% of your donation goes to the cause"
          checked={coverFee}
          onChange={setCoverFee}
        />
      )}

      <div className="pt-2">
        <Button
          type="submit"
          variant="brand"
          size="lg"
          loading={loading}
          className="w-full text-base"
          style={{ backgroundColor: campaign.primaryColor }}
        >
          Donate {amount ? formatMoney(total) : ''}
        </Button>
        <p className="text-xs text-gray-400 text-center mt-3">
          Secure payment powered by Stripe
        </p>
      </div>
    </form>
  );
}
