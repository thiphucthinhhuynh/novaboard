import type { Task, TaskPriority } from '@/features/tasks/types';

export type PriorityFilter = 'all' | TaskPriority;

export interface TaskFilters {
  search: string;
  priority: PriorityFilter;
}

export const DEFAULT_FILTERS: TaskFilters = { search: '', priority: 'all' };

export function hasActiveFilters(filters: TaskFilters): boolean {
  return filters.search.trim() !== '' || filters.priority !== 'all';
}

/** Client-side only: filters an already-fetched task collection by title (case-insensitive) and priority. */
export function filterTasks(tasks: Task[], filters: TaskFilters): Task[] {
  const query = filters.search.trim().toLowerCase();

  return tasks.filter((task) => {
    const matchesSearch = query === '' || task.title.toLowerCase().includes(query);
    const matchesPriority = filters.priority === 'all' || task.priority === filters.priority;
    return matchesSearch && matchesPriority;
  });
}
