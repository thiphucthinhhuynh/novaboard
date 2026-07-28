import { describe, expect, it } from 'vitest';

import { groupTasksByStatus, withTaskStatus } from '@/features/tasks/taskBoard';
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

describe('groupTasksByStatus', () => {
  it('buckets tasks into their matching column', () => {
    const tasks = [
      makeTask({ id: '1', status: 'todo' }),
      makeTask({ id: '2', status: 'in_progress' }),
      makeTask({ id: '3', status: 'done' }),
      makeTask({ id: '4', status: 'todo' }),
    ];

    const grouped = groupTasksByStatus(tasks);

    expect(grouped.todo.map((t) => t.id)).toEqual(['1', '4']);
    expect(grouped.in_progress.map((t) => t.id)).toEqual(['2']);
    expect(grouped.in_review).toEqual([]);
    expect(grouped.done.map((t) => t.id)).toEqual(['3']);
  });

  it('preserves the original relative order within a column', () => {
    const tasks = [
      makeTask({ id: 'a', status: 'todo', created_at: '2026-01-01T00:00:00Z' }),
      makeTask({ id: 'b', status: 'todo', created_at: '2026-01-02T00:00:00Z' }),
      makeTask({ id: 'c', status: 'todo', created_at: '2026-01-03T00:00:00Z' }),
    ];

    const grouped = groupTasksByStatus(tasks);

    expect(grouped.todo.map((t) => t.id)).toEqual(['a', 'b', 'c']);
  });

  it('returns an empty array for every column when there are no tasks', () => {
    const grouped = groupTasksByStatus([]);
    expect(grouped).toEqual({ todo: [], in_progress: [], in_review: [], done: [] });
  });
});

describe('withTaskStatus', () => {
  it('updates only the matching task', () => {
    const tasks = [makeTask({ id: '1', status: 'todo' }), makeTask({ id: '2', status: 'todo' })];

    const next = withTaskStatus(tasks, '1', 'done');

    expect(next.find((t) => t.id === '1')?.status).toBe('done');
    expect(next.find((t) => t.id === '2')?.status).toBe('todo');
  });

  it('does not mutate the original array', () => {
    const tasks = [makeTask({ id: '1', status: 'todo' })];
    const next = withTaskStatus(tasks, '1', 'done');

    expect(tasks[0].status).toBe('todo');
    expect(next).not.toBe(tasks);
  });
});
