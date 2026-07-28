import { describe, expect, it } from 'vitest';

import { filterTasks, hasActiveFilters, type TaskFilters } from '@/features/filters/filters';
import { groupTasksByStatus } from '@/features/tasks/taskBoard';
import type { Task } from '@/features/tasks/types';

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: 'id',
    title: 'Task',
    description: null,
    status: 'todo',
    priority: 'normal',
    due_date: null,
    user_id: 'user',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

const tasks: Task[] = [
  makeTask({ id: '1', title: 'Write onboarding docs', priority: 'high', status: 'todo' }),
  makeTask({ id: '2', title: 'Fix login bug', priority: 'high', status: 'in_progress' }),
  makeTask({ id: '3', title: 'Plan sprint review', priority: 'low', status: 'in_review' }),
  makeTask({ id: '4', title: 'Buy coffee', priority: 'normal', status: 'done' }),
];

describe('filterTasks search', () => {
  it('matches titles case-insensitively', () => {
    const result = filterTasks(tasks, { search: 'BUG', priority: 'all' });
    expect(result.map((t) => t.id)).toEqual(['2']);
  });

  it('trims leading and trailing whitespace from the query', () => {
    const result = filterTasks(tasks, { search: '   docs   ', priority: 'all' });
    expect(result.map((t) => t.id)).toEqual(['1']);
  });

  it('returns every task when the search is empty or only whitespace', () => {
    expect(filterTasks(tasks, { search: '', priority: 'all' })).toHaveLength(4);
    expect(filterTasks(tasks, { search: '   ', priority: 'all' })).toHaveLength(4);
  });

  it('does not match against description, only title', () => {
    const withDescription = [
      makeTask({ id: '5', title: 'Something else', description: 'mentions bug here' }),
    ];
    expect(filterTasks(withDescription, { search: 'bug', priority: 'all' })).toEqual([]);
  });
});

describe('filterTasks priority', () => {
  it('filters to a single priority', () => {
    const result = filterTasks(tasks, { search: '', priority: 'high' });
    expect(result.map((t) => t.id).sort()).toEqual(['1', '2']);
  });

  it('returns every task for "all"', () => {
    expect(filterTasks(tasks, { search: '', priority: 'all' })).toHaveLength(4);
  });

  it('does not mutate task priority while filtering', () => {
    filterTasks(tasks, { search: '', priority: 'low' });
    expect(tasks.find((t) => t.id === '3')?.priority).toBe('low');
  });
});

describe('filterTasks combined search + priority', () => {
  it('applies both conditions together', () => {
    const result = filterTasks(tasks, { search: 'bug', priority: 'high' });
    expect(result.map((t) => t.id)).toEqual(['2']);
  });

  it('returns nothing when search matches but priority does not', () => {
    const result = filterTasks(tasks, { search: 'bug', priority: 'low' });
    expect(result).toEqual([]);
  });
});

describe('filterTasks + groupTasksByStatus', () => {
  it('maps filtered tasks into the correct columns', () => {
    const filtered = filterTasks(tasks, { search: '', priority: 'high' });
    const grouped = groupTasksByStatus(filtered);

    expect(grouped.todo.map((t) => t.id)).toEqual(['1']);
    expect(grouped.in_progress.map((t) => t.id)).toEqual(['2']);
    expect(grouped.in_review).toEqual([]);
    expect(grouped.done).toEqual([]);
  });
});

describe('hasActiveFilters', () => {
  it('is false for the default filter state', () => {
    const filters: TaskFilters = { search: '', priority: 'all' };
    expect(hasActiveFilters(filters)).toBe(false);
  });

  it('is false when search is only whitespace and priority is "all"', () => {
    expect(hasActiveFilters({ search: '   ', priority: 'all' })).toBe(false);
  });

  it('is true when a search query is present', () => {
    expect(hasActiveFilters({ search: 'bug', priority: 'all' })).toBe(true);
  });

  it('is true when a priority filter is selected', () => {
    expect(hasActiveFilters({ search: '', priority: 'high' })).toBe(true);
  });
});
