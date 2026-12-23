import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, Save } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { Badge, Button, Card, ErrorState, Input, Label, Select, Skeleton, Textarea } from '@/components/ui';
import { taskApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';
import { useToast } from '@/contexts/ToastContext';
import { PRIORITY_STYLES, STATUS_STYLES } from '@/utils';
import type { PriorityLevel, TaskStatus } from '@/types';

export function TaskDetailsPage() {
  const { taskId = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const queryClient = useQueryClient();

  const { data: task, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['task', taskId],
    queryFn: () => taskApi.get(taskId),
    enabled: Boolean(taskId),
  });

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [completionCriteria, setCompletionCriteria] = useState('');
  const [priority, setPriority] = useState<PriorityLevel>('MEDIUM');
  const [estimatedMinutes, setEstimatedMinutes] = useState(45);

  useEffect(() => {
    if (!task) return;
    setTitle(task.title);
    setDescription(task.description || '');
    setCompletionCriteria(task.completionCriteria || '');
    setPriority(task.priority);
    setEstimatedMinutes(task.estimatedMinutes);
  }, [task]);

  const statusMutation = useMutation({
    mutationFn: (status: TaskStatus) => taskApi.updateStatus(taskId, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task', taskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks', 'today'] });
      queryClient.invalidateQueries({ queryKey: ['analytics'] });
      toast.success('Task status updated');
    },
    onError: (err) => toast.error('Status update failed', extractErrorMessage(err)),
  });

  const saveMutation = useMutation({
    mutationFn: () =>
      taskApi.update(taskId, {
        title,
        description,
        completionCriteria,
        priority,
        estimatedMinutes: Number(estimatedMinutes),
        scheduledStartTime: task?.scheduledStartTime,
        scheduledEndTime: task?.scheduledEndTime,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['task', taskId] });
      queryClient.invalidateQueries({ queryKey: ['tasks', 'today'] });
      toast.success('Task saved');
    },
    onError: (err) => toast.error('Save failed', extractErrorMessage(err)),
  });

  if (isLoading) {
    return (
      <AppLayout>
        <Skeleton className="h-64 max-w-3xl mx-auto" />
      </AppLayout>
    );
  }

  if (isError || !task) {
    return (
      <AppLayout>
        <ErrorState message={extractErrorMessage(error)} onRetry={() => refetch()} />
      </AppLayout>
    );
  }

  const isCompleted = task.status === 'COMPLETED';

  return (
    <AppLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>

        <Card className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Badge className={STATUS_STYLES[task.status]}>{task.status}</Badge>
              <Badge className={PRIORITY_STYLES[task.priority]}>{task.priority}</Badge>
              <span className="text-xs text-muted-foreground">
                Sprint #{task.sprintNumber} • {task.sprintDate}
              </span>
            </div>
            <Button
              variant={isCompleted ? 'outline' : 'success'}
              size="sm"
              onClick={() => statusMutation.mutate(isCompleted ? 'PENDING' : 'COMPLETED')}
              loading={statusMutation.isPending}
            >
              <CheckCircle2 className="h-4 w-4" />
              {isCompleted ? 'Mark Pending' : 'Mark Completed'}
            </Button>
          </div>

          <div className="text-xs text-muted-foreground">
            Subject: <strong className="text-foreground">{task.subjectName}</strong> • Topic:{' '}
            <strong className="text-foreground">{task.topic}</strong>
          </div>

          <div className="space-y-4">
            <div>
              <Label>Task Title</Label>
              <Input value={title} onChange={(e) => setTitle(e.target.value)} disabled={isCompleted} />
            </div>
            <div>
              <Label>Description</Label>
              <Textarea value={description} onChange={(e) => setDescription(e.target.value)} disabled={isCompleted} />
            </div>
            <div>
              <Label>Completion Criteria</Label>
              <Input
                value={completionCriteria}
                onChange={(e) => setCompletionCriteria(e.target.value)}
                disabled={isCompleted}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Priority</Label>
                <Select value={priority} onChange={(e) => setPriority(e.target.value as PriorityLevel)} disabled={isCompleted}>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="CRITICAL">Critical</option>
                </Select>
              </div>
              <div>
                <Label>Estimated Duration (minutes)</Label>
                <Input
                  type="number"
                  min={5}
                  max={480}
                  value={estimatedMinutes}
                  onChange={(e) => setEstimatedMinutes(Number(e.target.value))}
                  disabled={isCompleted}
                />
              </div>
            </div>
          </div>

          {!isCompleted && (
            <div className="flex justify-end">
              <Button onClick={() => saveMutation.mutate()} loading={saveMutation.isPending}>
                <Save className="h-4 w-4" />
                Save Changes
              </Button>
            </div>
          )}
        </Card>
      </div>
    </AppLayout>
  );
}
