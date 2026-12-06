import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Award,
  Eye,
  Filter,
  RotateCcw,
  Search,
} from 'lucide-react';
import { assessmentService, type AssessmentItem } from '../services/assessmentService.ts';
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

type StudentAssessSortKey = 'calculatedAt' | 'assignment' | 'group' | 'marks' | 'percentage';
const PAGE_SIZE = 10;

export function StudentAssessmentsPage() {
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedSearch(searchInput, 3, 300);
  const [filterOpen, setFilterOpen] = useState(false);
  const [groupFilter, setGroupFilter] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
  const [sortBy, setSortBy] = useState<StudentAssessSortKey>('calculatedAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [detailTarget, setDetailTarget] = useState<AssessmentItem | null>(null);

  useEffect(() => {
    let active = true;
    assessmentService
      .listAssessments()
      .then((data) => {
        if (active) setAssessments(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiError ? err.message : 'Failed to load results.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const uniqueGroups = useMemo(
    () => Array.from(new Set(assessments.map((a) => a.group.name))).sort(),
    [assessments]
  );

  const processedAssessments = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    const filtered = assessments.filter((a) => {
      if (groupFilter && a.group.name !== groupFilter) return false;
      if (q) {
        const hit =
          a.assignment.title.toLowerCase().includes(q) ||
          a.group.name.toLowerCase().includes(q) ||
          a.policy.name.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'assignment') cmp = a.assignment.title.localeCompare(b.assignment.title);
      else if (sortBy === 'group') cmp = a.group.name.localeCompare(b.group.name);
      else if (sortBy === 'marks') {
        cmp = Number(a.results[0]?.awardedMarks ?? 0) - Number(b.results[0]?.awardedMarks ?? 0);
      } else if (sortBy === 'percentage') {
        cmp =
          Number(a.results[0]?.contributionPercentage ?? 0) -
          Number(b.results[0]?.contributionPercentage ?? 0);
      } else {
        cmp = new Date(a.calculatedAt).getTime() - new Date(b.calculatedAt).getTime();
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [assessments, groupFilter, debouncedSearch, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(processedAssessments.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedAssessments = processedAssessments.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  function toggleTableSort(key: StudentAssessSortKey) {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder(key === 'calculatedAt' ? 'desc' : 'asc');
    }
    setPage(1);
  }

  function renderSortIcon(key: StudentAssessSortKey) {
    if (sortBy !== key) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    return sortOrder === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            My Assessment Results
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Published individual marks derived from validated contributions and instructor policies.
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
              aria-label="Search assessment results"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search assignment, group, policy (min 3 chars)..."
              className="w-full rounded-[3px] border border-slate-300 bg-white py-1.5 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {groupFilter && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setGroupFilter('');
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
                variant={filterOpen || groupFilter ? 'primary' : 'outline'}
                size="sm"
                onClick={() => {
                  setFilterOpen((o) => !o);
                  setSortOpen(false);
                }}
              >
                <Filter className="h-3.5 w-3.5" />
                Filter{groupFilter ? ' (1)' : ''}
              </Button>
              {filterOpen && (
                <div className="absolute right-0 z-30 mt-2 w-56 space-y-3 rounded-[3px] border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  <Select
                    id="student-assess-group-filter"
                    label="Group"
                    value={groupFilter}
                    onChange={(e) => {
                      setGroupFilter(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All Groups</option>
                    {uniqueGroups.map((g) => (
                      <option key={g} value={g}>
                        {g}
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
                    id="student-assess-sort-by"
                    label="Sort By"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as StudentAssessSortKey);
                      setPage(1);
                    }}
                  >
                    <option value="calculatedAt">Published Date</option>
                    <option value="assignment">Assignment</option>
                    <option value="group">Group</option>
                    <option value="marks">Awarded Marks</option>
                    <option value="percentage">Contribution %</option>
                  </Select>
                  <Select
                    id="student-assess-sort-order"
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
            <SkeletonTable rows={5} cols={6} />
          </Card>
        ) : (
          <SkeletonGrid count={4} layout={viewMode} />
        )
      ) : paginatedAssessments.length === 0 ? (
        <Card className="p-6 text-sm text-slate-500 dark:text-slate-400">
          No published assessment results available yet.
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
                      onClick={() => toggleTableSort('group')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Group</span>
                      {renderSortIcon('group')}
                    </button>
                  </th>
                  <th className="px-4 py-3">Score</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('percentage')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Contribution</span>
                      {renderSortIcon('percentage')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('marks')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Awarded Mark</span>
                      {renderSortIcon('marks')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {paginatedAssessments.map((a) => {
                  const myResult = a.results[0];
                  return (
                    <tr
                      key={a.id}
                      className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                    >
                      <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                        {a.assignment.title}
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                        {a.group.name}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                        {myResult?.contributionScore ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                        {myResult ? `${Number(myResult.contributionPercentage).toFixed(2)}%` : '—'}
                      </td>
                      <td className="px-4 py-3 font-bold text-indigo-700 dark:text-indigo-400">
                        {myResult ? `${myResult.awardedMarks} / ${a.maximumMarks}` : '—'}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setDetailTarget(a)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={safePage}
            totalPages={totalPages}
            totalItems={processedAssessments.length}
            itemLabel="assessments"
            onPageChange={setPage}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          <div className={viewMode === 'grid' ? 'grid gap-4 md:grid-cols-2' : 'space-y-4'}>
            {paginatedAssessments.map((a) => {
              const myResult = a.results[0];
              return (
                <Card key={a.id} interactive>
                  <CardContent className="space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                          {a.assignment.title}
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {a.group.name} · Policy: {a.policy.name} (v{a.policy.version})
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setDetailTarget(a)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                        <Award className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                      </div>
                    </div>

                    {myResult && (
                      <dl className="grid grid-cols-3 gap-3 rounded-[3px] bg-slate-50 p-4 dark:bg-slate-950">
                        <div>
                          <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Score
                          </dt>
                          <dd className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                            {myResult.contributionScore}
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Contribution
                          </dt>
                          <dd className="mt-1 text-base font-semibold text-slate-900 dark:text-slate-100">
                            {Number(myResult.contributionPercentage).toFixed(2)}%
                          </dd>
                        </div>
                        <div>
                          <dt className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                            Mark / {a.maximumMarks}
                          </dt>
                          <dd className="mt-1 text-base font-bold text-indigo-700 dark:text-indigo-400">
                            {myResult.awardedMarks}
                          </dd>
                        </div>
                      </dl>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
          <Card>
            <PaginationBar
              page={safePage}
              totalPages={totalPages}
              totalItems={processedAssessments.length}
              itemLabel="assessments"
              onPageChange={setPage}
            />
          </Card>
        </div>
      )}

      {/* Assessment Detail Modal */}
      <Modal
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={detailTarget ? detailTarget.assignment.title : 'Assessment Details'}
        description={
          detailTarget
            ? `${detailTarget.group.name} · Policy: ${detailTarget.policy.name} (v${detailTarget.policy.version})`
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
                  <Badge variant="success">{detailTarget.status}</Badge>
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Published At</dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                  {detailTarget.publishedAt
                    ? new Date(detailTarget.publishedAt).toLocaleString()
                    : '—'}
                </dd>
              </div>
              {detailTarget.reassessmentReason && (
                <div className="sm:col-span-2">
                  <dt className="text-slate-500 dark:text-slate-400">Reassessment Note</dt>
                  <dd className="mt-1 text-amber-700 dark:text-amber-300">
                    {detailTarget.reassessmentReason}
                  </dd>
                </div>
              )}
            </dl>

            {detailTarget.policy.weights && detailTarget.policy.weights.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Applied Policy Weights
                </h3>
                <div className="flex flex-wrap gap-2">
                  {detailTarget.policy.weights.map((w) => (
                    <span
                      key={w.category.code}
                      className="rounded-[3px] border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                    >
                      {w.category.name}: <strong>{w.weight}×</strong>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {detailTarget.results[0] && (
              <dl className="grid grid-cols-3 gap-3 rounded-[3px] border border-slate-200 p-4 dark:border-slate-800">
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Validated Score</dt>
                  <dd className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {detailTarget.results[0].contributionScore}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">Contribution %</dt>
                  <dd className="mt-1 text-lg font-semibold text-slate-900 dark:text-slate-100">
                    {Number(detailTarget.results[0].contributionPercentage).toFixed(2)}%
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500 dark:text-slate-400">
                    Awarded Mark / {detailTarget.maximumMarks}
                  </dt>
                  <dd className="mt-1 text-lg font-bold text-indigo-700 dark:text-indigo-400">
                    {detailTarget.results[0].awardedMarks}
                  </dd>
                </div>
              </dl>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
