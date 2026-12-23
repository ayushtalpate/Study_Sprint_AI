import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Play, Pause, Square, Clock, Sparkles } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { Badge, Button, Card, EmptyState, ErrorState, ProgressBar, Skeleton } from '@/components/ui';
import { analyticsApi, sessionApi, taskApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';
import { useToast } from '@/contexts/ToastContext';
import { formatMinutes, formatTimeRange, PRIORITY_STYLES, STATUS_STYLES } from '@/utils';
import type { StudySession, StudyTask, TaskStatus } from '@/types';

export function DailySprintPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const tasksQuery = useQuery({ queryKey: ['tasks', 'today'], queryFn: taskApi.today });
  const overviewQuery = useQuery({ queryKey: ['analytics', 'overview'], queryFn: analyticsApi.overview });

  const [activeSession, setActiveSession] = useState<StudySession | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  useEffect(() => {
    if (!activeSession || activeSession.status !== 'ACTIVE') return;
    const interval = setInterval(() => setElapsedSeconds((s) => s + 1), 1000);
    return () => clearInterval(interval);
  }, [activeSession]);

  const statusMutation = useMutation({
    mutationFn: ({ taskId, status }: { taskId: string; status: TaskStatus }) =>
      taskApi.updateStatus(taskId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', 'today'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['streaks'] });
      toast.success('Task status persisted');
    },
    onError: (err) => toast.error('Failed to update task', extractErrorMessage(err)),
  });

  const startSession = async (task: StudyTask) => {
    try {
      const session = await sessionApi.start(task.id);
      setActiveSession(session);
      setElapsedSeconds(session.durationSeconds || 0);
      queryClient.invalidateQueries({ queryKey: ['tasks', 'today'] });
      toast.info('Focus session started', task.title);
    } catch (err) {
      toast.error('Could not start session', extractErrorMessage(err));
    }
  };

  const pauseSession = async () => {
    if (!activeSession) return;
    try {
      const updated = await sessionApi.pause(activeSession.id);
      setActiveSession(updated);
      setElapsedSeconds(updated.durationSeconds);
    } catch (err) {
      toast.error('Could not pause session', extractErrorMessage(err));
    }
  };

  const resumeSession = async () => {
    if (!activeSession) return;
    try {
      const updated = await sessionApi.resume(activeSession.id);
      setActiveSession(updated);
    } catch (err) {
      toast.error('Could not resume session', extractErrorMessage(err));
    }
  };

  const completeSession = async () => {
    if (!activeSession) return;
    try {
      await sessionApi.complete(activeSession.id);
      setActiveSession(null);
      setElapsedSeconds(0);
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['streaks'] });
      toast.success('Study session logged!');
    } catch (err) {
      toast.error('Could not complete session', extractErrorMessage(err));
    }
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  };

  if (tasksQuery.isLoading) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Skeleton className="h-10 w-56" />
          <Skeleton className="h-48" />
        </div>
      </AppLayout>
    );
  }

  if (tasksQuery.isError) {
    return (
      <AppLayout>
        <ErrorState message={extractErrorMessage(tasksQuery.error)} onRetry={() => tasksQuery.refetch()} />
      </AppLayout>
    );
  }

  const tasks = tasksQuery.data || [];
  const completedCount = tasks.filter((t) => t.status === 'COMPLETED').length;
  const remainingCount = tasks.filter((t) => t.status === 'PENDING' || t.status === 'IN_PROGRESS').length;
  const totalMins = tasks.reduce((sum, t) => sum + t.estimatedMinutes, 0);
  const progressPct = tasks.length === 0 ? 0 : Math.round((completedCount / tasks.length) * 100);

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Daily Study Sprint</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {completedCount} completed • {remainingCount} remaining • {formatMinutes(totalMins)} planned today
            </p>
          </div>
          {overviewQuery.data && (
            <div className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Today's logged time: <strong className="text-foreground">{formatMinutes(overviewQuery.data.todayStudyMinutes)}</strong>
            </div>
          )}
        </div>

        {/* Active Study Timer Bar */}
        {activeSession && (
          <Card className="p-4 border-primary/40 bg-accent/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-primary">Active Focus Session</p>
              <p className="text-sm font-semibold mt-0.5">{activeSession.taskTitle}</p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xl font-bold tabular-nums">{formatTimer(elapsedSeconds)}</span>
              {activeSession.status === 'ACTIVE' ? (
                <Button size="sm" variant="outline" onClick={pauseSession}>
                  <Pause className="h-3.5 w-3.5" />
                  Pause
                </Button>
              ) : (
                <Button size="sm" variant="outline" onClick={resumeSession}>
                  <Play className="h-3.5 w-3.5" />
                  Resume
                </Button>
              )}
              <Button size="sm" variant="success" onClick={completeSession}>
                <Square className="h-3.5 w-3.5" />
                Finish & Log
              </Button>
            </div>
          </Card>
        )}

        <Card className="p-5">
          <div className="flex justify-between text-sm mb-2">
            <span className="font-medium">Sprint Completion</span>
            <span className="font-bold">{progressPct}%</span>
          </div>
          <ProgressBar value={progressPct} />
        </Card>

        {tasks.length === 0 ? (
          <EmptyState
            icon={<Sparkles className="h-6 w-6" />}
            title="No tasks scheduled for today"
            description="Activate a study plan or check your upcoming sprint dates."
            action={
              <Link to="/plans/new">
                <Button>Create a Study Plan</Button>
              </Link>
            }
          />
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => {
              const done = task.status === 'COMPLETED';
              return (
                <Card key={task.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <button
                      onClick={() =>
                        statusMutation.mutate({
                          taskId: task.id,
                          status: done ? 'PENDING' : 'COMPLETED',
                        })
                      }
                      disabled={statusMutation.isPending}
                      aria-label={done ? 'Mark task pending' : 'Mark task completed'}
                      className={`mt-1 h-5 w-5 rounded-md border flex items-center justify-center shrink-0 ${
                        done ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-input hover:border-primary'
                      }`}
                    >
                      {done && <CheckCircle2 className="h-3.5 w-3.5" />}
                    </button>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Link
                          to={`/tasks/${task.id}`}
                          className={`text-base font-semibold hover:text-primary ${
                            done ? 'line-through text-muted-foreground' : ''
                          }`}
                        >
                          {task.title}
                        </Link>
                        <Badge className={STATUS_STYLES[task.status]}>{task.status}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {task.subjectName} • {task.topic} • {formatTimeRange(task.scheduledStartTime, task.scheduledEndTime)} •{' '}
                        {formatMinutes(task.estimatedMinutes)}
                      </p>
                      {task.completionCriteria && (
                        <p className="text-xs text-muted-foreground mt-1.5">
                          <strong className="text-foreground">Done when:</strong> {task.completionCriteria}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Badge className={PRIORITY_STYLES[task.priority]}>{task.priority}</Badge>
                    {!done && (
                      <Button variant="outline" size="sm" onClick={() => startSession(task)}>
                        <Play className="h-3.5 w-3.5" />
                        Start
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant={done ? 'outline' : 'success'}
                      onClick={() =>
                        statusMutation.mutate({
                          taskId: task.id,
                          status: done ? 'PENDING' : 'COMPLETED',
                        })
                      }
                      loading={statusMutation.isPending}
                    >
                      {done ? 'Reopen' : 'Complete'}
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
