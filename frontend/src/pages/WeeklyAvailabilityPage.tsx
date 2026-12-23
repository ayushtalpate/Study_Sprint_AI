import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, Save, Clock, AlertCircle } from 'lucide-react';
import { AppLayout } from '@/layouts/AppLayout';
import { Button, Card, ErrorState, Input, Label, Skeleton } from '@/components/ui';
import { availabilityApi } from '@/services/api';
import { extractErrorMessage } from '@/services/api/client';
import { useToast } from '@/contexts/ToastContext';
import type { DayAvailability, DayOfWeek } from '@/types';

const DAY_LABELS: Record<DayOfWeek, string> = {
  MONDAY: 'Monday',
  TUESDAY: 'Tuesday',
  WEDNESDAY: 'Wednesday',
  THURSDAY: 'Thursday',
  FRIDAY: 'Friday',
  SATURDAY: 'Saturday',
  SUNDAY: 'Sunday',
};

export function WeeklyAvailabilityPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const { data, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['availability'],
    queryFn: availabilityApi.get,
  });

  const [days, setDays] = useState<DayAvailability[]>([]);
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    if (data?.days) {
      setDays(data.days);
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: availabilityApi.update,
    onSuccess: (updated) => {
      queryClient.setQueryData(['availability'], updated);
      toast.success('Weekly availability saved', `${updated.totalWeeklyHours}h across ${updated.activeDaysCount} days.`);
      setValidationError(null);
    },
    onError: (err) => {
      const msg = extractErrorMessage(err);
      setValidationError(msg);
      toast.error('Invalid availability', msg);
    },
  });

  const updateDay = (index: number, patch: Partial<DayAvailability>) => {
    setDays((prev) => prev.map((d, i) => (i === index ? { ...d, ...patch } : d)));
  };

  const addSlot = (dayIdx: number) => {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIdx
          ? {
              ...d,
              slots: [...d.slots, { startTime: '18:00', endTime: '20:00', label: 'Study Session' }],
            }
          : d
      )
    );
  };

  const removeSlot = (dayIdx: number, slotIdx: number) => {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIdx ? { ...d, slots: d.slots.filter((_, si) => si !== slotIdx) } : d
      )
    );
  };

  const updateSlot = (dayIdx: number, slotIdx: number, field: 'startTime' | 'endTime' | 'label', value: string) => {
    setDays((prev) =>
      prev.map((d, i) =>
        i === dayIdx
          ? {
              ...d,
              slots: d.slots.map((s, si) => (si === slotIdx ? { ...s, [field]: value } : s)),
            }
          : d
      )
    );
  };

  const totalWeeklyHours = days.reduce((sum, d) => sum + (d.enabled ? Number(d.maxStudyHours || 0) : 0), 0);

  if (isLoading) {
    return (
      <AppLayout>
        <div className="space-y-4">
          <Skeleton className="h-10 w-64" />
          <Skeleton className="h-96" />
        </div>
      </AppLayout>
    );
  }

  if (isError) {
    return (
      <AppLayout>
        <ErrorState message={extractErrorMessage(error)} onRetry={() => refetch()} />
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Weekly Availability</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Configure your study days, non-overlapping time windows, and break durations. Total:{' '}
              <strong className="text-foreground">{totalWeeklyHours.toFixed(1)}h / week</strong>
            </p>
          </div>
          <Button onClick={() => mutation.mutate(days)} loading={mutation.isPending}>
            <Save className="h-4 w-4" />
            Save Availability
          </Button>
        </div>

        {validationError && (
          <Card className="p-4 border-red-500/40 bg-red-500/5 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-red-500 shrink-0 mt-0.5" />
            <p className="text-sm text-red-600 dark:text-red-400">{validationError}</p>
          </Card>
        )}

        <div className="space-y-4">
          {days.map((day, dayIdx) => (
            <Card key={day.dayOfWeek} className="p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={day.enabled}
                    onChange={(e) => updateDay(dayIdx, { enabled: e.target.checked })}
                    className="h-4 w-4 rounded border-input text-primary focus:ring-primary"
                  />
                  <span className="font-semibold text-base">{DAY_LABELS[day.dayOfWeek]}</span>
                  {!day.enabled && <span className="text-xs text-muted-foreground">(Rest / Unavailable)</span>}
                </label>

                {day.enabled && (
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <Label className="mb-0 text-xs text-muted-foreground">Max Hours</Label>
                      <Input
                        type="number"
                        step="0.5"
                        min="0.5"
                        max="16"
                        value={day.maxStudyHours}
                        onChange={(e) => updateDay(dayIdx, { maxStudyHours: Number(e.target.value) })}
                        className="w-20 h-9"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Label className="mb-0 text-xs text-muted-foreground">Break (min)</Label>
                      <Input
                        type="number"
                        min="0"
                        max="120"
                        value={day.preferredBreakMinutes}
                        onChange={(e) => updateDay(dayIdx, { preferredBreakMinutes: Number(e.target.value) })}
                        className="w-20 h-9"
                      />
                    </div>
                    <Button variant="outline" size="sm" onClick={() => addSlot(dayIdx)}>
                      <Plus className="h-3.5 w-3.5" />
                      Add Slot
                    </Button>
                  </div>
                )}
              </div>

              {day.enabled && (
                <div className="mt-4 space-y-2.5">
                  {day.slots.length === 0 ? (
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" /> No specific time slots set; AI will schedule within your max hours.
                    </p>
                  ) : (
                    day.slots.map((slot, slotIdx) => (
                      <div key={slotIdx} className="flex flex-wrap items-center gap-2 bg-muted/40 p-2.5 rounded-lg">
                        <Input
                          type="time"
                          value={slot.startTime.slice(0, 5)}
                          onChange={(e) => updateSlot(dayIdx, slotIdx, 'startTime', e.target.value)}
                          className="w-32 h-9"
                        />
                        <span className="text-xs text-muted-foreground">to</span>
                        <Input
                          type="time"
                          value={slot.endTime.slice(0, 5)}
                          onChange={(e) => updateSlot(dayIdx, slotIdx, 'endTime', e.target.value)}
                          className="w-32 h-9"
                        />
                        <Input
                          placeholder="Session label (e.g. Evening)"
                          value={slot.label || ''}
                          onChange={(e) => updateSlot(dayIdx, slotIdx, 'label', e.target.value)}
                          className="flex-1 min-w-[140px] h-9"
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeSlot(dayIdx, slotIdx)}
                          aria-label="Remove time slot"
                        >
                          <Trash2 className="h-4 w-4 text-muted-foreground hover:text-destructive" />
                        </Button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
