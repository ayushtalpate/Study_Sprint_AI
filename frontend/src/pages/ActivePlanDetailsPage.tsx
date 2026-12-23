import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, CheckCircle2, Calendar, RefreshCw } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { Badge, Button, Card, ConfirmDialog, ErrorState, ProgressBar, Skeleton } from '@/components/ui';
import { studyPlanApi, taskApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';
import { useToast } from '@/contexts/ToastContext';
import { formatMinutes, formatTimeRange, PRIORITY_STYLES, STATUS_STYLES } from '@/utils';
import type { TaskStatus } from '@/types';

export function ActivePlanDetailsPage() {
  const { planId = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [confirmArchive, setConfirmArchive] = useState(false);

  const planQuery = useQuery({
    queryKey: ['study-plan', planId],
    queryFn: () => studyPlanApi.get(planId),
    enabled: Boolean(planId),
  });

  const sprintsQuery = useQuery({
    queryKey: ['study-plan-sprints', planId],
    queryFn: () => studyPlanApi.sprints(planId),
    enabled: Boolean(planId),
  });

  const statusMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      taskApi.updateStatus(taskId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['study-plan', planId] });
      queryClient.invalidateQueries({ queryKey: ['study-plan-sprints', planId] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['streaks'] });
      toast.success('Task updated');
    },
    onError: (err) => toast.error('Update failed', extractErrorMessage(err)),
  });

  const archiveMutation = useMutation({
    mutationFn: () => studyPlanApi.archive(planId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['study-plans'] });
      toast.info('Study plan archived');
      navigate('/dashboard');
    },
    onError: (err) => toast.error('Archive failed', extractErrorMessage(err)),
  });

  if (planQuery.isLoading || sprintsQuery.isLoading) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Skeleton className="h-12 w-72" />
          <Skeleton className="h-64" />
        </div>
      </AppLayout>
    );
  }

  if (planQuery.isError || !planQuery.data) {
    return (
      <AppLayout>
        <ErrorState message={extractErrorMessage(planQuery.error)} onRetry={() => planQuery.refetch()} />
      </AppLayout>
    );
  }

  const plan = planQuery.data;
  const sprints = sprintsQuery.data || [];

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className={STATUS_STYLES[plan.status]}>{plan.status}</Badge>
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {plan.startDate} → {plan.targetDate}
              </span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight">{plan.title}</h1>
            <p className="text-sm text-muted-foreground mt-1">{plan.goal}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate('/reschedule')}>
              <RefreshCw className="h-4 w-4" />
              AI Reschedule
            </Button>
            {plan.status === 'ACTIVE' && (
              <Button variant="outline" size="sm" onClick={() => setConfirmArchive(true)}>
                <Archive className="h-4 w-4" />
                Archive
              </Button>
            )}
          </div>
        </div>

        <Card className="p-5">
          <div className="flex items-center justify-between text-sm mb-2">
            <span className="font-medium">
              Overall Progress ({plan.completedTasks} / {plan.totalTasks} tasks)
            </span>
            <span className="font-bold text-primary">{plan.completionPercentage}%</span>
          </div>
          <ProgressBar value={plan.completionPercentage} />
        </Card>

        <div className="space-y-4">
          {sprints.map((sprint) => (
            <Card key={sprint.id} className="p-5 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-base">
                      Sprint #{sprint.sprintNumber}: {sprint.title}
                    </h3>
                    <Badge className={STATUS_STYLES[sprint.status]}>{sprint.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {sprint.sprintDate} • {sprint.completedTaskCount}/{sprint.tasks.length} completed ({sprint.completionPercentage}%)
                  </p>
                </div>
                <span className="text-xs font-medium text-muted-foreground">{sprint.estimatedHours}h planned</span>
              </div>

              <div className="space-y-2">
                {sprint.tasks.map((task) => {
                  const done = task.status === 'COMPLETED';
                  return (
                    <div
                      key={task.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-3 rounded-xl border border-border bg-muted/20"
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
                          className={`mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 ${
                            done ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-input hover:border-primary'
                          }`}
                        >
                          {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                        </button>
                        <div className="min-w-0">
                          <Link
                            to={`/tasks/${task.id}`}
                            className={`text-sm font-medium hover:text-primary ${
                              done ? 'line-through text-muted-foreground' : ''
                            }`}
                          >
                            {task.title}
                          </Link>
                          <p className="text-xs text-muted-foreground">
                            {task.subjectName} • {task.topic} • {formatTimeRange(task.scheduledStartTime, task.scheduledEndTime)} •{' '}
                            {formatMinutes(task.estimatedMinutes)}
                          </p>
                        </div>
                      </div>
                      <Badge className={PRIORITY_STYLES[task.priority]}>{task.priority}</Badge>
                    </div>
                  );
                })}
              </div>
            </Card>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={confirmArchive}
        title="Archive this study plan?"
        description="Your completed task history and study streak will remain intact, but this plan will no longer appear as active."
        confirmLabel="Archive Plan"
        destructive
        loading={archiveMutation.isPending}
        onConfirm={() => archiveMutation.mutate()}
        onCancel={() => setConfirmArchive(false)}
      />
    </AppLayout>
  );
}
