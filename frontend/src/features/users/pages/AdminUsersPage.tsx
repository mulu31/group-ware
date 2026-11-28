import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import * as XLSX from 'xlsx';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  FileSpreadsheet,
  Filter,
  KeyRound,
  Pencil,
  Power,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import { userService, type BatchCreateUsersResult } from '../services/userService.ts';
import type { AccountStatus, AuthUser, UserRole } from '../../auth/services/authService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import { useToast } from '../../../contexts/ToastContext.tsx';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  Input,
  Modal,
  Select,
  SkeletonTable,
  Tooltip,
} from '../../../components/ui/index.ts';

type UserSortKey = 'fullName' | 'email' | 'role' | 'status' | 'createdAt';
type SortOrder = 'asc' | 'desc';

const PAGE_LIMIT = 10;

function generateRandom5Digits(): number {
  return Math.floor(10000 + Math.random() * 90000);
}

function buildInitialPassword(fullName: string, role: UserRole, randomDigits: number): string {
  const firstWord = fullName.trim().split(/\s+/)[0] ?? '';
  const cleanFirst = firstWord.toLowerCase().replace(/[^a-z0-9]/g, '') || 'user';
  const roleSlug = role === 'SYSTEM_ADMIN' ? 'admin' : role.toLowerCase();
  const yearShort = String(new Date().getFullYear()).slice(-2);
  return `${cleanFirst}${roleSlug}${randomDigits}@ambo-${yearShort}`;
}

