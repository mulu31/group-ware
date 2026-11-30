import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Filter,
  FolderKanban,
  Plus,
  RotateCcw,
  Search,
} from 'lucide-react';
import { projectService, type ProjectItem } from '../services/projectService.ts';
import { groupService, type GroupItem } from '../../groups/services/groupService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { useDebouncedSearch } from '../../../hooks/useDebouncedValue.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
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

type ProjectSortKey = 'recent' | 'title' | 'group' | 'version' | 'elements' | 'assignments';
const PAGE_SIZE = 10;

export function InstructorProjectsPage() {
  const toast = useToast();
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedSearch(searchInput, 3, 300);
  const [filterOpen, setFilterOpen] = useState(false);
  const [groupFilter, setGroupFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
  const [sortBy, setSortBy] = useState<ProjectSortKey>('recent');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [groupId, setGroupId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [projList, grpList] = await Promise.all([
        projectService.listProjects(),
        groupService.listGroups(),
      ]);
      setProjects(projList);
      setGroups(grpList);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load projects.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const processedProjects = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    const filtered = projects.filter((p) => {
      if (groupFilter && p.groupId !== groupFilter) return false;
      if (statusFilter && p.status !== statusFilter) return false;
      if (q) {
        const hit =
          p.title.toLowerCase().includes(q) ||
          (p.description ?? '').toLowerCase().includes(q) ||
          p.group.name.toLowerCase().includes(q);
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
      else if (sortBy === 'group') cmp = a.group.name.localeCompare(b.group.name);
      else if (sortBy === 'version') cmp = a.currentVersion - b.currentVersion;
      else if (sortBy === 'elements') cmp = (a._count?.elements ?? 0) - (b._count?.elements ?? 0);
      else cmp = (a._count?.assignments ?? 0) - (b._count?.assignments ?? 0);
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [projects, debouncedSearch, groupFilter, statusFilter, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(processedProjects.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProjects = processedProjects.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!groupId) return;
    setError(null);
    setCreating(true);
    try {
      await projectService.createProject({
        groupId,
        title,
        description: description || undefined,
      });
      toast.success('Project Created', `"${title}" initialized at v1.`);
      setTitle('');
      setDescription('');
      setGroupId('');
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create project.');
    } finally {
      setCreating(false);
    }
  }

  function toggleTableSort(key: ProjectSortKey) {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
    setPage(1);
  }

  function renderSortIcon(key: ProjectSortKey) {
    if (sortBy !== key) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    return sortOrder === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    );
  }

  const activeFiltersCount = (groupFilter ? 1 : 0) + (statusFilter ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Projects
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Create collaborative project workspaces and assign them to academic groups.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <ViewModeToggle value={viewMode} onChange={setViewMode} />
          <Button type="button" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            New Project
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <Card className="overflow-visible">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search projects"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, group, description (min 3 chars)..."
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
                  setGroupFilter('');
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
                    id="project-group-filter"
                    label="Group"
                    value={groupFilter}
                    onChange={(e) => {
                      setGroupFilter(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All Groups</option>
                    {groups.map((g) => (
                      <option key={g.id} value={g.id}>
                        {g.name}
                      </option>
                    ))}
                  </Select>
                  <Select
                    id="project-status-filter"
                    label="Status"
                    value={statusFilter}
                    onChange={(e) => {
                      setStatusFilter(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All Statuses</option>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="ARCHIVED">ARCHIVED</option>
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
                    id="project-sort-by"
                    label="Sort By"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as ProjectSortKey);
                      setPage(1);
                    }}
                  >
                    <option value="recent">Newest First</option>
                    <option value="title">Title</option>
                    <option value="group">Group</option>
                    <option value="version">Version</option>
                    <option value="elements">Elements</option>
                    <option value="assignments">Assignments</option>
                  </Select>
                  <Select
                    id="project-sort-order"
                    label="Order"
                    value={sortOrder}
                    onChange={(e) => {
                      setSortOrder(e.target.value as 'asc' | 'desc');
                      setPage(1);
                    }}
                  >
                    <option value="asc">Ascending</option>
                    <option value="desc">Descending</option>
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
      ) : paginatedProjects.length === 0 ? (
        <Card className="p-6 text-sm text-slate-500 dark:text-slate-400">
          No projects match the current criteria.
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
                      onClick={() => toggleTableSort('title')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Project</span>
                      {renderSortIcon('title')}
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
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('version')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Version</span>
                      {renderSortIcon('version')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('elements')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Elements</span>
                      {renderSortIcon('elements')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('assignments')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Assignments</span>
                      {renderSortIcon('assignments')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Workspace</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {paginatedProjects.map((p) => (
                  <tr
                    key={p.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900 dark:text-slate-100">{p.title}</p>
                      {p.description && (
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {p.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{p.group.name}</td>
                    <td className="px-4 py-3">
                      <Badge variant="primary">v{p.currentVersion}</Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {p._count?.elements ?? 0}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                      {p._count?.assignments ?? 0}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        to={`/instructor/projects/${p.id}`}
                        className="inline-flex items-center gap-1 rounded-[3px] border border-slate-200 px-2.5 py-1 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:text-indigo-400 dark:hover:bg-indigo-600 dark:hover:text-white"
                      >
                        <FolderKanban className="h-3.5 w-3.5" />
                        Open
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={safePage}
            totalPages={totalPages}
            totalItems={processedProjects.length}
            itemLabel="projects"
            onPageChange={setPage}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          <div className={viewMode === 'grid' ? 'grid gap-4 md:grid-cols-2' : 'space-y-4'}>
            {paginatedProjects.map((p) => (
              <Card key={p.id} interactive>
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                        {p.title}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Group: {p.group.name}
                      </p>
                    </div>
                    <Badge variant="primary">v{p.currentVersion}</Badge>
                  </div>
                  {p.description && (
                    <p className="text-sm text-slate-600 dark:text-slate-400">{p.description}</p>
                  )}
                  <div className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <span>
                      {p._count?.elements ?? 0} elements · {p._count?.assignments ?? 0} assignments
                    </span>
                    <Link
                      to={`/instructor/projects/${p.id}`}
                      className="inline-flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                    >
                      <FolderKanban className="h-3.5 w-3.5" />
                      Open Workspace
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          <Card>
            <PaginationBar
              page={safePage}
              totalPages={totalPages}
              totalItems={processedProjects.length}
              itemLabel="projects"
              onPageChange={setPage}
            />
          </Card>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Project Workspace"
        description="Initializes a versioned workspace with a baseline overview element."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Select
            id="projectGroup"
            label="Assigned Group"
            required
            value={groupId}
            onChange={(e) => setGroupId(e.target.value)}
          >
            <option value="">Select a group...</option>
            {groups.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name}
              </option>
            ))}
          </Select>

          <Input
            id="projectTitle"
            label="Project Title"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Campus Smart Attendance System"
          />

          <Textarea
            id="projectDescription"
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
              Create Project
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
