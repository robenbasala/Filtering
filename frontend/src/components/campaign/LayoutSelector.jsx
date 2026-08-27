import { cn } from '../../utils/cn';

const layouts = [
  { id: 'HERO', label: 'Hero', description: 'Large image header' },
  { id: 'CENTERED', label: 'Centered', description: 'Clean centered layout' },
  { id: 'GRID', label: 'Grid', description: 'Table/grid style' },
  { id: 'MINIMAL', label: 'Minimal', description: 'Simple & focused' },
];

export function LayoutSelector({ value, onChange }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {layouts.map((layout) => (
        <button
          key={layout.id}
          type="button"
          onClick={() => onChange(layout.id)}
          className={cn(
            'p-4 rounded-xl border-2 text-left transition-all hover:shadow-sm',
            value === layout.id
              ? 'border-gray-900 bg-gray-50'
              : 'border-gray-200 hover:border-gray-300'
          )}
        >
          <div className="h-16 mb-3 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs">
            {layout.id === 'HERO' && '▬▬▬\n□□□□'}
            {layout.id === 'CENTERED' && '□□□□'}
            {layout.id === 'GRID' && '▦▦▦'}
            {layout.id === 'MINIMAL' && '—'}
          </div>
          <p className="font-medium text-sm">{layout.label}</p>
          <p className="text-xs text-gray-500 mt-0.5">{layout.description}</p>
        </button>
      ))}
    </div>
  );
}
