import { useQuery } from '@tanstack/react-query';
import { Flame, Trophy, CheckCircle2, Clock } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { Card, ErrorState, Skeleton } from '@/components/ui';
import { ContributionHeatmap } from '@/components/ContributionHeatmap';
import { analyticsApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';
import { formatMinutes } from '@/utils';

export function StreakCalendarPage() {
  const calendarQuery = useQuery({
    queryKey: ['analytics', 'calendar', 365],
    queryFn: () => analyticsApi.calendar(365),
  });

  if (calendarQuery.isLoading) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-64" />
        </div>
      </AppLayout>
    );
  }

  if (calendarQuery.isError || !calendarQuery.data) {
    return (
      <AppLayout>
        <ErrorState message={extractErrorMessage(calendarQuery.error)} onRetry={() => calendarQuery.refetch()} />
      </AppLayout>
    );
  }

  const data = calendarQuery.data;

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Study Streak & Activity Calendar</h1>
          <p className="text-sm text-muted-foreground mt-1">
            A day qualifies as active when you complete at least 1 task or log 25+ minutes of focused study.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Current Streak</p>
              <p className="text-2xl font-bold mt-1">{data.currentStreak} days</p>
            </div>
            <Flame className="h-6 w-6 text-amber-500" />
          </Card>
          <Card className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Longest Streak</p>
              <p className="text-2xl font-bold mt-1">{data.longestStreak} days</p>
            </div>
            <Trophy className="h-6 w-6 text-indigo-500" />
          </Card>
          <Card className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Total Completed Tasks</p>
              <p className="text-2xl font-bold mt-1">{data.totalCompletedTasks}</p>
            </div>
            <CheckCircle2 className="h-6 w-6 text-emerald-500" />
          </Card>
          <Card className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground">Total Study Hours</p>
              <p className="text-2xl font-bold mt-1">{data.totalStudyHours}h</p>
            </div>
            <Clock className="h-6 w-6 text-primary" />
          </Card>
        </div>

        <Card className="p-6">
          <h2 className="text-base font-semibold mb-4">Yearly Contribution Heatmap</h2>
          <ContributionHeatmap days={data.days} />
        </Card>

        <Card className="p-6">
          <h2 className="text-base font-semibold mb-4">Monthly Activity Summary</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="pb-2.5 font-medium">Month</th>
                  <th className="pb-2.5 font-medium">Active Days</th>
                  <th className="pb-2.5 font-medium">Tasks Completed</th>
                  <th className="pb-2.5 font-medium">Study Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {data.monthlySummaries.slice(-6).reverse().map((m) => (
                  <tr key={m.month}>
                    <td className="py-2.5 font-medium">{m.month}</td>
                    <td className="py-2.5">{m.activeDays}</td>
                    <td className="py-2.5">{m.completedTasks}</td>
                    <td className="py-2.5">{formatMinutes(m.studyMinutes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
