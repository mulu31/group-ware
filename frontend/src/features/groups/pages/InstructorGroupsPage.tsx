import { Fragment, useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronDown,
  ChevronRight,
  Crown,
  Filter,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { groupService, type GroupItem } from '../services/groupService.ts';
import { userService } from '../../users/services/userService.ts';
import type { AuthUser } from '../../auth/services/authService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import { useToast } from '../../../contexts/ToastContext.tsx';
import { useDebouncedSearch } from '../../../hooks/useDebouncedValue.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  ConfirmDialog,
  Input,
  Modal,
  PaginationBar,
  Select,
  SkeletonGrid,
  SkeletonTable,
  Tooltip,
  ViewModeToggle,
  type ViewMode,
} from '../../../components/ui/index.ts';

type GroupSortKey = 'recent' | 'name' | 'members' | 'projects' | 'status';
const PAGE_SIZE = 10;

export function InstructorGroupsPage() {
  const toast = useToast();
  const [groups, setGroups] = useState<GroupItem[]>([]);
  const [students, setStudents] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // View, Search, Filter, Sort, Pagination
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebouncedSearch(searchInput, 3, 300);
  const [filterOpen, setFilterOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [membershipFilter, setMembershipFilter] = useState<string>('');
  const [sortOpen, setSortOpen] = useState(false);
  const [sortBy, setSortBy] = useState<GroupSortKey>('recent');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [expandedGroupIds, setExpandedGroupIds] = useState<Record<string, boolean>>({});

  // Create Group Modal
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [creating, setCreating] = useState(false);

  // Member assignment state
  const [selectedStudentByGroup, setSelectedStudentByGroup] = useState<Record<string, string>>({});
  const [selectedRoleByGroup, setSelectedRoleByGroup] = useState<
    Record<string, 'MEMBER' | 'LEADER'>
  >({});

  const [removeTarget, setRemoveTarget] = useState<{
    groupId: string;
    userId: string;
    fullName: string;
  } | null>(null);
  const [removing, setRemoving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [groupList, studentRes] = await Promise.all([
        groupService.listGroups(),
        userService.listUsers({ role: 'STUDENT', limit: 100 }),
      ]);
      setGroups(groupList);
      setStudents(studentRes.items);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load groups.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const processedGroups = useMemo(() => {
    const q = debouncedSearch.toLowerCase();
    const filtered = groups.filter((g) => {
      if (statusFilter && g.status !== statusFilter) return false;
      if (membershipFilter === 'WITH_MEMBERS' && g.members.length === 0) return false;
      if (membershipFilter === 'EMPTY' && g.members.length > 0) return false;
      if (q) {
        const matchGroup =
          g.name.toLowerCase().includes(q) || (g.description ?? '').toLowerCase().includes(q);
        const matchMember = g.members.some(
          (m) =>
            m.user.fullName.toLowerCase().includes(q) || m.user.email.toLowerCase().includes(q)
        );
        if (!matchGroup && !matchMember) return false;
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
      else if (sortBy === 'projects') cmp = a.projects.length - b.projects.length;
      else cmp = a.status.localeCompare(b.status);
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [groups, debouncedSearch, statusFilter, membershipFilter, sortBy, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(processedGroups.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedGroups = processedGroups.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  async function handleCreateGroup(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setCreating(true);
    try {
      await groupService.createGroup({ name, description: description || undefined });
      toast.success('Group Created', `"${name}" is ready for student assignment.`);
      setName('');
      setDescription('');
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create group.');
    } finally {
      setCreating(false);
    }
  }

  async function handleAddMember(group: GroupItem) {
    const userId = selectedStudentByGroup[group.id];
    if (!userId) return;
    const hasLeader = group.members.some((m) => m.memberRole === 'LEADER');
    const chosenRole = selectedRoleByGroup[group.id] ?? 'MEMBER';
    if (chosenRole === 'LEADER' && hasLeader) {
      toast.error('Leader Limit Reached', 'This group already has an active leader.');
      return;
    }

    setError(null);
    try {
      await groupService.addMember(group.id, {
        userId,
        memberRole: chosenRole,
      });
      toast.success('Student Assigned', 'Group membership updated.');
      setSelectedStudentByGroup((prev) => ({ ...prev, [group.id]: '' }));
      setSelectedRoleByGroup((prev) => ({ ...prev, [group.id]: 'MEMBER' }));
      await loadData();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to assign student.';
      setError(msg);
      toast.error('Assignment Failed', msg);
    }
  }

  async function handleConfirmRemove() {
    if (!removeTarget) return;
    setRemoving(true);
    try {
      await groupService.removeMember(removeTarget.groupId, removeTarget.userId);
      toast.info('Member Removed', `${removeTarget.fullName} removed from group.`);
      setRemoveTarget(null);
      await loadData();
    } catch (err) {
      toast.error('Error', err instanceof ApiError ? err.message : 'Failed to remove student.');
    } finally {
      setRemoving(false);
    }
  }

  function toggleExpand(groupId: string) {
    setExpandedGroupIds((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  }

  function toggleTableSort(key: GroupSortKey) {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
    setPage(1);
  }

  function renderSortIcon(key: GroupSortKey) {
    if (sortBy !== key) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    return sortOrder === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    );
  }

  function renderAssignBar(group: GroupItem) {
    const hasLeader = group.members.some((m) => m.memberRole === 'LEADER');
    const currentRole =
      hasLeader && selectedRoleByGroup[group.id] === 'LEADER'
        ? 'MEMBER'
        : (selectedRoleByGroup[group.id] ?? 'MEMBER');

    return (
      <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
        <select
          aria-label={`Select student for ${group.name}`}
          value={selectedStudentByGroup[group.id] ?? ''}
          onChange={(e) =>
            setSelectedStudentByGroup((prev) => ({ ...prev, [group.id]: e.target.value }))
          }
          className="min-w-0 flex-1 rounded-[3px] border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          <option value="">Assign student...</option>
          {students
            .filter((s) => !group.members.some((m) => m.user.id === s.id))
            .map((s) => (
              <option key={s.id} value={s.id}>
                {s.fullName} ({s.email})
              </option>
            ))}
        </select>

        <select
          aria-label={`Select role for ${group.name}`}
          value={currentRole}
          onChange={(e) =>
            setSelectedRoleByGroup((prev) => ({
              ...prev,
              [group.id]: e.target.value as 'MEMBER' | 'LEADER',
            }))
          }
          className="rounded-[3px] border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          <option value="MEMBER">MEMBER</option>
          <option value="LEADER" disabled={hasLeader}>
            {hasLeader ? 'LEADER (Assigned)' : 'LEADER'}
          </option>
        </select>

        <Button
          type="button"
          size="sm"
          onClick={() => void handleAddMember(group)}
          disabled={!selectedStudentByGroup[group.id]}
        >
          <UserPlus className="h-3.5 w-3.5" />
          Assign
        </Button>
      </div>
    );
  }

  const activeFiltersCount = (statusFilter ? 1 : 0) + (membershipFilter ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Academic Groups
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Create student groups and manage team membership (max 1 leader per group).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <ViewModeToggle value={viewMode} onChange={setViewMode} />
          <Button type="button" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            New Group
          </Button>
        </div>
      </div>

      {/* Search, Filter Dropdown, Sort Dropdown */}
      <Card className="overflow-visible">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search groups"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                setPage(1);
              }}
              placeholder="Search group or student (min 3 chars)..."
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
                  setMembershipFilter('');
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
                    id="group-status-filter"
                    label="Group Status"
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
                  <Select
                    id="group-membership-filter"
                    label="Membership"
                    value={membershipFilter}
                    onChange={(e) => {
                      setMembershipFilter(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All Groups</option>
                    <option value="WITH_MEMBERS">Has Members</option>
                    <option value="EMPTY">Empty Groups</option>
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
                    id="group-sort-by"
                    label="Sort By"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value as GroupSortKey);
                      setPage(1);
                    }}
                  >
                    <option value="recent">Newest First</option>
                    <option value="name">Group Name</option>
                    <option value="members">Members Count</option>
                    <option value="projects">Projects Count</option>
                    <option value="status">Status</option>
                  </Select>
                  <Select
                    id="group-sort-order"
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
            <SkeletonTable rows={6} cols={5} />
          </Card>
        ) : (
          <SkeletonGrid count={4} layout={viewMode} />
        )
      ) : paginatedGroups.length === 0 ? (
        <Card className="p-6 text-sm text-slate-500 dark:text-slate-400">
          No groups match the current criteria.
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
                  <th className="px-4 py-3">Leader</th>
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
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {paginatedGroups.map((group) => {
                  const isExpanded = Boolean(expandedGroupIds[group.id]);
                  const leader = group.members.find((m) => m.memberRole === 'LEADER');
                  return (
                    <Fragment key={group.id}>
                      <tr className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50">
                        <td className="px-4 py-3">
                          <Tooltip content={isExpanded ? 'Hide students' : 'Show students'} position="top">
                            <button
                              type="button"
                              aria-label={`Toggle students for ${group.name}`}
                              onClick={() => toggleExpand(group.id)}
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
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-300">
                          {leader ? (
                            <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 dark:text-amber-400">
                              <Crown className="h-3.5 w-3.5" />
                              {leader.user.fullName}
                            </span>
                          ) : (
                            <span className="text-xs text-slate-400">None assigned</span>
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-100">
                          {group.members.length}
                        </td>
                        <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                          {group.projects.length}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={group.status === 'ACTIVE' ? 'success' : 'neutral'}>
                            {group.status}
                          </Badge>
                        </td>
                      </tr>

                      {isExpanded && (
                        <tr className="bg-slate-50/80 dark:bg-slate-950/60">
                          <td colSpan={6} className="px-6 py-4">
                            <div className="space-y-3">
                              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                                Enrolled Students ({group.members.length})
                              </p>
                              {group.members.length === 0 ? (
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  No students assigned to this group yet.
                                </p>
                              ) : (
                                <div className="divide-y divide-slate-200 rounded-[3px] border border-slate-200 bg-white dark:divide-slate-800 dark:border-slate-800 dark:bg-slate-900">
                                  {group.members.map((m) => (
                                    <div
                                      key={m.id}
                                      className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 text-xs"
                                    >
                                      <div className="flex items-center gap-2">
                                        <span className="font-medium text-slate-900 dark:text-slate-100">
                                          {m.user.fullName}
                                        </span>
                                        <span className="text-slate-500 dark:text-slate-400">
                                          {m.user.email}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2">
                                        <Badge
                                          variant={
                                            m.memberRole === 'LEADER' ? 'primary' : 'neutral'
                                          }
                                        >
                                          {m.memberRole}
                                        </Badge>
                                        <Tooltip content="Remove student" position="top">
                                          <button
                                            type="button"
                                            aria-label={`Remove ${m.user.fullName}`}
                                            onClick={() =>
                                              setRemoveTarget({
                                                groupId: group.id,
                                                userId: m.user.id,
                                                fullName: m.user.fullName,
                                              })
                                            }
                                            className="rounded-[2px] p-1 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/60"
                                          >
                                            <Trash2 className="h-3.5 w-3.5" />
                                          </button>
                                        </Tooltip>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                              {renderAssignBar(group)}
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
          <div className={viewMode === 'grid' ? 'grid gap-6 lg:grid-cols-2' : 'space-y-4'}>
            {paginatedGroups.map((group) => (
              <Card key={group.id} interactive>
                <CardContent className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                        {group.name}
                      </h3>
                      {group.description && (
                        <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                          {group.description}
                        </p>
                      )}
                    </div>
                    <Badge variant={group.status === 'ACTIVE' ? 'success' : 'neutral'}>
                      {group.status}
                    </Badge>
                  </div>

                  <div>
                    <p className="mb-2 text-xs font-semibold text-slate-500 uppercase dark:text-slate-400">
                      Members ({group.members.length})
                    </p>
                    {group.members.length === 0 ? (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        No students assigned yet.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {group.members.map((m) => (
                          <div
                            key={m.id}
                            className="flex items-center justify-between rounded-[3px] border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-950/60"
                          >
                            <span className="font-medium text-slate-800 dark:text-slate-200">
                              {m.user.fullName}{' '}
                              <span className="font-normal text-slate-500">({m.user.email})</span>
                            </span>
                            <div className="flex items-center gap-2">
                              <Badge variant={m.memberRole === 'LEADER' ? 'primary' : 'neutral'}>
                                {m.memberRole}
                              </Badge>
                              <Tooltip content="Remove student" position="top">
                                <button
                                  type="button"
                                  aria-label={`Remove ${m.user.fullName}`}
                                  onClick={() =>
                                    setRemoveTarget({
                                      groupId: group.id,
                                      userId: m.user.id,
                                      fullName: m.user.fullName,
                                    })
                                  }
                                  className="rounded-[2px] p-1 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/60"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </Tooltip>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {renderAssignBar(group)}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Academic Group"
        description="Groups organize students into collaborative project teams."
      >
        <form onSubmit={handleCreateGroup} className="space-y-4">
          <Input
            id="groupName"
            label="Group Name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Team Alpha - Distributed Systems"
          />
          <Input
            id="groupDescription"
            label="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Course code or project focus"
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={creating}>
              Create Group
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(removeTarget)}
        onClose={() => setRemoveTarget(null)}
        onConfirm={handleConfirmRemove}
        title="Remove Student"
        description={`Remove ${removeTarget?.fullName ?? 'this student'} from the group?`}
        confirmLabel="Remove"
        loading={removing}
      />
    </div>
  );
}
