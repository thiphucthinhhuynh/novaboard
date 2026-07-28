import type { PostgrestError } from '@supabase/supabase-js';

import { getSupabaseClient } from '@/lib/supabase/client';
import type { Task, TaskPriority, TaskStatus } from '@/features/tasks/types';

const TASKS_TABLE = 'tasks';

export type TaskErrorKind = 'auth' | 'network' | 'not_found' | 'unknown';

export interface TaskError {
  kind: TaskErrorKind;
  message: string;
}

export type TaskResult<T> = { data: T; error: null } | { data: null; error: TaskError };

function toTaskError(error: PostgrestError | Error | unknown): TaskError {
  if (error && typeof error === 'object' && 'code' in error) {
    const pgError = error as PostgrestError;
    if (pgError.code === 'PGRST116') {
      return { kind: 'not_found', message: 'That task no longer exists.' };
    }
    if (pgError.code === '42501') {
      return { kind: 'auth', message: "You don't have permission to do that." };
    }
    return { kind: 'unknown', message: pgError.message || 'Something went wrong saving your task.' };
  }
  if (error instanceof Error) {
    return { kind: 'network', message: error.message };
  }
  return { kind: 'unknown', message: 'Something went wrong saving your task.' };
}

export interface CreateTaskInput {
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  due_date: string | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

/** Fetches the signed-in guest's tasks. RLS restricts rows to `auth.uid() = user_id`. */
export async function fetchTasks(): Promise<TaskResult<Task[]>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from(TASKS_TABLE).select('*').order('created_at', { ascending: true });
    if (error) {
      return { data: null, error: toTaskError(error) };
    }
    return { data: (data ?? []) as Task[], error: null };
  } catch (error) {
    return { data: null, error: toTaskError(error) };
  }
}

/**
 * Creates a task. `user_id` is intentionally omitted — the column defaults
 * to `auth.uid()` in the database, so ownership can never be spoofed by a
 * caller-provided value.
 */
export async function createTask(input: CreateTaskInput): Promise<TaskResult<Task>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from(TASKS_TABLE).insert(input).select('*').single();
    if (error) {
      return { data: null, error: toTaskError(error) };
    }
    return { data: data as Task, error: null };
  } catch (error) {
    return { data: null, error: toTaskError(error) };
  }
}

export async function updateTask(id: string, patch: UpdateTaskInput): Promise<TaskResult<Task>> {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase.from(TASKS_TABLE).update(patch).eq('id', id).select('*').single();
    if (error) {
      return { data: null, error: toTaskError(error) };
    }
    return { data: data as Task, error: null };
  } catch (error) {
    return { data: null, error: toTaskError(error) };
  }
}

export function updateTaskStatus(id: string, status: TaskStatus): Promise<TaskResult<Task>> {
  return updateTask(id, { status });
}

export async function deleteTask(id: string): Promise<TaskResult<null>> {
  try {
    const supabase = getSupabaseClient();
    const { error } = await supabase.from(TASKS_TABLE).delete().eq('id', id);
    if (error) {
      return { data: null, error: toTaskError(error) };
    }
    return { data: null, error: null };
  } catch (error) {
    return { data: null, error: toTaskError(error) };
  }
}
