import { format, parseISO } from 'date-fns';
import type { DayActivityItem } from '@/types';
import { cn, formatMinutes } from '@/utils';

export function ContributionHeatmap({ days }: { days: DayActivityItem[] }) {
  // Group into 7-row week columns (Sunday..Saturday)
  const columns: (DayActivityItem | null)[][] = [];
  if (days.length > 0) {
    const firstDate = parseISO(days[0].date);
    const padStart = firstDate.getDay();
    const padded: (DayActivityItem | null)[] = Array(padStart).fill(null).concat(days);
    for (let i = 0; i < padded.length; i += 7) {
      const col = padded.slice(i, i + 7);
      while (col.length < 7) col.push(null);
      columns.push(col);
    }
  }

  return (
    <div className="w-full overflow-x-auto pb-2">
      <div className="inline-flex flex-col gap-2 min-w-max">
        <div className="flex gap-1">
          {columns.map((col, colIdx) => (
            <div key={colIdx} className="flex flex-col gap-1">
              {col.map((cell, rowIdx) => {
                if (!cell) {
                  return <div key={rowIdx} className="h-3 w-3 rounded-[3px] bg-transparent" />;
                }
                const label = `${format(parseISO(cell.date), 'MMM d, yyyy')}: ${cell.completedTasks} task${
                  cell.completedTasks === 1 ? '' : 's'
                }, ${formatMinutes(cell.studyMinutes)}`;
                return (
                  <div
                    key={cell.date}
                    title={label}
                    aria-label={label}
                    className={cn(
                      'h-3 w-3 rounded-[3px] transition-transform hover:scale-125 cursor-default',
                      cell.activityLevel === 0 && 'heat-0',
                      cell.activityLevel === 1 && 'heat-1',
                      cell.activityLevel === 2 && 'heat-2',
                      cell.activityLevel >= 3 && 'heat-3'
                    )}
                  />
                );
              })}
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
          <span>{days.length} days tracked</span>
          <div className="flex items-center gap-1.5">
            <span>Less</span>
            <span className="h-3 w-3 rounded-[3px] heat-0" />
            <span className="h-3 w-3 rounded-[3px] heat-1" />
            <span className="h-3 w-3 rounded-[3px] heat-2" />
            <span className="h-3 w-3 rounded-[3px] heat-3" />
            <span>More</span>
          </div>
        </div>
      </div>
    </div>
  );
}
