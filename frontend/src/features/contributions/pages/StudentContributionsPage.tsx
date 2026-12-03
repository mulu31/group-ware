import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  Filter,
  RotateCcw,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../../../contexts/AuthContext.tsx';
import { contributionService, type ContributionItem } from '../services/contributionService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import { useDebouncedSearch } from '../../../hooks/useDebouncedValue.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  Modal,
  PaginationBar,
  Select,
  SkeletonGrid,
  SkeletonTable,
  ViewModeToggle,
  type ViewMode,
} from '../../../components/ui/index.ts';

const STATUS_BADGE: Record<
  ContributionItem['status'],
  'warning' | 'success' | 'danger' | 'neutral'
> = {
  PENDING: 'warning',
  ELIGIBLE: 'success',
  REJECTED: 'danger',
  NEEDS_REVIEW: 'warning',
};

type ContribSortKey = 'createdAt' | 'assignment' | 'category' | 'units' | 'status';
const PAGE_SIZE = 10;

export function StudentContributionsPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<ContributionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedSearch(searchInput, 3, 300);
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
  const [sortBy, setSortBy] = useState<ContribSortKey>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [detailTarget, setDetailTarget] = useState<ContributionItem | null>(null);

  useEffect(() => {
    if (!user) return;
    let active = true;
    contributionService
      .listByUser(user.id)
      .then((data) => {
        if (active) setItems(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiError ? err.message : 'Failed to load contributions.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const uniqueCategories = useMemo(
    () => Array.from(new Set(items.map((i) => i.category.name))).sort(),
    [items]
  );

  const processedItems = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    const filtered = items.filter((item) => {
      if (statusFilter && item.status !== statusFilter) return false;
      if (categoryFilter && item.category.name !== categoryFilter) return false;
      if (q) {
        const latestReview = item.validations[0];
        const hit =
          (item.assignment?.title ?? '').toLowerCase().includes(q) ||
          item.category.name.toLowerCase().includes(q) ||
          item.activityEvent.eventType.toLowerCase().includes(q) ||
          item.status.toLowerCase().includes(q) ||
          (latestReview?.reason ?? '').toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'assignment') {
        cmp = (a.assignment?.title ?? '').localeCompare(b.assignment?.title ?? '');
      } else if (sortBy === 'category') {
        cmp = a.category.name.localeCompare(b.category.name);
      } else if (sortBy === 'units') {
        cmp = Number(a.units) - Number(b.units);
      } else if (sortBy === 'status') {
        cmp = a.status.localeCompare(b.status);
      } else {
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [items, statusFilter, categoryFilter, debouncedSearch, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(processedItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = processedItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function toggleTableSort(key: ContribSortKey) {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder(key === 'createdAt' ? 'desc' : 'asc');
    }
    setPage(1);
  }

  function renderSortIcon(key: ContribSortKey) {
    if (sortBy !== key) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    return sortOrder === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    );
  }

  const activeFiltersCount = (statusFilter ? 1 : 0) + (categoryFilter ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            My Contributions
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track recorded project activities and their instructor evidence-validation status.
          </p>
        </div>
        <ViewModeToggle value={viewMode} onChange={setViewMode} />
      </div>

      <div className="flex items-center gap-2 rounded-[3px] border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs text-indigo-800 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300">
        <ShieldCheck className="h-4 w-4 shrink-0" />
        <span>
          Only contributions marked <strong>ELIGIBLE</strong> after evidence validation count
          toward your automated assignment assessment.
        </span>
      </div>

      {/* Toolbar */}
      <Card className="overflow-visible">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search my contributions"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search assignment, category, review (min 3 chars)..."
              className="w-full rounded-[3px] border border-slate-300 bg-white py-1.5 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeFiltersCount > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setStatusFilter('');
                  setCategoryFilter('');
                  setPage(1);
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}

            <div className="relative">
              <Button
                type="button"
                variant={filterOpen || activeFiltersCount > 0 ? 'primary' : 'outline'}
                size="sm"
                onClick={() => {
                  setFilterOpen((o) => !o);
                  setSortOpen(false);
                }}
              >
                <Filter className="h-3.5 w-3.5" />
                Filter{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}
              </Button>
              {filterOpen && (
                <div className="absolute right-0 z-30 mt-2 w-64 space-y-3 rounded-[3px] border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  <Select
                    id="student-contrib-status-filter"
                    label="Status"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All Statuses</option>
                    <option value="ELIGIBLE">ELIGIBLE</option>
                    <option value="PENDING">PENDING</option>
                    <option value="NEEDS_REVIEW">NEEDS_REVIEW</option>
                    <option value="REJECTED">REJECTED</option>
                  </Select>
                  <Select
                    id="student-contrib-category-filter"
                    label="Category"
                    value={categoryFilter}
                    onChange={(e) => {
                      setCategoryFilter(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All Categories</option>
                    {uniqueCategories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
            </div>

            <div className="relative">
              <Button
                type="button"
                variant={sortOpen ? 'primary' : 'outline'}
                size="sm"
                onClick={() => {
                  setSortOpen((o) => !o);
                  setFilterOpen(false);
                }}
              >
                <ArrowUpDown className="h-3.5 w-3.5" />
                Sort
              </Button>
              {sortOpen && (
                <div className="absolute right-0 z-30 mt-2 w-56 space-y-3 rounded-[3px] border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  <Select
                    id="student-contrib-sort-by"
                    label="Sort By"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as ContribSortKey);
                      setPage(1);
                    }}
                  >
                    <option value="createdAt">Date</option>
                    <option value="assignment">Assignment</option>
                    <option value="category">Category</option>
                    <option value="units">Units</option>
                    <option value="status">Status</option>
                  </Select>
                  <Select
                    id="student-contrib-sort-order"
                    label="Order"
                    value={sortOrder}
                    onChange={(e) => {
                      setSortOrder(e.target.value as 'asc' | 'desc');
                      setPage(1);
                    }}
                  >
                    <option value="desc">Descending</option>
                    <option value="asc">Ascending</option>
                  </Select>
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {error && (
        <div
          role="alert"
          className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
        >
          {error}
        </div>
      )}

      {loading ? (
        viewMode === 'table' ? (
          <Card className="overflow-hidden">
            <SkeletonTable rows={6} cols={6} />
          </Card>
        ) : (
          <SkeletonGrid count={4} layout={viewMode} />
        )
      ) : paginatedItems.length === 0 ? (
        <Card className="p-6 text-sm text-slate-500 dark:text-slate-400">
          No contribution records match the current criteria.
        </Card>
      ) : viewMode === 'table' ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('assignment')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Assignment</span>
                      {renderSortIcon('assignment')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('category')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Category</span>
                      {renderSortIcon('category')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('units')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Units</span>
                      {renderSortIcon('units')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('status')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Status</span>
                      {renderSortIcon('status')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('createdAt')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Date</span>
                      {renderSortIcon('createdAt')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {paginatedItems.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {item.assignment?.title ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                      <p>{item.category.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.activityEvent.eventType}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{item.units}</td>
                    <td className="px-4 py-3">
                      <Badge variant={STATUS_BADGE[item.status]}>{item.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setDetailTarget(item)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={safePage}
            totalPages={totalPages}
            totalItems={processedItems.length}
            itemLabel="contributions"
            onPageChange={setPage}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          <div className={viewMode === 'grid' ? 'grid gap-4 md:grid-cols-2' : 'space-y-4'}>
            {paginatedItems.map((item) => {
              const latestReview = item.validations[0];
              return (
                <Card key={item.id} interactive>
                  <CardContent className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                          {item.assignment?.title ?? '—'}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {item.category.name} · {item.activityEvent.eventType} · {item.units} units
                        </p>
                      </div>
                      <Badge variant={STATUS_BADGE[item.status]}>{item.status}</Badge>
                    </div>
                    <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <span className="truncate">
                        {latestReview
                          ? `${latestReview.reason} (${latestReview.reviewer.fullName})`
                          : 'Awaiting instructor review'}
                      </span>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setDetailTarget(item)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <Card>
            <PaginationBar
              page={safePage}
              totalPages={totalPages}
              totalItems={processedItems.length}
              itemLabel="contributions"
              onPageChange={setPage}
            />
          </Card>
        </div>
      )}

      {/* Contribution Detail Modal */}
      <Modal
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={detailTarget ? detailTarget.category.name : 'Contribution Detail'}
        description={
          detailTarget
            ? `${detailTarget.assignment?.title ?? '—'} · ${detailTarget.activityEvent.eventType}`
            : undefined
        }
        maxWidth="lg"
      >
        {detailTarget && (
          <div className="space-y-4">
            <dl className="grid gap-3 rounded-[3px] border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/60">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Status</dt>
                <dd className="mt-1">
                  <Badge variant={STATUS_BADGE[detailTarget.status]}>{detailTarget.status}</Badge>
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Units &amp; Default Weight</dt>
                <dd className="mt-1 font-semibold text-slate-900 dark:text-slate-100">
                  {detailTarget.units} units · {detailTarget.category.defaultWeight ?? '1.0'}×
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Recorded At</dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                  {new Date(detailTarget.createdAt).toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Event Timestamp</dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                  {new Date(detailTarget.activityEvent.createdAt).toLocaleString()}
                </dd>
              </div>
            </dl>

            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Validation History ({detailTarget.validations.length})
              </h3>
              {detailTarget.validations.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Awaiting instructor review.
                </p>
              ) : (
                <div className="divide-y divide-slate-200 rounded-[3px] border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
                  {detailTarget.validations.map((v) => (
                    <div key={v.id} className="px-3 py-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {v.reviewer.fullName}
                        </span>
                        <Badge variant={v.decision === 'APPROVED' ? 'success' : 'danger'}>
                          {v.decision}
                        </Badge>
                      </div>
                      <p className="mt-1 text-slate-600 dark:text-slate-300">{v.reason}</p>
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {new Date(v.createdAt).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
