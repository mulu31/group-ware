import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Filter,
  Info,
  RotateCcw,
} from 'lucide-react';
import { dashboardService, type StudentDashboardData } from '../services/dashboardService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  PaginationBar,
  Select,
  SkeletonChartsGrid,
  SkeletonTable,
  Tooltip,
} from '../../../components/ui/index.ts';

type ActivitySortKey = 'actor' | 'eventType' | 'createdAt';
type SortOrder = 'asc' | 'desc';

const SUMMARY_COLORS = ['#4f46e5', '#f59e0b', '#10b981', '#06b6d4'];
const LEADERBOARD_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ec4899', '#06b6d4', '#8b5cf6'];
const PIE_COLORS = ['#f59e0b', '#10b981', '#ef4444', '#6366f1'];
const PAGE_SIZE = 10;

export function StudentDashboardPage() {
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filterOpen, setFilterOpen] = useState(false);
  const [eventTypeFilter, setEventTypeFilter] = useState('');
  const [actorFilter, setActorFilter] = useState('');
  const [sortKey, setSortKey] = useState<ActivitySortKey>('createdAt');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    dashboardService
      .getStudentDashboard()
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

  const summaryChartData = useMemo(() => {
    if (!data) return [];
    return [
      { name: 'Groups', count: data.groups.length },
      { name: 'Pending', count: data.proposalStats.pending },
      { name: 'Approved', count: data.proposalStats.approved },
      { name: 'Marks', count: data.publishedAssessments.length },
    ];
  }, [data]);

  const chartData = useMemo(
    () =>
      (data?.leaderboard ?? []).map((item) => ({
        name: item.fullName,
        percentage: Number(item.contributionPercentage),
      })),
    [data]
  );

  const proposalPieData = useMemo(() => {
    if (!data) return [];
    return [
      { name: 'Pending', value: data.proposalStats.pending },
      { name: 'Approved', value: data.proposalStats.approved },
      { name: 'Rejected', value: data.proposalStats.rejected },
      { name: 'Conflicted', value: data.proposalStats.conflicted },
    ].filter((d) => d.value > 0);
  }, [data]);

  const uniqueEventTypes = useMemo(() => {
    if (!data) return [];
    return Array.from(new Set(data.recentActivity.map((a) => a.eventType))).sort();
  }, [data]);

  const uniqueActors = useMemo(() => {
    if (!data) return [];
    return Array.from(new Set(data.recentActivity.map((a) => a.actor.fullName))).sort();
  }, [data]);

  const filteredAndSortedActivity = useMemo(() => {
    if (!data) return [];
    const filtered = data.recentActivity.filter((act) => {
      if (eventTypeFilter && act.eventType !== eventTypeFilter) return false;
      if (actorFilter && act.actor.fullName !== actorFilter) return false;
      return true;
    });

    return [...filtered].sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'actor') cmp = a.actor.fullName.localeCompare(b.actor.fullName);
      else if (sortKey === 'eventType') cmp = a.eventType.localeCompare(b.eventType);
      else cmp = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return sortOrder === 'asc' ? cmp : -cmp;
    });
  }, [data, eventTypeFilter, actorFilter, sortKey, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSortedActivity.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedActivity = filteredAndSortedActivity.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  function toggleSort(key: ActivitySortKey) {
    if (sortKey === key) {
      setSortOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortOrder(key === 'createdAt' ? 'desc' : 'asc');
    }
    setPage(1);
  }

  function renderSortIcon(key: ActivitySortKey) {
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
          <SkeletonTable rows={6} cols={3} />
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

  const activeFiltersCount = (eventTypeFilter ? 1 : 0) + (actorFilter ? 1 : 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Student Live Team Portal
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Real-time collaboration status, proposal activity, and validated contribution share.
        </p>
      </div>

      {/* Multi-color Charts */}
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Portal Activity Summary</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summaryChartData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.2} />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <RechartsTooltip />
                <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                  {summaryChartData.map((entry, idx) => (
                    <Cell key={entry.name} fill={SUMMARY_COLORS[idx % SUMMARY_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <div>
              <CardTitle>Validated Contribution Leaderboard</CardTitle>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Instructor-validated eligible shares.
              </p>
            </div>
            <Tooltip content="Weighted sum of ELIGIBLE contributions divided by total group score">
              <Info className="h-4 w-4 text-slate-400" />
            </Tooltip>
          </CardHeader>
          <CardContent className="h-64">
            {chartData.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No group contribution data yet.
              </p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis unit="%" tick={{ fontSize: 11 }} />
                  <RechartsTooltip />
                  <Bar dataKey="percentage" radius={[2, 2, 0, 0]}>
                    {chartData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={LEADERBOARD_COLORS[idx % LEADERBOARD_COLORS.length]}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Proposal Outcomes</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {proposalPieData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                No proposals yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={proposalPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={3}
                  >
                    {proposalPieData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                  <Legend verticalAlign="bottom" height={32} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Team Activity Table (Admin Audit Log Style) */}
      <Card className="overflow-hidden">
        <CardHeader className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <CardTitle>Recent Team Activity</CardTitle>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {filteredAndSortedActivity.length} recorded events
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {activeFiltersCount > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setEventTypeFilter('');
                  setActorFilter('');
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
            <Link
              to="/student/groups"
              className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              View Groups &rarr;
            </Link>
          </div>
        </CardHeader>

        {filterOpen && (
          <div className="grid gap-3 border-b border-slate-200 bg-slate-50 px-5 py-3 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-900/60">
            <Select
              id="student-activity-event-filter"
              label="Event Type"
              value={eventTypeFilter}
              onChange={(e) => {
                setEventTypeFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Events</option>
              {uniqueEventTypes.map((ev) => (
                <option key={ev} value={ev}>
                  {ev}
                </option>
              ))}
            </Select>
            <Select
              id="student-activity-actor-filter"
              label="Team Member"
              value={actorFilter}
              onChange={(e) => {
                setActorFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="">All Members</option>
              {uniqueActors.map((actor) => (
                <option key={actor} value={actor}>
                  {actor}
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
                    onClick={() => toggleSort('eventType')}
                    className="inline-flex items-center gap-1.5 uppercase hover:text-slate-900 dark:hover:text-white"
                  >
                    <span>Event</span>
                    {renderSortIcon('eventType')}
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
              {paginatedActivity.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-6 text-center text-sm text-slate-500 dark:text-slate-400"
                  >
                    No recent activity recorded.
                  </td>
                </tr>
              ) : (
                paginatedActivity.map((act) => (
                  <tr
                    key={act.id}
                    className="transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-2.5">
                      <Badge variant="neutral">{act.eventType}</Badge>
                    </td>
                    <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                      {act.actor.fullName}
                    </td>
                    <td className="px-4 py-2.5 text-xs whitespace-nowrap text-slate-500 dark:text-slate-400">
                      {new Date(act.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <PaginationBar
          page={safePage}
          totalPages={totalPages}
          totalItems={filteredAndSortedActivity.length}
          itemLabel="events"
          onPageChange={setPage}
        />
      </Card>
    </div>
  );
}
