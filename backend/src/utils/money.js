import { Decimal } from '@prisma/client/runtime/library';

export function toDecimal(value) {
  if (value instanceof Decimal) return value;
  return new Decimal(value?.toString() || '0');
}

export function formatMoney(value, currency = 'USD') {
  const num = parseFloat(value?.toString() || '0');
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
  }).format(num);
}

export function calculateProcessingFee(amount) {
  const amt = parseFloat(amount);
  // Approximate Stripe fee: 2.9% + $0.30
  return Math.round((amt * 0.029 + 0.3) * 100) / 100;
}

export function serializeDecimal(value) {
  if (value === null || value === undefined) return null;
  return value.toString();
}

export function serializeCampaign(campaign) {
  if (!campaign) return campaign;
  const serialized = { ...campaign };
  const decimalFields = [
    'goalAmount', 'bonusGoalAmount', 'amountRaised', 'defaultDonationAmount', 'minimumDonationAmount',
  ];
  for (const field of decimalFields) {
    if (serialized[field] !== undefined && serialized[field] !== null) {
      serialized[field] = serializeDecimal(serialized[field]);
    }
  }
  if (serialized.presets) {
    serialized.presets = serialized.presets.map((p) => ({
      ...p,
      amount: serializeDecimal(p.amount),
    }));
  }
  if (serialized.teamMembers) {
    serialized.teamMembers = serialized.teamMembers.map((t) => ({
      ...t,
      goalAmount: serializeDecimal(t.goalAmount),
      amountRaised: serializeDecimal(t.amountRaised),
    }));
  }
  return serialized;
}

export function serializeDonation(donation) {
  if (!donation) return donation;
  return {
    ...donation,
    amount: serializeDecimal(donation.amount),
    processingFeeAmount: serializeDecimal(donation.processingFeeAmount),
    totalAmount: serializeDecimal(donation.totalAmount),
  };
}
