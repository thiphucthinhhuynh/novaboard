import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Task } from '@/features/tasks/types';
import { useTasks } from '@/features/tasks/useTasks';

const { fetchTasks, updateTaskStatus } = vi.hoisted(() => ({
  fetchTasks: vi.fn(),
  updateTaskStatus: vi.fn(),
}));

vi.mock('@/lib/supabase/tasks', () => ({
  fetchTasks,
  updateTaskStatus,
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
}));

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: 'task-1',
    title: 'Write tests',
    description: null,
    status: 'todo',
    priority: 'normal',
    due_date: null,
    user_id: 'user-1',
    created_at: '2026-01-01T00:00:00Z',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

beforeEach(() => {
  fetchTasks.mockReset();
  updateTaskStatus.mockReset();
});

describe('useTasks loading', () => {
  it('starts loading and transitions to ready with fetched tasks', async () => {
    const tasks = [makeTask({ id: '1' }), makeTask({ id: '2' })];
    fetchTasks.mockResolvedValue({ data: tasks, error: null });

    const { result } = renderHook(() => useTasks());

    expect(result.current.loadState).toEqual({ status: 'loading' });

    await waitFor(() => expect(result.current.loadState).toEqual({ status: 'ready' }));
    expect(result.current.tasks).toHaveLength(2);
  });

  it('transitions to ready with an empty list when there are no tasks', async () => {
    fetchTasks.mockResolvedValue({ data: [], error: null });

    const { result } = renderHook(() => useTasks());

    await waitFor(() => expect(result.current.loadState).toEqual({ status: 'ready' }));
    expect(result.current.tasks).toEqual([]);
  });

  it('surfaces a query failure as an error state', async () => {
    fetchTasks.mockResolvedValue({ data: null, error: { kind: 'unknown', message: 'Connection lost' } });

    const { result } = renderHook(() => useTasks());

    await waitFor(() => expect(result.current.loadState.status).toBe('error'));
    if (result.current.loadState.status === 'error') {
      expect(result.current.loadState.message).toBe('Connection lost');
    }
  });
});

describe('useTasks moveTask optimistic rollback', () => {
  it('applies the new status immediately and rolls back when the update fails', async () => {
    const task = makeTask({ id: '1', status: 'todo' });
    fetchTasks.mockResolvedValue({ data: [task], error: null });
    let resolveUpdate!: (value: { data: null; error: { kind: string; message: string } }) => void;
    updateTaskStatus.mockReturnValue(
      new Promise((resolve) => {
        resolveUpdate = resolve;
      }),
    );

    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.loadState).toEqual({ status: 'ready' }));

    act(() => {
      void result.current.moveTask('1', 'done');
    });

    // Optimistic update applied before the request resolves.
    await waitFor(() => expect(result.current.tasks[0].status).toBe('done'));

    await act(async () => {
      resolveUpdate({ data: null, error: { kind: 'unknown', message: 'Network error' } });
      await Promise.resolve();
    });

    await waitFor(() => expect(result.current.tasks[0].status).toBe('todo'));
    expect(result.current.feedback?.type).toBe('error');
  });

  it('keeps the new status when the update succeeds', async () => {
    const task = makeTask({ id: '1', status: 'todo' });
    fetchTasks.mockResolvedValue({ data: [task], error: null });
    updateTaskStatus.mockResolvedValue({ data: { ...task, status: 'done' }, error: null });

    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.loadState).toEqual({ status: 'ready' }));

    await act(async () => {
      await result.current.moveTask('1', 'done');
    });

    expect(result.current.tasks[0].status).toBe('done');
    expect(result.current.feedback).toBeNull();
  });

  it('does not call the update request when dropped back in the same column', async () => {
    const task = makeTask({ id: '1', status: 'todo' });
    fetchTasks.mockResolvedValue({ data: [task], error: null });

    const { result } = renderHook(() => useTasks());
    await waitFor(() => expect(result.current.loadState).toEqual({ status: 'ready' }));

    await act(async () => {
      await result.current.moveTask('1', 'todo');
    });

    expect(updateTaskStatus).not.toHaveBeenCalled();
  });
});
