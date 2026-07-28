import { differenceInCalendarDays, isValid, parseISO } from 'date-fns';

import type { TaskStatus } from '@/features/tasks/types';

export const DUE_SOON_WINDOW_DAYS = 3;

export type DueDateCategory = 'none' | 'overdue' | 'today' | 'soon' | 'upcoming' | 'completed';

/**
 * Classifies a task's due date relative to `referenceDate` (defaults to
 * now, but always overridable so this stays deterministic in tests).
 *
 * `due_date` is a date-only Postgres `date` column (e.g. "2026-08-15").
 * `parseISO` reads that as local midnight rather than UTC midnight, which
 * is what `new Date(dueDate)` would do — the latter shifts the displayed
 * day backward for any timezone west of UTC.
 */
export function classifyDueDate(
  dueDate: string | null,
  status: TaskStatus,
  referenceDate: Date = new Date(),
): DueDateCategory {
  if (!dueDate) {
    return 'none';
  }

  const parsed = parseISO(dueDate);
  if (!isValid(parsed)) {
    return 'none';
  }

  if (status === 'done') {
    return 'completed';
  }

  const daysUntilDue = differenceInCalendarDays(parsed, referenceDate);

  if (daysUntilDue < 0) return 'overdue';
  if (daysUntilDue === 0) return 'today';
  if (daysUntilDue <= DUE_SOON_WINDOW_DAYS) return 'soon';
  return 'upcoming';
}
