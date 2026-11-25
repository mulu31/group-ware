import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { Button } from './Button.tsx';
import { Tooltip } from './Tooltip.tsx';

interface PaginationBarProps {
  page: number;
  totalPages: number;
  totalItems: number;
  itemLabel?: string;
  onPageChange: (nextPage: number) => void;
}

export function PaginationBar({
  page,
  totalPages,
  totalItems,
  itemLabel = 'items',
  onPageChange,
}: PaginationBarProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, page), safeTotalPages);

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
      <span>
        Page {safePage} of {safeTotalPages} • {totalItems} {itemLabel}
      </span>
      <div className="flex items-center gap-1.5">
        <Tooltip content="First page" position="top">
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label="First page"
            disabled={safePage <= 1}
            onClick={() => onPageChange(1)}
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
        </Tooltip>
        <Tooltip content="Previous page" position="top">
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label="Previous page"
            disabled={safePage <= 1}
            onClick={() => onPageChange(Math.max(1, safePage - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        </Tooltip>
        <Tooltip content="Next page" position="top">
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label="Next page"
            disabled={safePage >= safeTotalPages}
            onClick={() => onPageChange(Math.min(safeTotalPages, safePage + 1))}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </Tooltip>
        <Tooltip content="Last page" position="top">
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label="Last page"
            disabled={safePage >= safeTotalPages}
            onClick={() => onPageChange(safeTotalPages)}
          >
            <ChevronsRight className="h-4 w-4" />
          </Button>
        </Tooltip>
      </div>
    </div>
  );
}
