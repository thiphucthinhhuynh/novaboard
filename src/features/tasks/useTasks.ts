import { useCallback, useEffect, useRef, useState } from 'react';

import {
  createTask as createTaskRequest,
  deleteTask as deleteTaskRequest,
  fetchTasks,
  updateTask as updateTaskRequest,
  updateTaskStatus as updateTaskStatusRequest,
  type CreateTaskInput,
  type UpdateTaskInput,
} from '@/lib/supabase/tasks';
import { withTaskStatus } from '@/features/tasks/taskBoard';
import type { Task, TaskStatus } from '@/features/tasks/types';

export type TasksLoadState = { status: 'loading' } | { status: 'ready' } | { status: 'error'; message: string };

export interface TaskFeedback {
  id: number;
  type: 'success' | 'error';
  message: string;
}

let feedbackId = 0;

export function useTasks() {
  const [loadState, setLoadState] = useState<TasksLoadState>({ status: 'loading' });
  const [tasks, setTasks] = useState<Task[]>([]);
  const [feedback, setFeedback] = useState<TaskFeedback | null>(null);
  const [attempt, setAttempt] = useState(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    // Explicitly reset on mount (not just declared true via useRef) so
    // this survives React StrictMode's dev-only mount→cleanup→mount cycle,
    // which would otherwise leave a stale `false` after the first cleanup.
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const notify = useCallback((type: TaskFeedback['type'], message: string) => {
    feedbackId += 1;
    setFeedback({ id: feedbackId, type, message });
  }, []);

  const dismissFeedback = useCallback(() => setFeedback(null), []);

  // Mirrors useGuestSession's load/retry shape: an effect-local async
  // function guarded by a `cancelled` flag, retriggered by bumping
  // `attempt` rather than calling a memoized fetcher directly.
  useEffect(() => {
    let cancelled = false;

    async function load() {
      const result = await fetchTasks();
      if (cancelled) return;
      if (result.error) {
        setLoadState({ status: 'error', message: result.error.message });
        return;
      }
      setTasks(result.data);
      setLoadState({ status: 'ready' });
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setLoadState({ status: 'loading' });
    setAttempt((current) => current + 1);
  }, []);

  const createTask = useCallback(
    async (input: CreateTaskInput): Promise<boolean> => {
      const result = await createTaskRequest(input);
      if (!mountedRef.current) return false;
      if (result.error) {
        notify('error', `Couldn't create the task — ${result.error.message}`);
        return false;
      }
      setTasks((current) => [...current, result.data]);
      notify('success', `"${result.data.title}" was created.`);
      return true;
    },
    [notify],
  );

  const editTask = useCallback(
    async (id: string, patch: UpdateTaskInput): Promise<boolean> => {
      const result = await updateTaskRequest(id, patch);
      if (!mountedRef.current) return false;
      if (result.error) {
        notify('error', `Couldn't save your changes — ${result.error.message}`);
        return false;
      }
      setTasks((current) => current.map((task) => (task.id === id ? result.data : task)));
      notify('success', `"${result.data.title}" was updated.`);
      return true;
    },
    [notify],
  );

  const removeTask = useCallback(
    async (id: string): Promise<boolean> => {
      const task = tasks.find((item) => item.id === id);
      const result = await deleteTaskRequest(id);
      if (!mountedRef.current) return false;
      if (result.error) {
        notify('error', `Couldn't delete the task — ${result.error.message}`);
        return false;
      }
      setTasks((current) => current.filter((item) => item.id !== id));
      notify('success', task ? `"${task.title}" was deleted.` : 'Task was deleted.');
      return true;
    },
    [notify, tasks],
  );

  const moveTask = useCallback(
    async (id: string, nextStatus: TaskStatus): Promise<void> => {
      const task = tasks.find((item) => item.id === id);
      if (!task || task.status === nextStatus) {
        return;
      }
      const previousStatus = task.status;

      setTasks((current) => withTaskStatus(current, id, nextStatus));

      const result = await updateTaskStatusRequest(id, nextStatus);
      if (!mountedRef.current) return;
      if (result.error) {
        setTasks((current) => withTaskStatus(current, id, previousStatus));
        notify('error', `Couldn't move "${task.title}" — ${result.error.message}`);
      }
    },
    [notify, tasks],
  );

  return {
    loadState,
    tasks,
    feedback,
    dismissFeedback,
    reload,
    createTask,
    editTask,
    removeTask,
    moveTask,
  };
}
