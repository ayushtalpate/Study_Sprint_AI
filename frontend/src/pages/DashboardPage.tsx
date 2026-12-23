import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Sparkles,
  Flame,
  CheckCircle2,
  Clock,
  ArrowRight,
  Calendar,
  AlertCircle,
  Trophy,
} from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  ProgressBar,
  ProgressRing,
  Skeleton,
} from '@/components/ui';
import { ContributionHeatmap } from '@/components/ContributionHeatmap';
import { analyticsApi, studyPlanApi, taskApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { formatMinutes, formatTimeRange, PRIORITY_STYLES, STATUS_STYLES } from '@/utils';
import type { StudyTask, TaskStatus } from '@/types';

export function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const overviewQuery = useQuery({ queryKey: ['analytics', 'overview'], queryFn: analyticsApi.overview });
  const plansQuery = useQuery({ queryKey: ['study-plans'], queryFn: studyPlanApi.list });
  const todayTasksQuery = useQuery({ queryKey: ['tasks', 'today'], queryFn: taskApi.today });
  const calendarQuery = useQuery({ queryKey: ['analytics', 'calendar', 180], queryFn: () => analyticsApi.calendar(180) });

  const statusMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      taskApi.updateStatus(taskId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', 'today'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['streaks'] });
      toast.success('Progress saved');
    },
    onError: (err) => toast.error('Could not update task', extractErrorMessage(err)),
  });

  const isLoading = overviewQuery.isLoading || plansQuery.isLoading;

  if (isLoading) {
    return (
      <AppLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
            <Skeleton className="h-28" />
          </div>
          <Skeleton className="h-64" />
        </div>
      </AppLayout>
    );
  }

  if (overviewQuery.isError) {
    return (
      <AppLayout>
        <ErrorState message={extractErrorMessage(overviewQuery.error)} onRetry={() => overviewQuery.refetch()} />
      </AppLayout>
    );
  }

  const plans = plansQuery.data || [];
  const overview = overviewQuery.data!;
  const todayTasks = todayTasksQuery.data || [];
  const activePlan = plans.find((p) => p.status === 'ACTIVE');
  const draftPlan = plans.find((p) => p.status === 'DRAFT');

  // New student onboarding welcome state
  if (plans.length === 0) {
    return (
      <AppLayout>
        <div className="max-w-2xl mx-auto py-12">
          <EmptyState
            icon={<Sparkles className="h-6 w-6" />}
            title="Welcome to StudySprint AI"
            description="Your personalized learning journey starts here. Configure your education profile, weekly availability, and let Google Gemini build your daily study sprints."
            action={
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button size="lg" onClick={() => navigate('/plans/new')}>
                  Create Your First Study Plan
                  <ArrowRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="lg" onClick={() => navigate('/availability')}>
                  Set Weekly Availability
                </Button>
              </div>
            }
          />
        </div>
      </AppLayout>
    );
  }

  const todayTotal = todayTasks.length;
  const todayDone = todayTasks.filter((t) => t.status === 'COMPLETED').length;
  const todayPct = todayTotal === 0 ? 0 : Math.round((todayDone / todayTotal) * 100);

  return (
    <AppLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Welcome back, {user?.fullName?.split(' ')[0]}</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {activePlan ? `Active Plan: ${activePlan.title}` : 'Plan Smarter. Study Consistently. Achieve More.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {overview.overdueTasks > 0 && (
              <Button variant="outline" size="sm" onClick={() => navigate('/reschedule')} className="border-amber-500/40 text-amber-600 dark:text-amber-400">
                <AlertCircle className="h-4 w-4" />
                {overview.overdueTasks} Overdue — Reschedule
              </Button>
            )}
            <Button size="sm" onClick={() => navigate('/plans/new')}>
              <Sparkles className="h-4 w-4" />
              New Study Plan
            </Button>
          </div>
        </div>

        {/* Draft Plan Banner */}
        {draftPlan && !activePlan && (
          <Card className="p-4 border-primary/40 bg-accent/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold">You have a draft roadmap ready to activate: {draftPlan.title}</p>
              <p className="text-xs text-muted-foreground">Preview the weekly milestones and start your daily sprints.</p>
            </div>
            <Button size="sm" onClick={() => navigate(`/plans/${draftPlan.id}/preview`)}>
              Preview & Activate
            </Button>
          </Card>
        )}

        {/* Top KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Current Streak</p>
              <p className="text-2xl font-bold mt-1">{overview.currentStreak} days</p>
              <p className="text-xs text-muted-foreground mt-1">Longest: {overview.longestStreak} days</p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <Flame className="h-5 w-5" />
            </div>
          </Card>

          <Card className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Today's Tasks</p>
              <p className="text-2xl font-bold mt-1">
                {todayDone} / {todayTotal}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{todayPct}% complete today</p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </Card>

          <Card className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Total Study Hours</p>
              <p className="text-2xl font-bold mt-1">{overview.totalStudyHours}h</p>
              <p className="text-xs text-muted-foreground mt-1">{overview.totalActiveDays} active days</p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
          </Card>

          <Card className="p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Overall Mastery</p>
              <p className="text-2xl font-bold mt-1">{overview.overallCompletionPercentage}%</p>
              <p className="text-xs text-muted-foreground mt-1">
                {overview.completedTasks} / {overview.totalTasks} tasks
              </p>
            </div>
            <div className="h-11 w-11 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <Trophy className="h-5 w-5" />
            </div>
          </Card>
        </div>

        {/* Today's Sprint & Progress Ring */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold">Today's Study Sprint</h2>
                <p className="text-xs text-muted-foreground">Complete tasks to keep your streak alive</p>
              </div>
              <Link to="/sprints/today" className="text-xs font-medium text-primary hover:underline flex items-center gap-1">
                Open Sprint View <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {todayTasks.length === 0 ? (
              <div className="py-8 text-center text-sm text-muted-foreground">
                No tasks scheduled for today. Check your{' '}
                {activePlan ? (
                  <Link to={`/plans/${activePlan.id}`} className="text-primary hover:underline">
                    active plan roadmap
                  </Link>
                ) : (
                  'study plans'
                )}
                .
              </div>
            ) : (
              <div className="space-y-3">
                {todayTasks.slice(0, 6).map((task: StudyTask) => {
                  const done = task.status === 'COMPLETED';
                  return (
                    <div
                      key={task.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-border hover:bg-muted/40 transition-colors"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <button
                          onClick={() =>
                            statusMutation.mutate({
                              taskId: task.id,
                              status: done ? 'PENDING' : 'COMPLETED',
                            })
                          }
                          disabled={statusMutation.isPending}
                          aria-label={done ? 'Mark pending' : 'Mark completed'}
                          className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                            done
                              ? 'bg-emerald-600 border-emerald-600 text-white'
                              : 'border-input hover:border-primary'
                          }`}
                        >
                          {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                        </button>
                        <div className="min-w-0">
                          <Link
                            to={`/tasks/${task.id}`}
                            className={`text-sm font-medium hover:text-primary block truncate ${
                              done ? 'line-through text-muted-foreground' : 'text-foreground'
                            }`}
                          >
                            {task.title}
                          </Link>
                          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <span>{task.subjectName}</span>
                            <span>•</span>
                            <span>{formatMinutes(task.estimatedMinutes)}</span>
                            <span>•</span>
                            <span>{formatTimeRange(task.scheduledStartTime, task.scheduledEndTime)}</span>
                          </div>
                        </div>
                      </div>
                      <Badge className={PRIORITY_STYLES[task.priority]}>{task.priority}</Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card className="p-6 flex flex-col justify-between">
            <div>
              <h2 className="text-base font-semibold">Daily & Weekly Progress</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Live completion metrics</p>
            </div>

            <div className="my-6 flex items-center justify-center">
              <ProgressRing value={todayPct} size={136} strokeWidth={11} sublabel="Today" />
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Weekly Completion</span>
                  <span className="font-semibold">{overview.weeklyCompletionRate}%</span>
                </div>
                <ProgressBar value={overview.weeklyCompletionRate} />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-muted-foreground">Overall Plan Progress</span>
                  <span className="font-semibold">{overview.overallCompletionPercentage}%</span>
                </div>
                <ProgressBar value={overview.overallCompletionPercentage} barClassName="bg-emerald-500" />
              </div>
            </div>
          </Card>
        </div>

        {/* Contribution Heatmap */}
        {calendarQuery.data && (
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-semibold">Study Activity Calendar</h2>
                <p className="text-xs text-muted-foreground">Every completed task & study session counts</p>
              </div>
              <Link to="/streaks" className="text-xs font-medium text-primary hover:underline">
                Full Year View
              </Link>
            </div>
            <ContributionHeatmap days={calendarQuery.data.days} />
          </Card>
        )}

        {/* Study Plans List */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold">Your Study Plans</h2>
            <Button variant="outline" size="sm" onClick={() => navigate('/plans/new')}>
              Create Plan
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {plans.map((plan) => (
              <div
                key={plan.id}
                className="p-4 rounded-xl border border-border flex flex-col justify-between gap-3 hover:border-primary/40 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-semibold text-sm truncate">{plan.title}</h3>
                    <Badge className={STATUS_STYLES[plan.status]}>{plan.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{plan.goal}</p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {plan.startDate} → {plan.targetDate}
                    </span>
                    <span>{plan.completionPercentage}%</span>
                  </div>
                  <ProgressBar value={plan.completionPercentage} />
                  <div className="flex justify-end pt-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        navigate(plan.status === 'DRAFT' ? `/plans/${plan.id}/preview` : `/plans/${plan.id}`)
                      }
                    >
                      {plan.status === 'DRAFT' ? 'Preview & Activate' : 'View Roadmap'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </AppLayout>
  );
}
