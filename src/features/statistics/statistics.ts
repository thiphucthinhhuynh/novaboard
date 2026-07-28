import { classifyDueDate } from '@/features/tasks/dueDate';
import type { Task } from '@/features/tasks/types';

export interface BoardStats {
  total: number;
  completed: number;
  overdue: number;
}

/**
 * Derives summary counts from the full task collection (not a filtered
 * subset — callers should always pass every task the guest owns).
 * Overdue uses the same classifyDueDate logic as task cards, so a
 * completed task is never counted as overdue.
 */
export function computeBoardStats(tasks: Task[], referenceDate: Date = new Date()): BoardStats {
  let completed = 0;
  let overdue = 0;

  for (const task of tasks) {
    if (task.status === 'done') {
      completed += 1;
    }
    if (classifyDueDate(task.due_date, task.status, referenceDate) === 'overdue') {
      overdue += 1;
    }
  }

  return { total: tasks.length, completed, overdue };
}
