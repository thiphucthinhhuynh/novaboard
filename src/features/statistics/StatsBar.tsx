import { AlertTriangle, CheckCircle2, ListChecks } from 'lucide-react';

import type { BoardStats } from '@/features/statistics/statistics';

interface StatsBarProps {
  stats: BoardStats;
}

export function StatsBar({ stats }: StatsBarProps) {
  return (
    <div
      aria-label="Board summary"
      className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500"
    >
      <span className="inline-flex items-center gap-1.5">
        <ListChecks className="size-3.5 text-slate-400" aria-hidden="true" />
        {stats.total} total
      </span>
      <span className="inline-flex items-center gap-1.5">
        <CheckCircle2 className="size-3.5 text-emerald-500" aria-hidden="true" />
        {stats.completed} completed
      </span>
      <span className="inline-flex items-center gap-1.5">
        <AlertTriangle className="size-3.5 text-red-500" aria-hidden="true" />
        {stats.overdue} overdue
      </span>
    </div>
  );
}
