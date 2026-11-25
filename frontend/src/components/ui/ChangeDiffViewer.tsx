import { ArrowRight } from 'lucide-react';
import { Badge } from './Badge.tsx';

export interface ChangeDiffItem {
  id: string;
  operation: 'CREATE' | 'UPDATE' | 'DELETE';
  title: string | null;
  elementType: string | null;
  beforeContent: Record<string, unknown> | null;
  proposedContent: Record<string, unknown> | null;
}

function formatContent(content: Record<string, unknown> | null): string {
  if (!content) return '— (none)';
  const entries = Object.entries(content);
  if (entries.length === 0) return '— (empty)';
  return entries
    .map(([k, v]) => `${k}: ${typeof v === 'string' ? v : JSON.stringify(v)}`)
    .join('\n');
}

export function ChangeDiffViewer({ changes }: { changes: ChangeDiffItem[] }) {
  if (changes.length === 0) {
    return (
      <p className="text-xs text-slate-500 dark:text-slate-400">
        No element-level change diff attached to this event.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {changes.map((ch) => (
        <div
          key={ch.id}
          className="overflow-hidden rounded-[3px] border border-slate-200 dark:border-slate-800"
        >
          <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/70">
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
              {ch.title ?? ch.elementType ?? ch.id}
              {ch.elementType ? ` (${ch.elementType})` : ''}
            </span>
            <Badge
              variant={
                ch.operation === 'CREATE'
                  ? 'success'
                  : ch.operation === 'DELETE'
                    ? 'danger'
                    : 'primary'
              }
            >
              {ch.operation}
            </Badge>
          </div>
          <div className="grid gap-0 divide-y divide-slate-200 md:grid-cols-2 md:divide-x md:divide-y-0 dark:divide-slate-800">
            <div className="bg-red-50/40 p-3 dark:bg-red-950/20">
              <p className="mb-1 text-[10px] font-semibold tracking-wider text-red-700 uppercase dark:text-red-400">
                From (Previous)
              </p>
              <pre className="font-mono text-xs whitespace-pre-wrap break-words text-slate-700 dark:text-slate-300">
                {formatContent(ch.beforeContent)}
              </pre>
            </div>
            <div className="bg-emerald-50/40 p-3 dark:bg-emerald-950/20">
              <p className="mb-1 flex items-center gap-1 text-[10px] font-semibold tracking-wider text-emerald-700 uppercase dark:text-emerald-400">
                <ArrowRight className="h-3 w-3" />
                To (Proposed / New)
              </p>
              <pre className="font-mono text-xs whitespace-pre-wrap break-words text-slate-700 dark:text-slate-300">
                {formatContent(ch.proposedContent)}
              </pre>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
