import type { ReactNode } from 'react';

interface TooltipProps {
  content: string;
  children: ReactNode;
  position?: 'top' | 'bottom';
}

export function Tooltip({ content, children, position = 'top' }: TooltipProps) {
  const posClasses =
    position === 'top' ? 'bottom-full left-1/2 -translate-x-1/2 mb-1.5' : 'top-full left-1/2 -translate-x-1/2 mt-1.5';

  return (
    <span className="group relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={`pointer-events-none absolute ${posClasses} z-40 hidden w-max max-w-xs rounded-[2px] border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] font-medium text-white shadow-md group-hover:block group-focus-within:block dark:border-slate-700 dark:bg-slate-800`}
      >
        {content}
      </span>
    </span>
  );
}
