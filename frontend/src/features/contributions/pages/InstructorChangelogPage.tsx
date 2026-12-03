import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Eye,
  Filter,
  GitCommitHorizontal,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  contributionService,
  type StudentChangelogEntry,
} from '../services/contributionService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import { useDebouncedSearch } from '../../../hooks/useDebouncedValue.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  ChangeDiffViewer,
  Modal,
  PaginationBar,
  Select,
  SkeletonGrid,
  SkeletonTable,
  ViewModeToggle,
  type ViewMode,
} from '../../../components/ui/index.ts';

type ChangelogSortKey = 'createdAt' | 'student' | 'project' | 'status';
const PAGE_SIZE = 10;

export function InstructorChangelogPage() {
  const [entries, setEntries] = useState<StudentChangelogEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('table');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedSearch(searchInput, 3, 300);
  const [filterOpen, setFilterOpen] = useState(false);
  const [studentFilter, setStudentFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
  const [sortBy, setSortBy] = useState<ChangelogSortKey>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [detailTarget, setDetailTarget] = useState<StudentChangelogEntry | null>(null);

  const loadChangelog = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await contributionService.listChangelog();
      setEntries(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load student change log.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadChangelog();
  }, [loadChangelog]);

  const uniqueStudents = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of entries) {
      map.set(e.createdBy.id, e.createdBy.fullName);
    }
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [entries]);

  const uniqueProjects = useMemo(() => {
    const map = new Map<string, string>();
    for (const e of entries) {
      map.set(e.project.id, e.project.title);
    }
    return Array.from(map.entries()).sort((a, b) => a[1].localeCompare(b[1]));
  }, [entries]);

  const processedEntries = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    const filtered = entries.filter((e) => {
      if (studentFilter && e.createdBy.id !== studentFilter) return false;
      if (projectFilter && e.project.id !== projectFilter) return false;
      if (statusFilter && e.status !== statusFilter) return false;
      if (q) {
        const hit =
          e.title.toLowerCase().includes(q) ||
          e.createdBy.fullName.toLowerCase().includes(q) ||
          e.createdBy.email.toLowerCase().includes(q) ||
          e.project.title.toLowerCase().includes(q) ||
          e.project.group.name.toLowerCase().includes(q) ||
          e.changes.some((c) => (c.title ?? '').toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'student') cmp = a.createdBy.fullName.localeCompare(b.createdBy.fullName);
      else if (sortBy === 'project') cmp = a.project.title.localeCompare(b.project.title);
      else if (sortBy === 'status') cmp = a.status.localeCompare(b.status);
      else cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [entries, studentFilter, projectFilter, statusFilter, debouncedSearch, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(processedEntries.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedEntries = processedEntries.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function toggleTableSort(key: ChangelogSortKey) {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder(key === 'createdAt' ? 'desc' : 'asc');
    }
    setPage(1);
  }

  function renderSortIcon(key: ChangelogSortKey) {
    if (sortBy !== key) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    return sortOrder === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    );
  }

  function getStatusVariant(status: StudentChangelogEntry['status']) {
    if (status === 'APPROVED') return 'success';
    if (status === 'REJECTED' || status === 'CONFLICTED') return 'danger';
    return 'warning';
  }

  const activeFiltersCount =
    (studentFilter ? 1 : 0) + (projectFilter ? 1 : 0) + (statusFilter ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Student Change Log
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Track what each student proposed and committed (from → to) across all projects.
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
              aria-label="Search change log"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search student, project, element key (min 3 chars)..."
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
                  setStudentFilter('');
                  setProjectFilter('');
                  setStatusFilter('');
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
                    id="changelog-student-filter"
                    label="Student"
                    value={studentFilter}
                    onChange={(e) => {
                      setStudentFilter(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All Students</option>
                    {uniqueStudents.map(([id, fullName]) => (
                      <option key={id} value={id}>
                        {fullName}
                      </option>
                    ))}
                  </Select>
                  <Select
                    id="changelog-project-filter"
                    label="Project"
                    value={projectFilter}
                    onChange={(e) => {
                      setProjectFilter(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All Projects</option>
                    {uniqueProjects.map(([id, title]) => (
                      <option key={id} value={id}>
                        {title}
                      </option>
                    ))}
                  </Select>
                  <Select
                    id="changelog-status-filter"
                    label="Status"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All Statuses</option>
                    <option value="APPROVED">APPROVED</option>
                    <option value="PENDING">PENDING</option>
                    <option value="REJECTED">REJECTED</option>
                    <option value="CONFLICTED">CONFLICTED</option>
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
                    id="changelog-sort-by"
                    label="Sort By"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as ChangelogSortKey);
                      setPage(1);
                    }}
                  >
                    <option value="createdAt">Submitted Date</option>
                    <option value="student">Student</option>
                    <option value="project">Project</option>
                    <option value="status">Status</option>
                  </Select>
                  <Select
                    id="changelog-sort-order"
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
      ) : paginatedEntries.length === 0 ? (
        <Card className="p-6 text-sm text-slate-500 dark:text-slate-400">
          No change log entries match the current criteria.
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
                  <th className="px-4 py-3">Proposal / Elements</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('project')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Project / Group</span>
                      {renderSortIcon('project')}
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
                  <th className="px-4 py-3 text-right">Diff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {paginatedEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {entry.createdBy.fullName}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {entry.createdBy.email}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-800 dark:text-slate-200">
                        {entry.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {entry.changes.length} element change(s)
                        {entry.projectVersion
                          ? ` · Committed v${entry.projectVersion.versionNumber}`
                          : ` · Base v${entry.baseProjectVersion}`}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      <p>{entry.project.title}</p>
                      <p className="text-xs">{entry.project.group.name}</p>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={getStatusVariant(entry.status)}>{entry.status}</Badge>
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {new Date(entry.createdAt).toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setDetailTarget(entry)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View Diff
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
            totalItems={processedEntries.length}
            itemLabel="changes"
            onPageChange={setPage}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          <div className={viewMode === 'grid' ? 'grid gap-4 md:grid-cols-2' : 'space-y-4'}>
            {paginatedEntries.map((entry) => (
              <Card key={entry.id} interactive>
                <CardContent className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                        {entry.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {entry.createdBy.fullName} · {entry.project.title} ({entry.project.group.name})
                      </p>
                    </div>
                    <Badge variant={getStatusVariant(entry.status)}>{entry.status}</Badge>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <GitCommitHorizontal className="h-3.5 w-3.5" />
                      {entry.changes.length} element change(s)
                      {entry.projectVersion ? ` · v${entry.projectVersion.versionNumber}` : ''}
                    </span>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setDetailTarget(entry)}
                    >
                      <Eye className="h-3.5 w-3.5" />
                      View Diff
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card>
            <PaginationBar
              page={safePage}
              totalPages={totalPages}
              totalItems={processedEntries.length}
              itemLabel="changes"
              onPageChange={setPage}
            />
          </Card>
        </div>
      )}

      {/* Full Change Diff Modal */}
      <Modal
        open={Boolean(detailTarget)}
        onClose={() => setDetailTarget(null)}
        title={detailTarget ? detailTarget.title : 'Change Diff'}
        description={
          detailTarget
            ? `Author: ${detailTarget.createdBy.fullName} · ${detailTarget.project.title} (${detailTarget.project.group.name})`
            : undefined
        }
        maxWidth="xl"
      >
        {detailTarget && (
          <div className="space-y-4">
            {detailTarget.description && (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {detailTarget.description}
              </p>
            )}

            <ChangeDiffViewer changes={detailTarget.changes} />

            {detailTarget.votes.length > 0 && (
              <div>
                <h4 className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Peer Review Votes ({detailTarget.votes.length})
                </h4>
                <div className="flex flex-wrap gap-2">
                  {detailTarget.votes.map((v) => (
                    <Badge key={v.id} variant={v.decision === 'APPROVE' ? 'success' : 'danger'}>
                      {v.voter.fullName}: {v.decision}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
