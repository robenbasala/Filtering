import { formatMoney, formatDate } from '../../utils/formatMoney';

export function RecentDonations({ donations, primaryColor }) {
  if (!donations?.length) {
    return (
      <p className="text-sm text-gray-500 text-center py-4">Be the first to donate!</p>
    );
  }

  return (
    <div className="space-y-3">
      {donations.map((d) => (
        <div key={d.id} className="flex items-start justify-between gap-3 py-2 border-b border-gray-100 last:border-0">
          <div>
            <p className="text-sm font-medium text-gray-900">
              {d.isAnonymous ? 'Anonymous' : d.donorName}
            </p>
            {d.message && <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">{d.message}</p>}
            <p className="text-xs text-gray-400 mt-0.5">{formatDate(d.createdAt)}</p>
          </div>
          <span className="text-sm font-semibold shrink-0" style={{ color: primaryColor }}>
            {formatMoney(d.amount)}
          </span>
        </div>
      ))}
    </div>
  );
}
