import { Fragment, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Filter,
  FolderKanban,
  RotateCcw,
  Search,
  Users,
} from 'lucide-react';
import { groupService, type GroupItem } from '../services/groupService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import { useDebouncedSearch } from '../../../hooks/useDebouncedValue.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  PaginationBar,
  Select,
  SkeletonGrid,
  SkeletonTable,
  Tooltip,
  ViewModeToggle,
  type ViewMode,
} from '../../../components/ui/index.ts';

type StudentGroupSortKey = 'recent' | 'name' | 'members' | 'projects';
const PAGE_SIZE = 10;

export function StudentGroupsPage() {
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedSearch(searchInput, 3, 300);
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [sortOpen, setSortOpen] = useState(false);
  const [sortBy, setSortBy] = useState<StudentGroupSortKey>('recent');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    let active = true;
    groupService
      .listGroups()
      .then((data) => {
        if (active) setGroups(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiError ? err.message : 'Failed to load groups.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const processedGroups = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    const filtered = groups.filter((g) => {
      if (statusFilter && g.status !== statusFilter) return false;
      if (q) {
        const hit =
          g.name.toLowerCase().includes(q) ||
          (g.description ?? '').toLowerCase().includes(q) ||
          g.members.some((m) => m.user.fullName.toLowerCase().includes(q)) ||
          g.projects.some((p) => p.title.toLowerCase().includes(q));
        if (!hit) return false;
      }
      return true;
    });

    if (sortBy === 'recent') {
      return sortOrder === 'desc' ? filtered : [...filtered].reverse();
    }

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'name') cmp = a.name.localeCompare(b.name);
      else if (sortBy === 'members') cmp = a.members.length - b.members.length;
      else cmp = a.projects.length - b.projects.length;
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [groups, debouncedSearch, statusFilter, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(processedGroups.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedGroups = processedGroups.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  function toggleTableSort(key: StudentGroupSortKey) {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
    setPage(1);
  }

  function renderSortIcon(key: StudentGroupSortKey) {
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
            My Groups
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Academic project groups and collaborative workspaces you are assigned to.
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
              aria-label="Search my groups"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search group, teammate, project (min 3 chars)..."
              className="w-full rounded-[3px] border border-slate-300 bg-white py-1.5 pr-3 pl-9 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {statusFilter && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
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
                variant={filterOpen || statusFilter ? 'primary' : 'outline'}
                size="sm"
                onClick={() => {
                  setFilterOpen((o) => !o);
                  setSortOpen(false);
                }}
              >
                <Filter className="h-3.5 w-3.5" />
                Filter{statusFilter ? ' (1)' : ''}
              </Button>
              {filterOpen && (
                <div className="absolute right-0 z-30 mt-2 w-56 space-y-3 rounded-[3px] border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-slate-900">
                  <Select
                    id="student-group-status-filter"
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
                    id="student-group-sort-by"
                    label="Sort By"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as StudentGroupSortKey);
                      setPage(1);
                    }}
                  >
                    <option value="recent">Newest First</option>
                    <option value="name">Group Name</option>
                    <option value="members">Members Count</option>
                    <option value="projects">Projects Count</option>
                  </Select>
                  <Select
                    id="student-group-sort-order"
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
            <SkeletonTable rows={5} cols={5} />
          </Card>
        ) : (
          <SkeletonGrid count={4} layout={viewMode} />
        )
      ) : paginatedGroups.length === 0 ? (
        <Card className="p-6 text-sm text-slate-500 dark:text-slate-400">
          You have not been assigned to any matching group yet.
        </Card>
      ) : viewMode === 'table' ? (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="w-10 px-4 py-3" />
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('name')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Group</span>
                      {renderSortIcon('name')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('members')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Members</span>
                      {renderSortIcon('members')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleTableSort('projects')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Projects</span>
                      {renderSortIcon('projects')}
                    </button>
                  </th>
                  <th className="px-4 py-3 text-right">Workspaces</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {paginatedGroups.map((group) => {
                  const isExpanded = Boolean(expandedIds[group.id]);
                  return (
                    <Fragment key={group.id}>
                      <tr className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="px-4 py-3">
                          <Tooltip
                            content={isExpanded ? 'Hide members' : 'Show members'}
                            position="top"
                          >
                            <button
                              type="button"
                              aria-label={`Toggle members for ${group.name}`}
                              onClick={() =>
                                setExpandedIds((prev) => ({
                                  ...prev,
                                  [group.id]: !prev[group.id],
                                }))
                              }
                              className="rounded-[2px] p-1 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                            </button>
                          </Tooltip>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900 dark:text-slate-100">
                            {group.name}
                          </p>
                          {group.description && (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {group.description}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="primary" className="gap-1">
                            <Users className="h-3 w-3" />
                            {group.members.length}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                          {group.projects.length}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="flex flex-wrap justify-end gap-1.5">
                            {group.projects.map((p) => (
                              <Link
                                key={p.id}
                                to={`/student/projects/${p.id}`}
                                className="inline-flex items-center gap-1 rounded-[3px] border border-slate-200 px-2.5 py-1 text-xs font-semibold text-indigo-600 transition-colors hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:text-indigo-400 dark:hover:bg-indigo-600 dark:hover:text-white"
                              >
                                <FolderKanban className="h-3.5 w-3.5" />
                                {p.title}
                              </Link>
                            ))}
                          </div>
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-slate-50/80 dark:bg-slate-950/60">
                          <td colSpan={5} className="px-6 py-3">
                            <p className="mb-2 text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                              Team Members
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {group.members.map((m) => (
                                <span
                                  key={m.id}
                                  className="rounded-[3px] border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                                >
                                  {m.user.fullName} · <strong>{m.memberRole}</strong>
                                </span>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
          <PaginationBar
            page={safePage}
            totalPages={totalPages}
            totalItems={processedGroups.length}
            itemLabel="groups"
            onPageChange={setPage}
          />
        </Card>
      ) : (
        <div className="space-y-4">
          <div className={viewMode === 'grid' ? 'grid gap-6 md:grid-cols-2' : 'space-y-4'}>
            {paginatedGroups.map((group) => (
              <Card key={group.id} interactive>
                <CardContent className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                        {group.name}
                      </h2>
                      {group.description && (
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                          {group.description}
                        </p>
                      )}
                    </div>
                    <Badge variant="primary" className="gap-1">
                      <Users className="h-3 w-3" />
                      {group.members.length}
                    </Badge>
                  </div>

                  <div>
                    <h3 className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                      Team Members
                    </h3>
                    <ul className="mt-2 space-y-1 text-sm text-slate-700 dark:text-slate-300">
                      {group.members.map((m) => (
                        <li key={m.id} className="flex items-center justify-between">
                          <span>{m.user.fullName}</span>
                          <span className="text-xs text-slate-500 dark:text-slate-400">
                            {m.memberRole}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                    <h3 className="text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                      Assigned Projects
                    </h3>
                    {group.projects.length === 0 ? (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        No projects assigned yet.
                      </p>
                    ) : (
                      <div className="mt-2 space-y-2">
                        {group.projects.map((p) => (
                          <Link
                            key={p.id}
                            to={`/student/projects/${p.id}`}
                            className="flex items-center justify-between rounded-[3px] border border-slate-200 px-3 py-2 text-sm font-medium text-indigo-700 transition-colors hover:bg-indigo-50 dark:border-slate-700 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
                          >
                            <span className="inline-flex items-center gap-2">
                              <FolderKanban className="h-4 w-4" />
                              {p.title}
                            </span>
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              v{p.currentVersion}
                            </span>
                          </Link>
                        ))}
                      </div>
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
              totalItems={processedGroups.length}
              itemLabel="groups"
              onPageChange={setPage}
            />
          </Card>
        </div>
      )}
    </div>
  );
}
