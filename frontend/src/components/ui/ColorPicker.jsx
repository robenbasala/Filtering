import { Input } from './Input';

export function ColorPicker({ label, value, onChange }) {
  return (
    <div className="space-y-1.5">
      {label && <label className="block text-sm font-medium text-gray-700">{label}</label>}
      <div className="flex items-center gap-3">
        <input
          type="color"
          value={value || '#facc15'}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-14 rounded-lg border border-gray-200 cursor-pointer p-1"
        />
        <Input
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#facc15"
          className="flex-1"
        />
      </div>
    </div>
  );
}
