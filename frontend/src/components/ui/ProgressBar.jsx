import { cn } from '../../utils/cn';
import { formatMoney } from '../../utils/formatMoney';

export function ProgressBar({
  raised,
  goal,
  bonusGoal,
  primaryColor = '#facc15',
  secondaryColor = '#22c55e',
  showAmounts = true,
  className,
}) {
  const raisedNum = parseFloat(raised || 0);
  const goalNum = parseFloat(goal || 1);
  const bonusNum = bonusGoal ? parseFloat(bonusGoal) : null;
  const target = bonusNum && raisedNum >= goalNum ? bonusNum : goalNum;
  const percent = Math.min((raisedNum / target) * 100, 100);

  return (
    <div className={cn('space-y-2', className)}>
      {showAmounts && (
        <div className="flex justify-between text-sm">
          <span className="font-semibold" style={{ color: secondaryColor }}>
            {formatMoney(raisedNum)} raised
          </span>
          <span className="text-gray-500">
            Goal: {formatMoney(target)}
          </span>
        </div>
      )}
      <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${percent}%`, backgroundColor: primaryColor }}
        />
      </div>
      <p className="text-xs text-gray-500 text-right">{percent.toFixed(0)}% of goal</p>
    </div>
  );
}
