import { cn } from '../../utils/cn';

export function Input({ label, error, className, id, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s/g, '-');
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          'w-full h-10 px-3 rounded-lg border border-gray-200 bg-white text-sm',
          'focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand',
          'placeholder:text-gray-400',
          error && 'border-red-400 focus:ring-red-200',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
