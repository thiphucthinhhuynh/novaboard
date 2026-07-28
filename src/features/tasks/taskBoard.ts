import { TASK_STATUSES, type Task, type TaskStatus } from '@/features/tasks/types';

export interface BoardColumn {
  status: TaskStatus;
  title: string;
}

export const BOARD_COLUMNS: BoardColumn[] = [
  { status: 'todo', title: 'To Do' },
  { status: 'in_progress', title: 'In Progress' },
  { status: 'in_review', title: 'In Review' },
  { status: 'done', title: 'Done' },
];

export type TasksByColumn = Record<TaskStatus, Task[]>;

/** Groups tasks by column, preserving each task's relative order (insertion/created_at order). */
export function groupTasksByStatus(tasks: Task[]): TasksByColumn {
  const grouped = TASK_STATUSES.reduce((acc, status) => {
    acc[status] = [];
    return acc;
  }, {} as TasksByColumn);

  for (const task of tasks) {
    grouped[task.status].push(task);
  }

  return grouped;
}

/** Returns a new array with the given task's status replaced, or the same array if nothing changed. */
export function withTaskStatus(tasks: Task[], taskId: string, status: TaskStatus): Task[] {
  return tasks.map((task) => (task.id === taskId ? { ...task, status } : task));
}
