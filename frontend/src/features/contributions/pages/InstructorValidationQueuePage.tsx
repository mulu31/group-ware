import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle2,
  Eye,
  Filter,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import { contributionService, type ContributionItem } from '../services/contributionService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { useDebouncedSearch } from '../../../hooks/useDebouncedValue.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  ChangeDiffViewer,
  ConfirmDialog,
  Modal,
  PaginationBar,
  Select,
  SkeletonGrid,
  SkeletonTable,
  Tooltip,
  ViewModeToggle,
  type ViewMode,
} from '../../../components/ui/index.ts';

type QueueSortKey = 'createdAt' | 'student' | 'category' | 'units' | 'status';
const PAGE_SIZE = 10;

export function InstructorValidationQueuePage() {
  const toast = useToast();
  const [items, setItems] = useState<ContributionItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('PENDING');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rejectTargetId, setRejectTargetId] = useState<string | null>(null);
  const [detailTarget, setDetailTarget] = useState<ContributionItem | null>(null);
  const [acting, setActing] = useState(false);

  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedSearch(searchInput, 3, 300);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sortOpen, setSortOpen] = useState(false);
  const [sortBy, setSortBy] = useState<QueueSortKey>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const loadQueue = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await contributionService.listReviewQueue(statusFilter || undefined);
      setItems(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load review queue.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const uniqueCategories = useMemo(
    () => Array.from(new Set(items.map((i) => i.category.name))).sort(),
    [items]
  );

  const processedItems = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    const filtered = items.filter((item) => {
      if (categoryFilter && item.category.name !== categoryFilter) return false;
      if (q) {
        const hit =
          (item.user?.fullName ?? '').toLowerCase().includes(q) ||
          (item.user?.email ?? '').toLowerCase().includes(q) ||
          item.category.name.toLowerCase().includes(q) ||
          (item.assignment?.title ?? '').toLowerCase().includes(q) ||
          (item.assignment?.project?.group?.name ?? '').toLowerCase().includes(q) ||
          item.activityEvent.eventType.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'student') {
        cmp = (a.user?.fullName ?? '').localeCompare(b.user?.fullName ?? '');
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
  }, [items, categoryFilter, debouncedSearch, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(processedItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedItems = processedItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  async function handleDecision(id: string, decision: 'APPROVED' | 'REJECTED') {
    const reason = (reasons[id] ?? '').trim();
    if (reason.length < 3) {
      setError('Please enter a brief justification reason (at least 3 characters).');
      setRejectTargetId(null);
      return;
    }

    setError(null);
    setActing(true);
    try {
      await contributionService.validateContribution(id, { decision, reason });
      toast.success(
        `Contribution ${decision}`,
        'Immutable validation record persisted to audit trail.'
      );
      setRejectTargetId(null);
      setDetailTarget(null);
      await loadQueue();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to record validation.';
      setError(msg);
      toast.error('Validation Failed', msg);
    } finally {
      setActing(false);
    }
  }

  function canReview(item: ContributionItem): boolean {
    return item.status === 'PENDING' || item.status === 'NEEDS_REVIEW';
  }

  function getStatusVariant(status: ContributionItem['status']) {
    if (status === 'ELIGIBLE') return 'success';
    if (status === 'REJECTED') return 'danger';
    return 'warning';
  }

  function toggleTableSort(key: QueueSortKey) {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
    setPage(1);
  }

  function renderSortIcon(key: QueueSortKey) {
    if (sortBy !== key) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    return sortOrder === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    );
  }

  const activeFiltersCount = (statusFilter !== 'PENDING' ? 1 : 0) + (categoryFilter ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Contribution Validation Queue
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Inspect contribution evidence before approving or rejecting records for assessment.
          </p>
        </div>
        <ViewModeToggle value={viewMode} onChange={setViewMode} />
      </div>

      {/* Toolbar */}
      <Card className="overflow-visible">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search contributions"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search student, category, assignment (min 3 chars)..."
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
                  setStatusFilter('PENDING');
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
                    id="queue-status-filter"
                    label="Status"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="PENDING">Pending Review</option>
                    <option value="NEEDS_REVIEW">Needs Review</option>
                    <option value="ELIGIBLE">Eligible (Approved)</option>
                    <option value="REJECTED">Rejected</option>
                    <option value="">All Records</option>
                  </Select>
                  <Select
                    id="queue-category-filter"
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
                    id="queue-sort-by"
                    label="Sort By"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as QueueSortKey);
                      setPage(1);
                    }}
                  >
                    <option value="createdAt">Submitted Date</option>
                    <option value="student">Student</option>
                    <option value="category">Category</option>
                    <option value="units">Units</option>
                    <option value="status">Status</option>
                  </Select>
                  <Select
                    id="queue-sort-order"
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
          className="flex items-center gap-2 rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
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
          No contribution records match this filter.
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
                      onClick={() => toggleTableSort('student')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Student</span>
                      {renderSortIcon('student')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('category')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Category / Event</span>
                      {renderSortIcon('category')}
                    </button>
                  </th>
                  <th className="px-4 py-3">Assignment</th>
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
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {paginatedItems.map((item) => (
                  <tr
                    key={item.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {item.user?.fullName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.user?.email}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {item.category.name}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.activityEvent.eventType}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      <p>{item.assignment?.title}</p>
                      <p className="text-xs">{item.assignment?.project?.group?.name}</p>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {item.units}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getStatusVariant(item.status)}>{item.status}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Tooltip content="Inspect full evidence" position="top">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setDetailTarget(item)}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            View
                          </Button>
                        </Tooltip>
                        {canReview(item) && (
                          <>
                            <Button
                              type="button"
                              size="sm"
                              disabled={acting}
                              onClick={() => void handleDecision(item.id, 'APPROVED')}
                              className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                              Approve
                            </Button>
                            <Button
                              type="button"
                              variant="danger"
                              size="sm"
                              disabled={acting}
                              onClick={() => setRejectTargetId(item.id)}
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Reject
                            </Button>
                          </>
                        )}
                      </div>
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
            {paginatedItems.map((item) => (
              <Card key={item.id} interactive>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                        {item.user?.fullName} · {item.category.name}
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {item.assignment?.project?.group?.name} · {item.assignment?.title} ·{' '}
                        {item.activityEvent.eventType} · {item.units} units
                      </p>
                    </div>
                    <Badge variant={getStatusVariant(item.status)}>{item.status}</Badge>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                    {canReview(item) && (
                      <input
                        type="text"
                        aria-label={`Justification for ${item.id}`}
                        value={reasons[item.id] ?? ''}
                        onChange={(e) =>
                          setReasons((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder="Enter validation justification..."
                        className="min-w-44 flex-1 rounded-[3px] border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDetailTarget(item)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>
                    {canReview(item) && (
                      <>
                        <Button
                          type="button"
                          size="sm"
                          disabled={acting}
                          onClick={() => void handleDecision(item.id, 'APPROVED')}
                          className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Approve
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          disabled={acting}
                          onClick={() => setRejectTargetId(item.id)}
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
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

      {/* Evidence Detail Modal */}
      <Modal
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title="Contribution Evidence Detail"
        description="Inspect full submission metadata and validation history before recording a decision."
        maxWidth="lg"
      >
        {detailTarget && (
          <div className="space-y-4">
            <dl className="grid gap-3 rounded-[3px] border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/60">
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Student</dt>
                <dd className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">
                  {detailTarget.user?.fullName} ({detailTarget.user?.email})
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">Status</dt>
                <dd className="mt-0.5">
                  <Badge variant={getStatusVariant(detailTarget.status)}>
                    {detailTarget.status}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Project / Group
                </dt>
                <dd className="mt-0.5 text-slate-800 dark:text-slate-200">
                  {detailTarget.assignment?.project?.title ?? '—'} ·{' '}
                  {detailTarget.assignment?.project?.group?.name ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Assignment
                </dt>
                <dd className="mt-0.5 text-slate-800 dark:text-slate-200">
                  {detailTarget.assignment?.title ?? '—'}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Category &amp; Units
                </dt>
                <dd className="mt-0.5 text-slate-800 dark:text-slate-200">
                  {detailTarget.category.name} ({detailTarget.category.code}) ·{' '}
                  <strong>{detailTarget.units}</strong> units
                </dd>
              </div>
              <div>
                <dt className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Activity Event
                </dt>
                <dd className="mt-0.5 text-slate-800 dark:text-slate-200">
                  {detailTarget.activityEvent.eventType} ·{' '}
                  {new Date(detailTarget.activityEvent.createdAt).toLocaleString()}
                </dd>
              </div>
            </dl>

            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Change Log (From → To)
              </h3>
              {detailTarget.proposal ? (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-900">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      Proposal: {detailTarget.proposal.title} (base v{detailTarget.proposal.baseProjectVersion})
                    </span>
                    <Badge variant="neutral">{detailTarget.proposal.status}</Badge>
                  </div>
                  <ChangeDiffViewer changes={detailTarget.proposal.changes} />
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Event recorded without an associated element diff (
                  {detailTarget.activityEvent.eventType}).
                </p>
              )}
            </div>

            <div>
              <h3 className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                Validation History ({detailTarget.validations.length})
              </h3>
              {detailTarget.validations.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  No validation decisions recorded yet.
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

            {canReview(detailTarget) && (
              <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <input
                  type="text"
                  aria-label="Detail validation justification"
                  value={reasons[detailTarget.id] ?? ''}
                  onChange={(e) =>
                    setReasons((prev) => ({ ...prev, [detailTarget.id]: e.target.value }))
                  }
                  placeholder="Enter validation justification (min 3 chars)..."
                  className="w-full rounded-[3px] border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    size="sm"
                    disabled={acting}
                    onClick={() => void handleDecision(detailTarget.id, 'APPROVED')}
                    className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Approve
                  </Button>
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    disabled={acting}
                    onClick={() => setRejectTargetId(detailTarget.id)}
                  >
                    <XCircle className="h-3.5 w-3.5" />
                    Reject
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(rejectTargetId)}
        onClose={() => setRejectTargetId(null)}
        onConfirm={() =>
          rejectTargetId ? handleDecision(rejectTargetId, 'REJECTED') : undefined
        }
        title="Reject Contribution"
        description="Rejecting excludes this activity from automated grade calculations. Confirm your written justification."
        confirmLabel="Reject Contribution"
        loading={acting}
      />
    </div>
  );
}
