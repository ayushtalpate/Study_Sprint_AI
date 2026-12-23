import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { AppLayout } from '@/layouts/AppLayout';
import { Card, ErrorState, ProgressBar, Skeleton } from '@/components/ui';
import { analyticsApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';

export function AnalyticsPage() {
  const overviewQuery = useQuery({ queryKey: ['analytics', 'overview'], queryFn: analyticsApi.overview });
  const subjectsQuery = useQuery({ queryKey: ['analytics', 'subjects'], queryFn: analyticsApi.subjects });
  const weeklyQuery = useQuery({ queryKey: ['analytics', 'weekly'], queryFn: analyticsApi.weekly });

  if (overviewQuery.isLoading || subjectsQuery.isLoading || weeklyQuery.isLoading) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Skeleton className="h-10 w-56" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Skeleton className="h-72" />
            <Skeleton className="h-72" />
          </div>
        </div>
      </AppLayout>
    );
  }

  if (overviewQuery.isError || !overviewQuery.data) {
    return (
      <AppLayout>
        <ErrorState message={extractErrorMessage(overviewQuery.error)} onRetry={() => overviewQuery.refetch()} />
      </AppLayout>
    );
  }

  const overview = overviewQuery.data;
  const subjects = subjectsQuery.data || [];
  const weekly = weeklyQuery.data || [];
  const taskSplitData = [
    { name: 'Completed', value: overview.completedTasks },
    { name: 'Pending', value: overview.pendingTasks },
  ];

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Learning Analytics</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Live performance metrics computed from your PostgreSQL study records.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5">
            <p className="text-xs text-muted-foreground">Overall Completion</p>
            <p className="text-2xl font-bold mt-1">{overview.overallCompletionPercentage}%</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground">Weekly Completion Rate</p>
            <p className="text-2xl font-bold mt-1">{overview.weeklyCompletionRate}%</p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground">Current / Longest Streak</p>
            <p className="text-2xl font-bold mt-1">
              {overview.currentStreak} / {overview.longestStreak}d
            </p>
          </Card>
          <Card className="p-5">
            <p className="text-xs text-muted-foreground">Total Study Time</p>
            <p className="text-2xl font-bold mt-1">{overview.totalStudyHours}h</p>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="p-6">
            <h2 className="text-base font-semibold mb-4">Weekly Study Minutes</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weekly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="weekLabel" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="studyMinutes" name="Minutes" fill="#6366f1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-base font-semibold mb-4">Sprint Completion Trend (%)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={weekly}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="weekLabel" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="completionPercentage" name="Completion %" stroke="#22c55e" fill="#22c55e" fillOpacity={0.18} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6 space-y-4">
            <h2 className="text-base font-semibold">Subject-wise Completion</h2>
            {subjects.length === 0 ? (
              <p className="text-sm text-muted-foreground">Activate a study plan to track subject mastery.</p>
            ) : (
              <div className="space-y-4">
                {subjects.map((sub) => (
                  <div key={sub.subjectName}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="font-medium">{sub.subjectName}</span>
                      <span className="text-xs text-muted-foreground">
                        {sub.completedTasks}/{sub.totalTasks} tasks ({sub.completionPercentage}%)
                      </span>
                    </div>
                    <ProgressBar value={sub.completionPercentage} />
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="p-6">
            <h2 className="text-base font-semibold mb-4">Completed vs Pending</h2>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={taskSplitData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={76} paddingAngle={4}>
                    <Cell fill="#22c55e" />
                    <Cell fill="#6366f1" />
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 text-xs text-muted-foreground">
              <span>Completed: <strong className="text-foreground">{overview.completedTasks}</strong></span>
              <span>Pending: <strong className="text-foreground">{overview.pendingTasks}</strong></span>
            </div>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
