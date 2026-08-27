import { cn } from '../../utils/cn';

export function Textarea({ label, error, className, id, ...props }) {
  const inputId = id || label?.toLowerCase().replace(/\s/g, '-');
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className={cn(
          'w-full px-3 py-2 rounded-lg border border-gray-200 bg-white text-sm min-h-[100px] resize-y',
          'focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand',
          'placeholder:text-gray-400',
          error && 'border-red-400',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-600">{error}</p>}
    </div>
  );
}
