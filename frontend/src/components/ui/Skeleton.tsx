import { Card, CardContent, CardHeader } from './Card.tsx';

export function Skeleton({ className = '' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-[3px] bg-slate-200/80 dark:bg-slate-800 ${className}`}
    />
  );
}

export function SkeletonChartsGrid({ columns = 3 }: { columns?: 2 | 3 }) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <div className={`grid gap-5 ${columns === 2 ? 'lg:grid-cols-2' : 'lg:grid-cols-3'}`}>
        {Array.from({ length: columns }).map((_, idx) => (
          <Card key={idx}>
            <CardHeader>
              <Skeleton className="h-5 w-44" />
            </CardHeader>
            <CardContent className="flex h-64 flex-col justify-end gap-3">
              <div className="flex h-44 items-end gap-3">
                <Skeleton className="h-24 flex-1" />
                <Skeleton className="h-36 flex-1" />
                <Skeleton className="h-28 flex-1" />
                <Skeleton className="h-40 flex-1" />
              </div>
              <Skeleton className="h-3 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="space-y-3 p-4">
      <div className="grid gap-3 border-b border-slate-200 pb-3 dark:border-slate-800" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: cols }).map((_, idx) => (
          <Skeleton key={idx} className="h-3.5 w-20" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div
          key={rIdx}
          className="grid items-center gap-3 border-b border-slate-100 py-2.5 last:border-b-0 dark:border-slate-800/70"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: cols }).map((_, cIdx) => (
            <Skeleton key={cIdx} className={`h-4 ${cIdx === 0 ? 'w-32' : 'w-20'}`} />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonGrid({
  count = 4,
  layout = 'grid',
}: {
  count?: number;
  layout?: 'grid' | 'list';
}) {
  return (
    <div className={layout === 'grid' ? 'grid gap-4 md:grid-cols-2' : 'space-y-4'}>
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx}>
          <CardContent className="space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2">
                <Skeleton className="h-5 w-44" />
                <Skeleton className="h-3.5 w-32" />
              </div>
              <Skeleton className="h-5 w-16" />
            </div>
            <Skeleton className="h-4 w-full" />
            <div className="flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
              <Skeleton className="h-3.5 w-28" />
              <Skeleton className="h-7 w-24" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function SkeletonPageDetail() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-7 w-72 max-w-full" />
        <Skeleton className="h-4 w-96 max-w-full" />
      </div>
      <SkeletonGrid count={3} layout="list" />
    </div>
  );
}
