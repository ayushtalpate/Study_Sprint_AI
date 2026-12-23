import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { RefreshCw, Check, X, AlertTriangle, ArrowRight } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { Badge, Button, Card, EmptyState, Select, Textarea } from '@/components/ui';
import { aiApi, studyPlanApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';
import { useToast } from '@/contexts/ToastContext';
import type { ReschedulePreviewResponse } from '@/types';

export function ReschedulePage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const plansQuery = useQuery({ queryKey: ['study-plans'], queryFn: studyPlanApi.list });
  const activePlans = (plansQuery.data || []).filter((p) => p.status === 'ACTIVE');

  const [selectedPlanId, setSelectedPlanId] = useState('');
  const [studentNote, setStudentNote] = useState('');
  const [allowUnavailableDays, setAllowUnavailableDays] = useState(false);
  const [preview, setPreview] = useState<ReschedulePreviewResponse | null>(null);

  useEffect(() => {
    if (!selectedPlanId && activePlans.length > 0) {
      setSelectedPlanId(activePlans[0].id);
    }
  }, [activePlans, selectedPlanId]);

  const proposeMutation = useMutation({
    mutationFn: () => aiApi.proposeReschedule(selectedPlanId, { studentNote, allowUnavailableDays }),
    onSuccess: (res) => {
      setPreview(res);
      toast.info('Reschedule preview ready', 'Review the before/after schedule before accepting.');
    },
    onError: (err) => toast.error('Reschedule failed', extractErrorMessage(err)),
  });

  const acceptMutation = useMutation({
    mutationFn: () => aiApi.acceptReschedule(selectedPlanId, preview!.revisionId),
    onSuccess: (res) => {
      setPreview(res);
      queryClient.invalidateQueries({ queryKey: ['study-plan', selectedPlanId] });
      queryClient.invalidateQueries({ queryKey: ['study-plan-sprints', selectedPlanId] });
      queryClient.invalidateQueries({ queryKey: ['tasks', 'today'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      toast.success('Schedule updated!', 'Overdue tasks have been rescheduled.');
    },
    onError: (err) => toast.error('Could not apply reschedule', extractErrorMessage(err)),
  });

  const rejectMutation = useMutation({
    mutationFn: () => aiApi.rejectReschedule(selectedPlanId, preview!.revisionId),
    onSuccess: () => {
      setPreview(null);
      toast.info('Proposal rejected', 'Your active plan was left unchanged.');
    },
  });

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">AI Missed Task Rescheduler</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Redistribute overdue tasks into remaining study windows without touching completed work.
          </p>
        </div>

        {activePlans.length === 0 ? (
          <EmptyState
            icon={<RefreshCw className="h-6 w-6" />}
            title="No active study plan"
            description="Activate a study plan first before using the AI task rescheduler."
          />
        ) : (
          <Card className="p-6 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Active Study Plan</label>
                <Select value={selectedPlanId} onChange={(e) => setSelectedPlanId(e.target.value)}>
                  {activePlans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title} (Target: {p.targetDate})
                    </option>
                  ))}
                </Select>
              </div>
              <div className="flex items-end">
                <label className="flex items-center gap-2 text-sm text-muted-foreground cursor-pointer pb-2">
                  <input
                    type="checkbox"
                    checked={allowUnavailableDays}
                    onChange={(e) => setAllowUnavailableDays(e.target.checked)}
                    className="h-4 w-4 rounded border-input text-primary"
                  />
                  Allow using disabled weekdays for catch-up
                </label>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1.5">Context for AI (optional)</label>
              <Textarea
                placeholder="e.g. I was sick for 2 days; prioritize Operating Systems over electives."
                value={studentNote}
                onChange={(e) => setStudentNote(e.target.value)}
              />
            </div>

            <div className="flex justify-end">
              <Button onClick={() => proposeMutation.mutate()} loading={proposeMutation.isPending}>
                <RefreshCw className="h-4 w-4" />
                Generate Reschedule Preview
              </Button>
            </div>
          </Card>
        )}

        {preview && (
          <Card className="p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-semibold">Revision #{preview.revisionNumber} Preview</h2>
                  <Badge className={preview.deadlineFeasible ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}>
                    {preview.deadlineFeasible ? 'Feasible' : 'Deadline Infeasible'}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {preview.preservedCompletedTasksCount} completed tasks preserved untouched.
                </p>
              </div>

              {preview.status === 'PROPOSED' && (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => rejectMutation.mutate()} loading={rejectMutation.isPending}>
                    <X className="h-4 w-4" />
                    Reject
                  </Button>
                  {preview.deadlineFeasible && (
                    <Button size="sm" variant="success" onClick={() => acceptMutation.mutate()} loading={acceptMutation.isPending}>
                      <Check className="h-4 w-4" />
                      Accept & Apply
                    </Button>
                  )}
                </div>
              )}
            </div>

            <div className="p-4 rounded-xl bg-muted/50 text-sm leading-relaxed">{preview.explanation}</div>

            {!preview.deadlineFeasible && preview.alternativeSuggestions.length > 0 && (
              <div className="p-4 rounded-xl border border-amber-500/40 bg-amber-500/5 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="h-4 w-4" />
                  Recommended Alternatives
                </div>
                <ul className="list-disc list-inside text-sm space-y-1 text-muted-foreground">
                  {preview.alternativeSuggestions.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {preview.changes.length > 0 && (
              <div className="space-y-2.5">
                <h3 className="text-sm font-semibold">Before → After Schedule</h3>
                {preview.changes.map((c) => (
                  <div key={c.taskId} className="p-3.5 rounded-xl border border-border flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-medium">{c.taskTitle}</p>
                      <p className="text-xs text-muted-foreground">{c.subjectName} • {c.reason}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-medium shrink-0">
                      <span className="text-muted-foreground line-through">{c.beforeDate}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-primary" />
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        {c.afterDate} ({c.afterTime})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        )}
      </div>
    </AppLayout>
  );
}
