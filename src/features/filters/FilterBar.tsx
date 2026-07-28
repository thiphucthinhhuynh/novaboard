import { Search, X } from 'lucide-react';

import {
  hasActiveFilters,
  type PriorityFilter,
  type TaskFilters,
} from '@/features/filters/filters';
import { TASK_PRIORITIES } from '@/features/tasks/types';

const PRIORITY_LABELS: Record<PriorityFilter, string> = {
  all: 'All priorities',
  low: 'Low',
  normal: 'Normal',
  high: 'High',
};

interface FilterBarProps {
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
}

export function FilterBar({ filters, onChange }: FilterBarProps) {
  const isActive = hasActiveFilters(filters);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative">
        <label htmlFor="task-search" className="sr-only">
          Search tasks by title
        </label>
        <Search
          className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <input
          id="task-search"
          type="search"
          value={filters.search}
          onChange={(event) => onChange({ ...filters, search: event.target.value })}
          placeholder="Search by title…"
          className="w-48 rounded-lg border border-border-subtle bg-surface py-2 pl-9 pr-8 text-sm text-slate-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-64"
        />
        {filters.search && (
          <button
            type="button"
            onClick={() => onChange({ ...filters, search: '' })}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 transition-colors hover:text-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        )}
      </div>

      <div>
        <label htmlFor="priority-filter" className="sr-only">
          Filter by priority
        </label>
        <select
          id="priority-filter"
          value={filters.priority}
          onChange={(event) =>
            onChange({ ...filters, priority: event.target.value as PriorityFilter })
          }
          className={`rounded-lg border px-3 py-2 text-sm shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            filters.priority !== 'all'
              ? 'border-accent/40 bg-accent/10 text-accent'
              : 'border-border-subtle bg-surface text-slate-900'
          }`}
        >
          {(['all', ...TASK_PRIORITIES] as PriorityFilter[]).map((priority) => (
            <option key={priority} value={priority}>
              {PRIORITY_LABELS[priority]}
            </option>
          ))}
        </select>
      </div>

      {isActive && (
        <button
          type="button"
          onClick={() => onChange({ search: '', priority: 'all' })}
          className="rounded-lg px-2 py-2 text-sm font-medium text-slate-500 transition-colors hover:bg-surface-muted hover:text-slate-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
