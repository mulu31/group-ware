import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Calculator,
  CheckCircle2,
  Eye,
  Filter,
  RotateCcw,
  Search,
  Sliders,
} from 'lucide-react';
import {
  assessmentService,
  type AssessmentItem,
  type AssessmentPolicyItem,
} from '../services/assessmentService.ts';
import {
  assignmentService,
  type AssignmentItem,
} from '../../assignments/services/assignmentService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { useDebouncedSearch } from '../../../hooks/useDebouncedValue.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  ConfirmDialog,
  Input,
  Modal,
  PaginationBar,
  Select,
  SkeletonGrid,
  SkeletonTable,
  Textarea,
  ViewModeToggle,
  type ViewMode,
} from '../../../components/ui/index.ts';

type AssessmentSortKey = 'calculatedAt' | 'assignment' | 'group' | 'status' | 'maximumMarks';
const PAGE_SIZE = 10;

export function InstructorAssessmentsPage() {
  const toast = useToast();
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState('');
  const [policies, setPolicies] = useState<AssessmentPolicyItem[]>([]);
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [acting, setActing] = useState(false);

  // View, search, filter, sort, pagination
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedSearch(searchInput, 3, 300);
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [assignmentFilter, setAssignmentFilter] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
  const [sortBy, setSortBy] = useState<AssessmentSortKey>('calculatedAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [detailTarget, setDetailTarget] = useState<AssessmentItem | null>(null);

  // Policy Modal
  const [policyModalOpen, setPolicyModalOpen] = useState(false);
  const [policyName, setPolicyName] = useState('');
  const [modWeight, setModWeight] = useState('3');
  const [propWeight, setPropWeight] = useState('1');
  const [reviewWeight, setReviewWeight] = useState('1.5');

  // Publish / Reassess
  const [publishTargetId, setPublishTargetId] = useState<string | null>(null);
  const [reassessTargetId, setReassessTargetId] = useState<string | null>(null);
  const [reassessReason, setReassessReason] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [assignList, assessList] = await Promise.all([
        assignmentService.listAssignments(),
        assessmentService.listAssessments(),
      ]);
      setAssignments(assignList);
      setAssessments(assessList);
      if (assignList.length > 0 && !selectedAssignmentId) {
        setSelectedAssignmentId(assignList[0].id);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load assessments.');
    } finally {
      setLoading(false);
    }
  }, [selectedAssignmentId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!selectedAssignmentId) return;
    assessmentService
      .listPolicies(selectedAssignmentId)
      .then(setPolicies)
      .catch(() => setPolicies([]));
  }, [selectedAssignmentId]);

  const hasExistingAssessment = useMemo(
    () => assessments.some((a) => a.assignmentId === selectedAssignmentId),
    [assessments, selectedAssignmentId]
  );

  const processedAssessments = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    const filtered = assessments.filter((a) => {
      if (statusFilter && a.status !== statusFilter) return false;
      if (assignmentFilter && a.assignmentId !== assignmentFilter) return false;
      if (q) {
        const hit =
          a.assignment.title.toLowerCase().includes(q) ||
          a.group.name.toLowerCase().includes(q) ||
          a.policy.name.toLowerCase().includes(q) ||
          a.results.some((r) => r.user.fullName.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'assignment') cmp = a.assignment.title.localeCompare(b.assignment.title);
      else if (sortBy === 'group') cmp = a.group.name.localeCompare(b.group.name);
      else if (sortBy === 'status') cmp = a.status.localeCompare(b.status);
      else if (sortBy === 'maximumMarks') cmp = Number(a.maximumMarks) - Number(b.maximumMarks);
      else cmp = new Date(a.calculatedAt).getTime() - new Date(b.calculatedAt).getTime();
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [assessments, debouncedSearch, statusFilter, assignmentFilter, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(processedAssessments.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedAssessments = processedAssessments.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  async function handleCreatePolicy(e: FormEvent) {
    e.preventDefault();
    if (!selectedAssignmentId) return;
    setError(null);
    setActing(true);
    try {
      await assessmentService.createPolicy(selectedAssignmentId, {
        name: policyName,
        activate: true,
        weights: {
          MODIFICATION: Number(modWeight),
          PROPOSAL: Number(propWeight),
          REVIEW: Number(reviewWeight),
        },
      });
      toast.success('Policy Activated', `Policy "${policyName}" is now active.`);
      setPolicyName('');
      setPolicyModalOpen(false);
      const updated = await assessmentService.listPolicies(selectedAssignmentId);
      setPolicies(updated);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to create policy.';
      setError(msg);
      toast.error('Policy Error', msg);
    } finally {
      setActing(false);
    }
  }

  async function handleCalculate() {
    if (!selectedAssignmentId || hasExistingAssessment) return;
    setError(null);
    setActing(true);
    try {
      await assessmentService.calculate(selectedAssignmentId);
      toast.success('Assessment Calculated', 'Draft individual marks are ready for review.');
      await loadAll();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to calculate assessment.';
      setError(msg);
      toast.error('Calculation Blocked', msg);
    } finally {
      setActing(false);
    }
  }

  async function handleConfirmPublish() {
    if (!publishTargetId) return;
    setError(null);
    setActing(true);
    try {
      await assessmentService.publish(publishTargetId);
      toast.success(
        'Snapshot Published',
        'Immutable assessment snapshot created and students notified.'
      );
      setPublishTargetId(null);
      await loadAll();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to publish assessment.';
      setError(msg);
      toast.error('Publish Failed', msg);
    } finally {
      setActing(false);
    }
  }

  async function handleConfirmReassess(e: FormEvent) {
    e.preventDefault();
    if (!reassessTargetId) return;
    if (reassessReason.trim().length < 5) {
      setError('Reassessment reason must be at least 5 characters.');
      return;
    }
    setError(null);
    setActing(true);
    try {
      await assessmentService.reassess(reassessTargetId, reassessReason.trim());
      toast.success('Reassessment Created', 'Previous snapshot preserved; new draft calculated.');
      setReassessReason('');
      setReassessTargetId(null);
      await loadAll();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to initiate reassessment.';
      setError(msg);
      toast.error('Reassessment Failed', msg);
    } finally {
      setActing(false);
    }
  }

  function toggleTableSort(key: AssessmentSortKey) {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
    setPage(1);
  }

  function renderSortIcon(key: AssessmentSortKey) {
    if (sortBy !== key) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    return sortOrder === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    );
  }

  const previousForDetail = useMemo(
    () =>
      detailTarget?.previousAssessmentId
        ? (assessments.find((x) => x.id === detailTarget.previousAssessmentId) ?? null)
        : null,
    [detailTarget, assessments]
  );

  const activeFiltersCount = (statusFilter ? 1 : 0) + (assignmentFilter ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Automated Assessments
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Configure contribution weights, calculate individual marks, and publish immutable
            snapshots.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <ViewModeToggle value={viewMode} onChange={setViewMode} />
          <Button
            type="button"
            variant="outline"
            disabled={!selectedAssignmentId}
            onClick={() => setPolicyModalOpen(true)}
          >
            <Sliders className="h-4 w-4" />
            Configure Policy Weights
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Calculate Assignment Marks</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-end gap-4">
          <div className="min-w-64 flex-1">
            <Select
              id="assessAssign"
              label="Assignment"
              value={selectedAssignmentId}
              onChange={(e) => setSelectedAssignmentId(e.target.value)}
            >
              {assignments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title} ({a.project.group.name} · Max {a.maximumMarks})
                </option>
              ))}
            </Select>
          </div>
          <Button
            type="button"
            loading={acting}
            disabled={!selectedAssignmentId || hasExistingAssessment}
            onClick={handleCalculate}
          >
            <Calculator className="h-4 w-4" />
            Calculate Assessment
          </Button>
          <div className="w-full space-y-1 text-xs text-slate-500 dark:text-slate-400">
            {policies.length > 0 && (
              <p>
                Active Policy:{' '}
                <strong>{policies.find((p) => p.status === 'ACTIVE')?.name ?? 'Default'}</strong>
              </p>
            )}
            {hasExistingAssessment && (
              <p className="text-amber-600 dark:text-amber-400">
                An assessment already exists for this assignment. Publish it or use Reassess on the
                published snapshot to prevent duplicates.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Search, Filter, Sort Toolbar */}
      <Card className="overflow-visible">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search assessments"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search assignment, group, student (min 3 chars)..."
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
                  setAssignmentFilter('');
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
                    id="assess-status-filter"
                    label="Status"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All Statuses</option>
                    <option value="DRAFT">DRAFT</option>
                    <option value="REVIEWED">REVIEWED</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                  </Select>
                  <Select
                    id="assess-assignment-filter"
                    label="Assignment"
                    value={assignmentFilter}
                    onChange={(e) => {
                      setAssignmentFilter(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All Assignments</option>
                    {assignments.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.title}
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
                    id="assess-sort-by"
                    label="Sort By"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as AssessmentSortKey);
                      setPage(1);
                    }}
                  >
                    <option value="calculatedAt">Calculated Date</option>
                    <option value="assignment">Assignment</option>
                    <option value="group">Group</option>
                    <option value="maximumMarks">Max Marks</option>
                    <option value="status">Status</option>
                  </Select>
                  <Select
                    id="assess-sort-order"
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

      {loading ? (
        viewMode === 'table' ? (
          <Card className="overflow-hidden">
            <SkeletonTable rows={6} cols={7} />
          </Card>
        ) : (
          <SkeletonGrid count={4} layout={viewMode} />
        )
      ) : paginatedAssessments.length === 0 ? (
        <Card className="p-6 text-sm text-slate-500 dark:text-slate-400">
          No assessments match the current criteria.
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
                  <th className="px-4 py-3">Policy</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('maximumMarks')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Max Marks</span>
                      {renderSortIcon('maximumMarks')}
                    </button>
                  </th>
                  <th className="px-4 py-3">Students</th>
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
                {paginatedAssessments.map((a) => (
                  <tr
                    key={a.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {a.assignment.title}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{a.group.name}</td>
                    <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                      {a.policy.name} (v{a.policy.version})
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {a.maximumMarks}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {a.results.length}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={a.status === 'PUBLISHED' ? 'success' : 'warning'}>
                        {a.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setDetailTarget(a)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                        {a.status !== 'PUBLISHED' ? (
                          <Button
                            type="button"
                            size="sm"
                            disabled={acting}
                            onClick={() => setPublishTargetId(a.id)}
                            className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Publish
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={acting}
                            onClick={() => {
                              setReassessReason('');
                              setReassessTargetId(a.id);
                            }}
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                            Reassess
                          </Button>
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
            totalItems={processedAssessments.length}
            itemLabel="assessments"
            onPageChange={setPage}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          <div className={viewMode === 'grid' ? 'grid gap-4 lg:grid-cols-2' : 'space-y-4'}>
            {paginatedAssessments.map((a) => (
              <Card key={a.id}>
                <CardHeader className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <CardTitle>
                      {a.assignment.title} · {a.group.name}
                    </CardTitle>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Policy: {a.policy.name} (v{a.policy.version}) · Max Marks: {a.maximumMarks}
                      {a.reassessmentReason ? ` · Reassessment: ${a.reassessmentReason}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={a.status === 'PUBLISHED' ? 'success' : 'warning'}>
                      {a.status}
                    </Badge>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDetailTarget(a)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View
                    </Button>
                    {a.status !== 'PUBLISHED' ? (
                      <Button
                        type="button"
                        size="sm"
                        disabled={acting}
                        onClick={() => setPublishTargetId(a.id)}
                        className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Publish Snapshot
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={acting}
                        onClick={() => {
                          setReassessReason('');
                          setReassessTargetId(a.id);
                        }}
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reassess
                      </Button>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
                      <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase dark:bg-slate-900/60 dark:text-slate-400">
                        <tr>
                          <th className="px-4 py-2.5">Student</th>
                          <th className="px-4 py-2.5">Score</th>
                          <th className="px-4 py-2.5">Contribution %</th>
                          <th className="px-4 py-2.5">Awarded Marks</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {a.results.map((r) => (
                          <tr
                            key={r.id}
                            className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                          >
                            <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                              {r.user.fullName}
                            </td>
                            <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                              {r.contributionScore}
                            </td>
                            <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                              {Number(r.contributionPercentage).toFixed(2)}%
                            </td>
                            <td className="px-4 py-2.5 font-semibold text-indigo-700 dark:text-indigo-400">
                              {r.awardedMarks}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            ))}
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

      {/* Assessment Detail & Change Log Modal */}
      <Modal
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={
          detailTarget
            ? `${detailTarget.assignment.title} · ${detailTarget.group.name}`
            : 'Assessment Results'
        }
        description={
          detailTarget
            ? `Policy: ${detailTarget.policy.name} (v${detailTarget.policy.version}) · Max Marks: ${detailTarget.maximumMarks}`
            : undefined
        }
        maxWidth="xl"
      >
        {detailTarget && (
          <div className="space-y-4">
            <dl className="grid gap-3 rounded-[3px] border border-slate-200 bg-slate-50 p-3.5 text-xs sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-950/60">
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Status</dt>
                <dd className="mt-1">
                  <Badge variant={detailTarget.status === 'PUBLISHED' ? 'success' : 'warning'}>
                    {detailTarget.status}
                  </Badge>
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Calculated At</dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                  {new Date(detailTarget.calculatedAt).toLocaleString()}
                </dd>
              </div>
              <div>
                <dt className="text-slate-500 dark:text-slate-400">Published At</dt>
                <dd className="mt-1 font-medium text-slate-900 dark:text-slate-100">
                  {detailTarget.publishedAt
                    ? new Date(detailTarget.publishedAt).toLocaleString()
                    : 'Not yet published'}
                </dd>
              </div>
              {detailTarget.reassessmentReason && (
                <div className="sm:col-span-3">
                  <dt className="text-slate-500 dark:text-slate-400">Reassessment Reason</dt>
                  <dd className="mt-0.5 font-medium text-amber-700 dark:text-amber-300">
                    {detailTarget.reassessmentReason}
                  </dd>
                </div>
              )}
            </dl>

            {detailTarget.policy.weights && detailTarget.policy.weights.length > 0 && (
              <div>
                <h3 className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Policy Category Weights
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

            <div className="overflow-x-auto rounded-[3px] border border-slate-200 dark:border-slate-800">
              <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
                <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase dark:bg-slate-900/60 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-2.5">Student</th>
                    <th className="px-4 py-2.5">Score</th>
                    <th className="px-4 py-2.5">Contribution %</th>
                    <th className="px-4 py-2.5">Awarded Marks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {detailTarget.results.map((r) => {
                    const prevResult = previousForDetail?.results.find(
                      (pr) => pr.userId === r.userId
                    );
                    return (
                      <tr key={r.id}>
                        <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                          {r.user.fullName}
                        </td>
                        <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                          {prevResult && prevResult.contributionScore !== r.contributionScore ? (
                            <span className="inline-flex items-center gap-1">
                              <span className="text-slate-400 line-through">
                                {prevResult.contributionScore}
                              </span>
                              <ArrowRight className="h-3 w-3 text-amber-500" />
                              <span>{r.contributionScore}</span>
                            </span>
                          ) : (
                            r.contributionScore
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-slate-700 dark:text-slate-300">
                          {prevResult &&
                          prevResult.contributionPercentage !== r.contributionPercentage ? (
                            <span className="inline-flex items-center gap-1">
                              <span className="text-slate-400 line-through">
                                {Number(prevResult.contributionPercentage).toFixed(2)}%
                              </span>
                              <ArrowRight className="h-3 w-3 text-amber-500" />
                              <span>{Number(r.contributionPercentage).toFixed(2)}%</span>
                            </span>
                          ) : (
                            `${Number(r.contributionPercentage).toFixed(2)}%`
                          )}
                        </td>
                        <td className="px-4 py-2.5 font-semibold text-indigo-700 dark:text-indigo-400">
                          {prevResult && prevResult.awardedMarks !== r.awardedMarks ? (
                            <span className="inline-flex items-center gap-1">
                              <span className="text-slate-400 line-through">
                                {prevResult.awardedMarks}
                              </span>
                              <ArrowRight className="h-3 w-3 text-amber-500" />
                              <span>{r.awardedMarks}</span>
                            </span>
                          ) : (
                            r.awardedMarks
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={policyModalOpen}
        onClose={() => setPolicyModalOpen(false)}
        title="Configure New Policy Version"
        description="Creates and activates a new policy version without altering historical snapshots."
      >
        <form onSubmit={handleCreatePolicy} className="space-y-4">
          <Input
            id="polName"
            label="Policy Name"
            required
            value={policyName}
            onChange={(e) => setPolicyName(e.target.value)}
            placeholder="e.g., Weighted Coding & Review Policy"
          />
          <div className="grid grid-cols-3 gap-3">
            <Input
              id="wMod"
              label="Modification"
              type="number"
              step="0.5"
              min="0"
              value={modWeight}
              onChange={(e) => setModWeight(e.target.value)}
            />
            <Input
              id="wProp"
              label="Proposal"
              type="number"
              step="0.5"
              min="0"
              value={propWeight}
              onChange={(e) => setPropWeight(e.target.value)}
            />
            <Input
              id="wRev"
              label="Review"
              type="number"
              step="0.5"
              min="0"
              value={reviewWeight}
              onChange={(e) => setReviewWeight(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setPolicyModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={acting}>
              Save &amp; Activate Policy
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(publishTargetId)}
        onClose={() => setPublishTargetId(null)}
        onConfirm={handleConfirmPublish}
        loading={acting}
        variant="primary"
        title="Publish Assessment Snapshot"
        description="Publishing creates an immutable assessment snapshot and releases individual marks to students. Later policy changes will not alter this published result."
        confirmLabel="Publish Snapshot"
      />

      <Modal
        open={Boolean(reassessTargetId)}
        onClose={() => setReassessTargetId(null)}
        title="Initiate Reassessment"
        description="Preserves the existing published snapshot and creates a linked reassessment draft."
      >
        <form onSubmit={handleConfirmReassess} className="space-y-4">
          <Textarea
            id="reassessReason"
            label="Reason for Reassessment"
            required
            rows={3}
            value={reassessReason}
            onChange={(e) => setReassessReason(e.target.value)}
            placeholder="Explain the academic review or dispute resolution..."
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setReassessTargetId(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={acting}>
              Create Reassessment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
