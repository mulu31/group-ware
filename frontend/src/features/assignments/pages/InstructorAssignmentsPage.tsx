import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Filter,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import { assignmentService, type AssignmentItem } from '../services/assignmentService.ts';
import { projectService, type ProjectItem } from '../../projects/services/projectService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { useDebouncedSearch } from '../../../hooks/useDebouncedValue.ts';
import {
  Badge,
  Button,
  Card,
  Input,
  Modal,
  PaginationBar,
  Select,
  SkeletonTable,
  Textarea,
} from '../../../components/ui/index.ts';

type AssignmentSortKey = 'recent' | 'title' | 'project' | 'maximumMarks' | 'status';
const PAGE_SIZE = 10;

export function InstructorAssignmentsPage() {
  const toast = useToast();
  const [assignments, setAssignments] = useState<AssignmentItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedSearch(searchInput, 3, 300);
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [projectFilter, setProjectFilter] = useState('');
  const [sortBy, setSortBy] = useState<AssignmentSortKey>('recent');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [projectId, setProjectId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [maximumMarks, setMaximumMarks] = useState('50');
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [assignList, projList] = await Promise.all([
        assignmentService.listAssignments(),
        projectService.listProjects(),
      ]);
      setAssignments(assignList);
      setProjects(projList);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load assignments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const processedAssignments = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    const filtered = assignments.filter((a) => {
      if (statusFilter && a.status !== statusFilter) return false;
      if (projectFilter && a.projectId !== projectFilter) return false;
      if (q) {
        const hit =
          a.title.toLowerCase().includes(q) ||
          a.project.title.toLowerCase().includes(q) ||
          a.project.group.name.toLowerCase().includes(q) ||
          a.status.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    if (sortBy === 'recent') {
      return sortOrder === 'desc' ? filtered : [...filtered].reverse();
    }

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'title') cmp = a.title.localeCompare(b.title);
      else if (sortBy === 'project') cmp = a.project.title.localeCompare(b.project.title);
      else if (sortBy === 'maximumMarks') cmp = Number(a.maximumMarks) - Number(b.maximumMarks);
      else cmp = a.status.localeCompare(b.status);
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [assignments, debouncedSearch, statusFilter, projectFilter, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(processedAssignments.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedAssignments = processedAssignments.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  function toggleSort(key: AssignmentSortKey) {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
    setPage(1);
  }

  function renderSortIcon(key: AssignmentSortKey) {
    if (sortBy !== key) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    return sortOrder === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    );
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!projectId) return;
    setError(null);
    setCreating(true);
    try {
      await assignmentService.createAssignment({
        projectId,
        title,
        description: description || undefined,
        maximumMarks: Number(maximumMarks),
      });
      toast.success('Assignment Created', `"${title}" (${maximumMarks} marks) created.`);
      setTitle('');
      setDescription('');
      setMaximumMarks('50');
      setProjectId('');
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create assignment.');
    } finally {
      setCreating(false);
    }
  }

  const activeFiltersCount = (statusFilter ? 1 : 0) + (projectFilter ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Assignments
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Define academic deliverables and maximum marks for group projects.
          </p>
        </div>
        <Button type="button" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          New Assignment
        </Button>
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

      <Card className="overflow-hidden">
        {/* Toolbar matching Admin Users */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search assignments"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search assignment, project, group (min 3 chars)..."
              className="w-full rounded-[3px] border border-slate-300 bg-white py-1.5 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex items-center gap-2">
            {activeFiltersCount > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setStatusFilter('');
                  setProjectFilter('');
                  setPage(1);
                }}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
            )}
            <Button
              type="button"
              variant={filterOpen || activeFiltersCount > 0 ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setFilterOpen((o) => !o)}
            >
              <Filter className="h-3.5 w-3.5" />
              Filter{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}
            </Button>
          </div>
        </div>

        {filterOpen && (
          <div className="grid gap-3 border-b border-slate-200 bg-slate-50 px-4 py-3 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/60">
            <Select
              id="assignment-project-filter"
              label="Project"
              value={projectFilter}
              onChange={(e) => {
                setProjectFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </Select>
            <Select
              id="assignment-status-filter"
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="OPEN">OPEN</option>
              <option value="CLOSED">CLOSED</option>
              <option value="GRADED">GRADED</option>
            </Select>
          </div>
        )}

        {loading ? (
          <SkeletonTable rows={6} cols={4} />
        ) : paginatedAssignments.length === 0 ? (
          <div className="p-6 text-sm text-slate-500 dark:text-slate-400">
            No assignments match the current criteria.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('title')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Assignment</span>
                      {renderSortIcon('title')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('project')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Project / Group</span>
                      {renderSortIcon('project')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('maximumMarks')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Max Marks</span>
                      {renderSortIcon('maximumMarks')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('status')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Status</span>
                      {renderSortIcon('status')}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {paginatedAssignments.map((a) => (
                  <tr
                    key={a.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {a.title}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {a.project.title} · <span className="text-xs">{a.project.group.name}</span>
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                      {a.maximumMarks}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={a.status === 'GRADED' ? 'primary' : 'success'}>
                        {a.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <PaginationBar
          page={safePage}
          totalPages={totalPages}
          totalItems={processedAssignments.length}
          itemLabel="assignments"
          onPageChange={setPage}
        />
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Assignment"
        description="Configure deliverable instructions and maximum marks."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Select
            id="assignmentProject"
            label="Project"
            required
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
          >
            <option value="">Select a project...</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.group.name})
              </option>
            ))}
          </Select>

          <Input
            id="assignmentTitle"
            label="Assignment Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Milestone 1: Architecture & Core Module"
          />

          <Input
            id="assignmentMaxMarks"
            label="Maximum Marks"
            type="number"
            required
            min={1}
            max={1000}
            value={maximumMarks}
            onChange={(e) => setMaximumMarks(e.target.value)}
          />

          <Textarea
            id="assignmentDescription"
            label="Description (optional)"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Create Assignment
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
