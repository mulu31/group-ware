import { LayoutGrid, List, Table } from 'lucide-react';
import { Tooltip } from './Tooltip.tsx';

export type ViewMode = 'list' | 'grid' | 'table';

interface ViewModeToggleProps {
  value: ViewMode;
  onChange: (mode: ViewMode) => void;
}

const OPTIONS: Array<{ mode: ViewMode; label: string; icon: typeof List }> = [
  { mode: 'grid', label: 'Grid view', icon: LayoutGrid },
  { mode: 'list', label: 'List view', icon: List },
  { mode: 'table', label: 'Table view', icon: Table },
];

export function ViewModeToggle({ value, onChange }: ViewModeToggleProps) {
  return (
    <div
      className="inline-flex rounded-[3px] border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-800 dark:bg-slate-900"
      role="group"
      aria-label="View layout"
    >
      {OPTIONS.map(({ mode, label, icon: Icon }) => {
        const active = value === mode;
        return (
          <Tooltip key={mode} content={label} position="top">
            <button
              type="button"
              aria-label={label}
              aria-pressed={active}
              onClick={() => onChange(mode)}
              className={`rounded-[2px] p-1.5 transition-colors ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
            </button>
          </Tooltip>
        );
      })}
    </div>
  );
}
