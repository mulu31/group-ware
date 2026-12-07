import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Filter,
  RotateCcw,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { dashboardService, type AdminDashboardData } from '../services/dashboardService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Select,
  SkeletonChartsGrid,
  SkeletonTable,
  Tooltip,
} from '../../../components/ui/index.ts';

type AuditSortKey = 'action' | 'entityType' | 'actor' | 'createdAt';
type SortOrder = 'asc' | 'desc';

const ROLE_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ec4899'];
const PLATFORM_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6'];
const ACTION_COLORS = ['#6366f1', '#14b8a6', '#f97316', '#ec4899', '#8b5cf6', '#eab308'];
const PAGE_SIZE = 10;

export function AdminDashboardPage() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filterOpen, setFilterOpen] = useState(false);
  const [actionFilter, setActionFilter] = useState('');
  const [entityFilter, setEntityFilter] = useState('');
  const [sortKey, setSortKey] = useState<AuditSortKey>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    dashboardService
      .getAdminDashboard()
      .then((d) => {
        if (active) setData(d);
      })
      .catch((err) => {
        if (active) setError(err instanceof ApiError ? err.message : 'Failed to load dashboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const roleChartData = useMemo(
    () =>
      (data?.roleDistribution ?? []).map((r) => ({
        name: r.role.replace('_', ' '),
        value: r.count,
      })),
    [data]
  );

  const platformChartData = useMemo(() => {
    if (!data) return [];
    const inactiveUsers = Math.max(0, data.summary.totalUsers - data.summary.activeUsers);
    return [
      { name: 'Total Users', count: data.summary.totalUsers },
      { name: 'Active', count: data.summary.activeUsers },
      { name: 'Inactive', count: inactiveUsers },
      { name: 'Groups', count: data.summary.groupCount },
      { name: 'Projects', count: data.summary.projectCount },
    ];
  }, [data]);

  const auditActionChartData = useMemo(() => {
    if (!data) return [];
    const counts = new Map<string, number>();
    for (const log of data.recentAuditLogs) {
      counts.set(log.action, (counts.get(log.action) ?? 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([action, count]) => ({ action, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [data]);

  const uniqueActions = useMemo(() => {
    if (!data) return [];
    return Array.from(new Set(data.recentAuditLogs.map((l) => l.action))).sort();
  }, [data]);

  const uniqueEntities = useMemo(() => {
    if (!data) return [];
    return Array.from(new Set(data.recentAuditLogs.map((l) => l.entityType))).sort();
  }, [data]);

  const filteredAndSortedLogs = useMemo(() => {
    if (!data) return [];
    const filtered = data.recentAuditLogs.filter((log) => {
      if (actionFilter && log.action !== actionFilter) return false;
      if (entityFilter && log.entityType !== entityFilter) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'action') {
        cmp = a.action.localeCompare(b.action);
      } else if (sortKey === 'entityType') {
        cmp = a.entityType.localeCompare(b.entityType);
      } else if (sortKey === 'actor') {
        const actorA = a.actor?.fullName ?? 'System';
        const actorB = b.actor?.fullName ?? 'System';
        cmp = actorA.localeCompare(actorB);
      } else {
        cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      }
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [data, actionFilter, entityFilter, sortKey, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedLogs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedLogs = filteredAndSortedLogs.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  function toggleSort(key: AuditSortKey) {
    if (sortKey === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortOrder(key === 'createdAt' ? 'desc' : 'asc');
    }
    setPage(1);
  }

  function renderSortIcon(key: AuditSortKey) {
    if (sortKey !== key) return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    return sortOrder === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-indigo-600 dark:text-amber-400" />
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <SkeletonChartsGrid columns={3} />
        <Card className="overflow-hidden">
          <SkeletonTable rows={6} cols={4} />
        </Card>
      </div>
    );
  }
  if (error || !data) {
    return (
      <div
        role="alert"
        className="rounded-[3px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300"
      >
        {error || 'Unable to load dashboard.'}
      </div>
    );
  }

  const activeFiltersCount = (actionFilter ? 1 : 0) + (entityFilter ? 1 : 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          System Administration
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Platform analytics, user distribution, and append-only audit trail.
        </p>
      </div>

      {/* Multicolor Charts */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>User Role Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={roleChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={3}
                >
                  {roleChartData.map((entry, idx) => (
                    <Cell key={entry.name} fill={ROLE_COLORS[idx % ROLE_COLORS.length]} />
                  ))}
                </Pie>
                <RechartsTooltip />
                <Legend verticalAlign="bottom" height={32} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Platform Entities Overview</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={platformChartData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <RechartsTooltip />
                <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                  {platformChartData.map((entry, idx) => (
                    <Cell key={entry.name} fill={PLATFORM_COLORS[idx % PLATFORM_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Audit Actions Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={auditActionChartData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 12, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis dataKey="action" type="category" width={115} tick={{ fontSize: 10 }} />
                <RechartsTooltip />
                <Bar dataKey="count" radius={[0, 2, 2, 0]}>
                  {auditActionChartData.map((entry, idx) => (
                    <Cell key={entry.action} fill={ACTION_COLORS[idx % ACTION_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Audit Log Table */}
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Recent Audit Log</CardTitle>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {filteredAndSortedLogs.length} matching records
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeFiltersCount > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setActionFilter('');
                  setEntityFilter('');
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
        </CardHeader>

        {filterOpen && (
          <div className="grid gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/60">
            <Select
              id="audit-action-filter"
              label="Action"
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Actions</option>
              {uniqueActions.map((act) => (
                <option key={act} value={act}>
                  {act}
                </option>
              ))}
            </Select>
            <Select
              id="audit-entity-filter"
              label="Entity"
              value={entityFilter}
              onChange={(e) => {
                setEntityFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Entities</option>
              {uniqueEntities.map((ent) => (
                <option key={ent} value={ent}>
                  {ent}
                </option>
              ))}
            </Select>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm dark:divide-slate-800">
            <thead className="bg-slate-50 text-xs font-semibold text-slate-600 uppercase dark:bg-slate-900/60 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('action')}
                    className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Action</span>
                    {renderSortIcon('action')}
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('entityType')}
                    className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Entity</span>
                    {renderSortIcon('entityType')}
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('actor')}
                    className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Actor</span>
                    {renderSortIcon('actor')}
                  </button>
                </th>
                <th className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleSort('createdAt')}
                    className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Timestamp</span>
                    {renderSortIcon('createdAt')}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {paginatedLogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No audit log entries match the selected filters.
                  </td>
                </tr>
              ) : (
                paginatedLogs.map((log) => (
                  <tr
                    key={log.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-2.5">
                      <Badge variant="neutral">{log.action}</Badge>
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">
                      {log.entityType}
                    </td>
                    <td className="px-4 py-2.5 text-slate-600 dark:text-slate-400">
                      {log.actor?.fullName ?? 'System'}
                    </td>
                    <td className="px-4 py-2.5 text-xs whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-400">
          <span>
            Page {safePage} of {totalPages}
          </span>
          <div className="flex items-center gap-1.5">
            <Tooltip content="First page" position="top">
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-label="First page"
                disabled={safePage <= 1}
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
                disabled={safePage <= 1}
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
                disabled={safePage >= totalPages}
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
                disabled={safePage >= totalPages}
                onClick={() => setPage(totalPages)}
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </Tooltip>
          </div>
        </div>
      </Card>
    </div>
  );
}
