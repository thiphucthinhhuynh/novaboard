import { describe, expect, it } from 'vitest';

import { computeBoardStats } from '@/features/statistics/statistics';
import type { Task } from '@/features/tasks/types';

const REFERENCE = new Date(2026, 6, 15); // Wed Jul 15, 2026, local midnight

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

describe('computeBoardStats', () => {
  it('returns zeros for an empty collection', () => {
    expect(computeBoardStats([], REFERENCE)).toEqual({ total: 0, completed: 0, overdue: 0 });
  });

  it('counts total as every task regardless of status', () => {
    const tasks = [
      makeTask({ id: '1', status: 'todo' }),
      makeTask({ id: '2', status: 'in_progress' }),
      makeTask({ id: '3', status: 'done' }),
    ];
    expect(computeBoardStats(tasks, REFERENCE).total).toBe(3);
  });

  it('counts completed as tasks with status done', () => {
    const tasks = [
      makeTask({ id: '1', status: 'done' }),
      makeTask({ id: '2', status: 'done' }),
      makeTask({ id: '3', status: 'todo' }),
    ];
    expect(computeBoardStats(tasks, REFERENCE).completed).toBe(2);
  });

  it('counts overdue tasks that are not done', () => {
    const tasks = [
      makeTask({ id: '1', status: 'todo', due_date: '2026-07-01' }),
      makeTask({ id: '2', status: 'in_progress', due_date: '2026-07-10' }),
      makeTask({ id: '3', status: 'todo', due_date: '2026-12-25' }),
    ];
    expect(computeBoardStats(tasks, REFERENCE).overdue).toBe(2);
  });

  it('never counts a completed task as overdue, even with a stale due date', () => {
    const tasks = [makeTask({ id: '1', status: 'done', due_date: '2020-01-01' })];
    expect(computeBoardStats(tasks, REFERENCE).overdue).toBe(0);
  });

  it('ignores tasks with no due date when counting overdue', () => {
    const tasks = [makeTask({ id: '1', status: 'todo', due_date: null })];
    expect(computeBoardStats(tasks, REFERENCE).overdue).toBe(0);
  });
});