export function AdminUsersPage() {
  const toast = useToast();
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search, filter, sort, pagination
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [filterOpen, setFilterOpen] = useState(false);
  const [roleFilter, setRoleFilter] = useState<UserRole | ''>('');
  const [statusFilter, setStatusFilter] = useState<AccountStatus | ''>('');
  const [sortBy, setSortBy] = useState<UserSortKey>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);

  // Create modal
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'STUDENT' | 'INSTRUCTOR'>('STUDENT');
  const [randomDigits, setRandomDigits] = useState<number>(() => generateRandom5Digits());
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Batch Excel import modal
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchRows, setBatchRows] = useState<
    Array<{ fullName: string; email: string; role: 'STUDENT' | 'INSTRUCTOR' }>
  >([]);
  const [batchParseErrors, setBatchParseErrors] = useState<string[]>([]);
  const [batchResult, setBatchResult] = useState<BatchCreateUsersResult | null>(null);
  const [batchSubmitting, setBatchSubmitting] = useState(false);

  const generatedPassword = buildInitialPassword(fullName, role, randomDigits);

  // Update modal
  const [editTarget, setEditTarget] = useState<AuthUser | null>(null);
  const [editName, setEditName] = useState('');
  const [editRole, setEditRole] = useState<UserRole>('STUDENT');
  const [editStatus, setEditStatus] = useState<AccountStatus>('ACTIVE');
  const [updating, setUpdating] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Confirm dialogs
  const [confirmToggleTarget, setConfirmToggleTarget] = useState<AuthUser | null>(null);
  const [toggling, setToggling] = useState(false);
  const [confirmDeleteTarget, setConfirmDeleteTarget] = useState<AuthUser | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmResetTarget, setConfirmResetTarget] = useState<AuthUser | null>(null);
  const [resetting, setResetting] = useState(false);

  // Debounced search: triggers only when empty or >= 3 characters
  useEffect(() => {
    const trimmed = searchInput.trim();
    if (trimmed.length > 0 && trimmed.length < 3) {
      return;
    }
    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await userService.listUsers({
        role: roleFilter || undefined,
        status: statusFilter || undefined,
        search: debouncedSearch || undefined,
        sortBy,
        sortOrder,
        page,
        limit: PAGE_LIMIT,
      });
      setUsers(data.items);
      setTotalPages(Math.max(1, data.pagination.totalPages));
      setTotalUsers(data.pagination.total);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [roleFilter, statusFilter, debouncedSearch, sortBy, sortOrder, page]);

  useEffect(() => {
    void loadUsers();
  }, [loadUsers]);

  function toggleSort(key: UserSortKey) {
    if (sortBy === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortOrder('asc');
    }
    setPage(1);
  }

  function renderSortIcon(key: UserSortKey) {
    if (sortBy !== key) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    return sortOrder === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    );
  }

  function openCreateModal() {
    setFullName('');
    setEmail('');
    setRole('STUDENT');
    setRandomDigits(generateRandom5Digits());
    setFormError(null);
    setCreateModalOpen(true);
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      await userService.createUser({ fullName, email, password: generatedPassword, role });
      toast.success(
        'User Created',
        `Account for ${fullName} created. Initial password: ${generatedPassword}`
      );
      setFullName('');
      setEmail('');
      setRole('STUDENT');
      setCreateModalOpen(false);
      await loadUsers();
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Failed to create user.');
    } finally {
      setSubmitting(false);
    }
  }

  function openEditModal(user: AuthUser) {
    setEditTarget(user);
    setEditName(user.fullName);
    setEditRole(user.role);
    setEditStatus(user.status);
    setEditError(null);
  }

  async function handleUpdate(e: FormEvent) {
    e.preventDefault();
    if (!editTarget) return;
    setEditError(null);
    setUpdating(true);
    try {
      await userService.updateUser(editTarget.id, {
        fullName: editName,
        role: editRole,
        status: editStatus,
      });
      toast.success('User Updated', `${editName} has been updated.`);
      setEditTarget(null);
      await loadUsers();
    } catch (err) {
      setEditError(err instanceof ApiError ? err.message : 'Failed to update user.');
    } finally {
      setUpdating(false);
    }
  }

  async function handleConfirmToggle() {
    if (!confirmToggleTarget) return;
    const nextStatus: AccountStatus = confirmToggleTarget.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    setToggling(true);
    try {
      await userService.updateUser(confirmToggleTarget.id, { status: nextStatus });
      toast.success(
        `User ${nextStatus === 'ACTIVE' ? 'Activated' : 'Deactivated'}`,
        `${confirmToggleTarget.fullName} is now ${nextStatus}.`
      );
      setConfirmToggleTarget(null);
      await loadUsers();
    } catch (err) {
      toast.error('Update Failed', err instanceof ApiError ? err.message : 'Failed to update status.');
    } finally {
      setToggling(false);
    }
  }

  async function handleConfirmDelete() {
    if (!confirmDeleteTarget) return;
    setDeleting(true);
    try {
      await userService.deleteUser(confirmDeleteTarget.id);
      toast.success('User Deleted', `${confirmDeleteTarget.fullName} has been removed.`);
      setConfirmDeleteTarget(null);
      await loadUsers();
    } catch (err) {
      toast.error('Delete Failed', err instanceof ApiError ? err.message : 'Failed to delete user.');
      setConfirmDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  async function handleConfirmResetPassword() {
    if (!confirmResetTarget) return;
    setResetting(true);
    try {
      const res = await userService.resetPassword(confirmResetTarget.id);
      toast.success(
        'Password Reset',
        `New initial password for ${confirmResetTarget.fullName}: ${res.initialPassword}`
      );
      setConfirmResetTarget(null);
    } catch (err) {
      toast.error('Reset Failed', err instanceof ApiError ? err.message : 'Failed to reset password.');
      setConfirmResetTarget(null);
    } finally {
      setResetting(false);
    }
  }

  function handleDownloadTemplate() {
    const ws = XLSX.utils.json_to_sheet([
      { fullName: 'Abebe Kebede', email: 'abebe.k@ambou.edu.et', role: 'STUDENT' },
      { fullName: 'Tigist Haile', email: 'tigist.h@ambou.edu.et', role: 'INSTRUCTOR' },
    ]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Users');
    XLSX.writeFile(wb, 'groupware_batch_users_template.xlsx');
  }

  async function handleExcelUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBatchResult(null);
    setBatchParseErrors([]);
    setBatchRows([]);

    try {
      const buffer = await file.arrayBuffer();
      const wb = XLSX.read(buffer, { type: 'array' });
      const sheetName = wb.SheetNames[0];
      if (!sheetName) {
        setBatchParseErrors(['Workbook has no sheets.']);
        return;
      }
      const raw = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[sheetName]);
      const valid: Array<{ fullName: string; email: string; role: 'STUDENT' | 'INSTRUCTOR' }> = [];
      const errors: string[] = [];

      raw.forEach((row, idx) => {
        const rowNum = idx + 2;
        const nameVal = String(row.fullName ?? row.name ?? row['Full Name'] ?? '').trim();
        const emailVal = String(row.email ?? row.Email ?? '').trim().toLowerCase();
        const roleRaw = String(row.role ?? row.Role ?? 'STUDENT')
          .trim()
          .toUpperCase();

        if (nameVal.length < 2) {
          errors.push(`Row ${rowNum}: Missing or invalid fullName.`);
          return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
          errors.push(`Row ${rowNum} (${emailVal || 'empty'}): Invalid email address.`);
          return;
        }
        if (roleRaw === 'SYSTEM_ADMIN') {
          errors.push(`Row ${rowNum} (${emailVal}): SYSTEM_ADMIN accounts cannot be batch imported.`);
          return;
        }
        const normalizedRole: 'STUDENT' | 'INSTRUCTOR' =
          roleRaw === 'INSTRUCTOR' ? 'INSTRUCTOR' : 'STUDENT';
        valid.push({ fullName: nameVal, email: emailVal, role: normalizedRole });
      });

      setBatchRows(valid);
      setBatchParseErrors(errors);
    } catch {
      setBatchParseErrors(['Unable to parse file. Please upload a valid .xlsx, .xls, or .csv file.']);
    }
  }

  async function handleBatchImport() {
    if (batchRows.length === 0) return;
    setBatchSubmitting(true);
    try {
      const res = await userService.batchCreateUsers(batchRows);
      setBatchResult(res);
      toast.success(
        'Batch Import Finished',
        `${res.created.length} created, ${res.failed.length} failed.`
      );
      await loadUsers();
    } catch (err) {
      toast.error('Batch Import Failed', err instanceof ApiError ? err.message : 'Import error.');
    } finally {
      setBatchSubmitting(false);
    }
  }

  const activeFiltersCount = (roleFilter ? 1 : 0) + (statusFilter ? 1 : 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            User Management
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Create, batch-import, search, filter, update, activate, and remove accounts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setBatchRows([]);
              setBatchParseErrors([]);
              setBatchResult(null);
              setBatchModalOpen(true);
            }}
          >
            <FileSpreadsheet className="h-4 w-4" />
            Import Excel
          </Button>
          <Button type="button" onClick={openCreateModal}>
            <UserPlus className="h-4 w-4" />
            New User
          </Button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
        >
          {error}
        </div>
      )}

      <Card className="overflow-hidden">
        {/* Toolbar: Debounced Search + Filter Button */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              aria-label="Search users"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search name, email, role, status (min 3 chars)..."
              className="w-full rounded-[3px] border border-slate-300 bg-white py-1.5 pr-3 pl-9 text-sm text-slate-900 transition-colors focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {searchInput.trim().length > 0 && searchInput.trim().length < 3 && (
              <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">
                Enter at least 3 characters to search.
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {activeFiltersCount > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setRoleFilter('');
                  setStatusFilter('');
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
              id="users-role-filter"
              label="Role"
              value={roleFilter}
              onChange={(e) => {
                setRoleFilter(e.target.value as UserRole | '');
                setPage(1);
              }}
            >
              <option value="">All Roles</option>
              <option value="STUDENT">STUDENT</option>
              <option value="INSTRUCTOR">INSTRUCTOR</option>
              <option value="SYSTEM_ADMIN">SYSTEM_ADMIN</option>
            </Select>
            <Select
              id="users-status-filter"
              label="Status"
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as AccountStatus | '');
                setPage(1);
              }}
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="SUSPENDED">SUSPENDED</option>
            </Select>
          </div>
        )}

        {loading ? (
          <SkeletonTable rows={6} cols={5} />
        ) : users.length === 0 ? (
          <div className="p-6 text-sm text-slate-500 dark:text-slate-400">No users found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
              <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase dark:bg-slate-900/60 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('fullName')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Name</span>
                      {renderSortIcon('fullName')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('email')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Email</span>
                      {renderSortIcon('email')}
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('role')}
                      className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                    >
                      <span>Role</span>
                      {renderSortIcon('role')}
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
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-3 font-medium whitespace-nowrap text-slate-900 dark:text-slate-100">
                      {u.fullName}
                    </td>
                    <td className="px-4 py-3 text-slate-600 dark:text-slate-400">{u.email}</td>
                    <td className="px-4 py-3">
                      <Badge variant="neutral">{u.role}</Badge>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={u.status === 'ACTIVE' ? 'success' : 'warning'}>
                        {u.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setConfirmToggleTarget(u)}
                        >
                          <Power className="h-3.5 w-3.5" />
                          {u.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(u)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Update
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setConfirmResetTarget(u)}
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          Reset
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() => setConfirmDeleteTarget(u)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Icon-only Pagination (Start / Previous / Next / Last) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <span>
            Page {page} of {totalPages} • {totalUsers} users
          </span>
          <div className="flex items-center gap-1.5">
            <Tooltip content="First page" position="top">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="First page"
                disabled={page <= 1}
                onClick={() => setPage(1)}
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
            </Tooltip>
            <Tooltip content="Previous page" position="top">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </Tooltip>
            <Tooltip content="Next page" position="top">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Next page"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </Tooltip>
            <Tooltip content="Last page" position="top">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="Last page"
                disabled={page >= totalPages}
                onClick={() => setPage(totalPages)}
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </Tooltip>
          </div>
        </div>
      </Card>

      {/* Create User Modal */}
      <Modal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        title="Create User Account"
        description="Assign an academic role and initial credentials."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          {formError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[3px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <Input
            id="create-user-name"
            label="Full Name"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g., Hanna Alemu"
          />

          <Input
            id="create-user-email"
            label="Email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@ambou.edu.et"
          />

          <Select
            id="create-user-role"
            label="Role"
            value={role}
            onChange={(e) => setRole(e.target.value as 'STUDENT' | 'INSTRUCTOR')}
          >
            <option value="STUDENT">STUDENT</option>
            <option value="INSTRUCTOR">INSTRUCTOR</option>
          </Select>

          <div>
            <Input
              id="create-user-password"
              label="Initial Password (Auto-generated)"
              type="text"
              value={generatedPassword}
              disabled
              readOnly
              className="cursor-not-allowed bg-slate-100 font-mono text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300"
            />
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Pattern: firstName + role + 5-digit code + @ambo-year
            </p>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setCreateModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Create User
            </Button>
          </div>
        </form>
      </Modal>

      {/* Update User Modal */}
      <Modal
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Update User Account"
        description={editTarget ? `Editing ${editTarget.email}` : undefined}
      >
        <form onSubmit={handleUpdate} className="space-y-4">
          {editError && (
            <div
              role="alert"
              className="flex items-center gap-2 rounded-[3px] border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{editError}</span>
            </div>
          )}

          <Input
            id="edit-user-name"
            label="Full Name"
            required
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
          />

          <Select
            id="edit-user-role"
            label="Role"
            value={editRole}
            onChange={(e) => setEditRole(e.target.value as UserRole)}
            disabled={editTarget?.role === 'SYSTEM_ADMIN'}
          >
            <option value="STUDENT">STUDENT</option>
            <option value="INSTRUCTOR">INSTRUCTOR</option>
            {editTarget?.role === 'SYSTEM_ADMIN' && (
              <option value="SYSTEM_ADMIN">SYSTEM_ADMIN</option>
            )}
          </Select>

          <Select
            id="edit-user-status"
            label="Account Status"
            value={editStatus}
            onChange={(e) => setEditStatus(e.target.value as AccountStatus)}
          >
            <option value="ACTIVE">ACTIVE</option>
            <option value="INACTIVE">INACTIVE</option>
            <option value="SUSPENDED">SUSPENDED</option>
          </Select>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setEditTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={updating}>
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Activate / Deactivate Confirmation */}
      <ConfirmDialog
        open={Boolean(confirmToggleTarget)}
        onClose={() => setConfirmToggleTarget(null)}
        onConfirm={handleConfirmToggle}
        title={confirmToggleTarget?.status === 'ACTIVE' ? 'Deactivate User' : 'Activate User'}
        description={
          confirmToggleTarget?.status === 'ACTIVE'
            ? `Are you sure you want to deactivate ${confirmToggleTarget?.fullName}? Their active sessions will be revoked immediately.`
            : `Are you sure you want to reactivate ${confirmToggleTarget?.fullName}?`
        }
        confirmLabel={confirmToggleTarget?.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
        variant={confirmToggleTarget?.status === 'ACTIVE' ? 'danger' : 'primary'}
        loading={toggling}
      />

      {/* Delete User Confirmation */}
      <ConfirmDialog
        open={Boolean(confirmDeleteTarget)}
        onClose={() => setConfirmDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete User"
        description={`Are you sure you want to permanently delete ${confirmDeleteTarget?.fullName ?? 'this user'}? This action cannot be undone.`}
        confirmLabel="Delete User"
        variant="danger"
        loading={deleting}
      />

      {/* Reset Password Confirmation */}
      <ConfirmDialog
        open={Boolean(confirmResetTarget)}
        onClose={() => setConfirmResetTarget(null)}
        onConfirm={handleConfirmResetPassword}
        title="Reset Password"
        description={`Reset ${confirmResetTarget?.fullName ?? 'this user'}'s password to a newly generated initial pattern (firstName + role + 5-digit code + @ambo-year)? Active sessions will be revoked.`}
        confirmLabel="Reset Password"
        variant="primary"
        loading={resetting}
      />

      {/* Batch Excel / CSV Import Modal */}
      <Modal
        open={batchModalOpen}
        onClose={() => setBatchModalOpen(false)}
        title="Batch Import Users (Excel / CSV)"
        description="Upload an Excel (.xlsx, .xls) or CSV file with fullName, email, and role (STUDENT or INSTRUCTOR)."
        maxWidth="xl"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-[3px] border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950/60">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-[3px] bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700">
              <Upload className="h-3.5 w-3.5" />
              <span>Choose Excel / CSV File</span>
              <input
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={(e) => void handleExcelUpload(e)}
                className="sr-only"
              />
            </label>
            <Button type="button" variant="outline" size="sm" onClick={handleDownloadTemplate}>
              <Download className="h-3.5 w-3.5" />
              Download Template
            </Button>
          </div>

          {batchParseErrors.length > 0 && (
            <div className="max-h-32 overflow-y-auto rounded-[3px] border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
              <p className="font-semibold">Row Validation Warnings ({batchParseErrors.length}):</p>
              <ul className="mt-1 list-disc pl-4">
                {batchParseErrors.map((errMsg, i) => (
                  <li key={i}>{errMsg}</li>
                ))}
              </ul>
            </div>
          )}

          {batchRows.length > 0 && !batchResult && (
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Ready to import {batchRows.length} valid user(s):
              </p>
              <div className="max-h-48 overflow-y-auto rounded-[3px] border border-slate-200 dark:border-slate-800">
                <table className="min-w-full divide-y divide-slate-200 text-left text-xs dark:divide-slate-800">
                  <thead className="bg-slate-50 dark:bg-slate-900">
                    <tr>
                      <th className="px-3 py-2">Full Name</th>
                      <th className="px-3 py-2">Email</th>
                      <th className="px-3 py-2">Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {batchRows.map((r, i) => (
                      <tr key={i}>
                        <td className="px-3 py-1.5 font-medium">{r.fullName}</td>
                        <td className="px-3 py-1.5 text-slate-600 dark:text-slate-400">
                          {r.email}
                        </td>
                        <td className="px-3 py-1.5">
                          <Badge variant="neutral">{r.role}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" onClick={() => setBatchModalOpen(false)}>
                  Cancel
                </Button>
                <Button type="button" loading={batchSubmitting} onClick={() => void handleBatchImport()}>
                  Import {batchRows.length} User(s)
                </Button>
              </div>
            </div>
          )}

          {batchResult && (
            <div className="space-y-3">
              <div className="flex flex-wrap gap-3 text-xs">
                <Badge variant="success">Created: {batchResult.created.length}</Badge>
                <Badge variant={batchResult.failed.length > 0 ? 'danger' : 'neutral'}>
                  Failed: {batchResult.failed.length}
                </Badge>
              </div>

              {batchResult.created.length > 0 && (
                <div className="max-h-44 overflow-y-auto rounded-[3px] border border-slate-200 dark:border-slate-800">
                  <table className="min-w-full divide-y divide-slate-200 text-left text-xs dark:divide-slate-800">
                    <thead className="bg-slate-50 dark:bg-slate-900">
                      <tr>
                        <th className="px-3 py-2">Name</th>
                        <th className="px-3 py-2">Email</th>
                        <th className="px-3 py-2">Initial Password</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {batchResult.created.map((u) => (
                        <tr key={u.id}>
                          <td className="px-3 py-1.5 font-medium">{u.fullName}</td>
                          <td className="px-3 py-1.5">{u.email}</td>
                          <td className="px-3 py-1.5 font-mono text-indigo-700 dark:text-amber-300">
                            {u.initialPassword}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {batchResult.failed.length > 0 && (
                <div className="max-h-32 overflow-y-auto rounded-[3px] border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                  {batchResult.failed.map((f, i) => (
                    <p key={i}>
                      Row {f.row} ({f.email}): {f.reason}
                    </p>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
