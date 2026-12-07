import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { History } from 'lucide-react';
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
import { dashboardService, type InstructorDashboardData } from '../services/dashboardService.ts';
import { ApiError } from '../../../services/apiClient.ts';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  SkeletonChartsGrid,
} from '../../../components/ui/index.ts';

const SUMMARY_COLORS = ['#4f46e5', '#10b981', '#06b6d4', '#f59e0b'];
const PROPOSAL_COLORS = ['#f59e0b', '#10b981', '#ef4444', '#8b5cf6'];
const GROUP_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#06b6d4', '#ec4899', '#8b5cf6'];

export function InstructorDashboardPage() {
  const [data, setData] = useState<InstructorDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    dashboardService
      .getInstructorDashboard()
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
      { name: 'Groups', count: data.summary.groupCount },
      { name: 'Projects', count: data.summary.projectCount },
      { name: 'Assignments', count: data.summary.assignmentCount },
      { name: 'Pending Reviews', count: data.summary.pendingReviewCount },
    ];
  }, [data]);

  const proposalChartData = useMemo(() => {
    if (!data) return [];
    return [
      { name: 'Pending', value: data.proposalStats.pending },
      { name: 'Approved', value: data.proposalStats.approved },
      { name: 'Rejected', value: data.proposalStats.rejected },
      { name: 'Conflicted', value: data.proposalStats.conflicted },
    ].filter((item) => item.value > 0);
  }, [data]);

  if (loading) {
    return <SkeletonChartsGrid columns={2} />;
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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
            Instructor Oversight Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Monitor group participation, proposal governance, pending reviews, and validated scores.
          </p>
        </div>
        <Link
          to="/instructor/changelog"
          className="inline-flex items-center gap-2 rounded-[3px] border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <History className="h-4 w-4" />
          Track Student Change Log
        </Link>
      </div>

      {/* Multi-color Charts */}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Academic Activity &amp; Oversight Overview</CardTitle>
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
          <CardHeader>
            <CardTitle>Proposal Governance Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="h-64">
            {proposalChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-slate-500 dark:text-slate-400">
                No proposals recorded yet.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={proposalChartData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={48}
                    outerRadius={78}
                    paddingAngle={3}
                  >
                    {proposalChartData.map((entry, idx) => (
                      <Cell key={entry.name} fill={PROPOSAL_COLORS[idx % PROPOSAL_COLORS.length]} />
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

      <Card>
        <CardHeader>
          <CardTitle>Group Validated Contribution Comparison</CardTitle>
        </CardHeader>
        <CardContent>
          {data.groupComparisons.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400">No group data yet.</p>
          ) : (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.groupComparisons}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis dataKey="groupName" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <RechartsTooltip />
                  <Bar dataKey="validatedScore" radius={[2, 2, 0, 0]}>
                    {data.groupComparisons.map((entry, idx) => (
                      <Cell key={entry.groupId} fill={GROUP_COLORS[idx % GROUP_COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
