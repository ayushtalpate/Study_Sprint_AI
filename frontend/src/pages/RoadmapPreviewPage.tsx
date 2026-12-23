import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { CheckCircle2, Calendar, Clock, RefreshCw, Play, X } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { Badge, Button, Card, ErrorState, Skeleton } from '@/components/ui';
import { studyPlanApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';
import { useToast } from '@/contexts/ToastContext';
import { formatMinutes, PRIORITY_STYLES } from '@/utils';

export function RoadmapPreviewPage() {
  const { planId = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: plan, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['study-plan', planId],
    queryFn: () => studyPlanApi.get(planId),
    enabled: Boolean(planId),
  });

  const activateMutation = useMutation({
    mutationFn: () => studyPlanApi.activate(planId),
    onSuccess: (activated) => {
      queryClient.invalidateQueries({ queryKey: ['study-plans'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      queryClient.invalidateQueries({ queryKey: ['tasks'] });
      toast.success('Plan Activated!', 'Your weekly milestones, sprints, and daily tasks are live.');
      navigate(`/plans/${activated.id}`);
    },
    onError: (err) => toast.error('Activation failed', extractErrorMessage(err)),
  });

  const archiveMutation = useMutation({
    mutationFn: () => studyPlanApi.archive(planId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['study-plans'] });
      toast.info('Draft cancelled');
      navigate('/dashboard');
    },
  });

  if (isLoading) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Skeleton className="h-12 w-72" />
          <Skeleton className="h-64" />
        </div>
      </AppLayout>
    );
  }

  if (isError || !plan) {
    return (
      <AppLayout>
        <ErrorState message={extractErrorMessage(error)} onRetry={() => refetch()} />
      </AppLayout>
    );
  }

  const preview = plan.roadmapPreview;

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 mb-2">
              ROADMAP PREVIEW ({plan.status})
            </Badge>
            <h1 className="text-2xl font-bold tracking-tight">{plan.title}</h1>
            <p className="text-sm text-muted-foreground mt-1">{plan.goal}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => archiveMutation.mutate()} loading={archiveMutation.isPending}>
              <X className="h-4 w-4" />
              Cancel
            </Button>
            <Button variant="outline" size="sm" onClick={() => navigate('/plans/new')}>
              <RefreshCw className="h-4 w-4" />
              Regenerate
            </Button>
            {plan.status === 'DRAFT' && (
              <Button size="sm" onClick={() => activateMutation.mutate()} loading={activateMutation.isPending}>
                <Play className="h-4 w-4" />
                Start This Plan
              </Button>
            )}
          </div>
        </div>

        {/* Summary Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Timeline</p>
            <p className="text-sm font-semibold mt-1 flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-primary" />
              {plan.startDate} → {plan.targetDate}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Total Weeks</p>
            <p className="text-lg font-bold mt-1">{plan.totalWeeks} weeks</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Estimated Effort</p>
            <p className="text-lg font-bold mt-1 flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-primary" />
              {plan.totalEstimatedHours}h
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-muted-foreground">Subjects</p>
            <p className="text-lg font-bold mt-1">{plan.subjects.length}</p>
          </Card>
        </div>

        {/* Overview & Objectives */}
        <Card className="p-6 space-y-4">
          <h2 className="text-base font-semibold">Overview & Learning Objectives</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">{plan.overviewText}</p>
          {plan.objectives.length > 0 && (
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {plan.objectives.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Weekly Milestones & Daily Sprints */}
        {preview?.weeks?.map((week) => (
          <Card key={week.weekNumber} className="p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-3">
              <div>
                <h3 className="font-semibold text-base">
                  Week {week.weekNumber}: {week.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">{week.milestoneSummary}</p>
              </div>
              <div className="text-xs text-muted-foreground">
                {week.startDate} → {week.endDate} • {week.estimatedHours}h
              </div>
            </div>

            <div className="space-y-3">
              {week.dailySprints?.map((sprint) => (
                <div key={sprint.sprintNumber} className="p-4 rounded-xl border border-border bg-muted/20 space-y-2.5">
                  <div className="flex items-center justify-between text-sm font-medium">
                    <span>
                      Sprint #{sprint.sprintNumber}: {sprint.title}
                    </span>
                    <span className="text-xs text-muted-foreground">{sprint.date}</span>
                  </div>
                  <div className="space-y-2">
                    {sprint.tasks?.map((t, ti) => (
                      <div key={ti} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-lg bg-card border border-border">
                        <div>
                          <p className="text-sm font-medium">{t.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {t.subjectName} • {t.topic} • {t.taskType}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {t.scheduledStartTime}-{t.scheduledEndTime} ({formatMinutes(t.estimatedMinutes)})
                          </span>
                          <Badge className={PRIORITY_STYLES[t.priority] || ''}>{t.priority}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </AppLayout>
  );
}
