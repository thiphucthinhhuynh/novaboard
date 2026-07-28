import { describe, expect, it } from 'vitest';

import { classifyDueDate } from '@/features/tasks/dueDate';

// Fixed reference "now" so classification never depends on the real clock.
const REFERENCE = new Date(2026, 6, 15); // Wed Jul 15, 2026, local midnight

describe('classifyDueDate', () => {
  it('returns "none" when there is no due date', () => {
    expect(classifyDueDate(null, 'todo', REFERENCE)).toBe('none');
  });

  it('returns "none" for an invalid date string rather than throwing', () => {
    expect(classifyDueDate('not-a-date', 'todo', REFERENCE)).toBe('none');
  });

  it('classifies a past date as overdue when the task is not done', () => {
    expect(classifyDueDate('2026-07-10', 'todo', REFERENCE)).toBe('overdue');
    expect(classifyDueDate('2026-07-10', 'in_progress', REFERENCE)).toBe('overdue');
  });

  it('classifies the current calendar date as due today', () => {
    // A naive `new Date('2026-07-15')` parses date-only strings as UTC
    // midnight, which shifts to the previous local calendar day west of
    // UTC — classifyDueDate must use local-midnight parsing so this still
    // reads as "today" rather than "overdue".
    expect(classifyDueDate('2026-07-15', 'todo', REFERENCE)).toBe('today');
  });

  it('classifies a date within the next 3 days as due soon', () => {
    expect(classifyDueDate('2026-07-16', 'todo', REFERENCE)).toBe('soon');
    expect(classifyDueDate('2026-07-18', 'todo', REFERENCE)).toBe('soon');
  });

  it('classifies a date beyond the due-soon window as upcoming', () => {
    expect(classifyDueDate('2026-07-19', 'todo', REFERENCE)).toBe('upcoming');
    expect(classifyDueDate('2026-12-25', 'todo', REFERENCE)).toBe('upcoming');
  });

  it('classifies a done task as completed regardless of how overdue it is', () => {
    expect(classifyDueDate('2020-01-01', 'done', REFERENCE)).toBe('completed');
  });

  it('classifies a done task as completed even when due today or in the future', () => {
    expect(classifyDueDate('2026-07-15', 'done', REFERENCE)).toBe('completed');
    expect(classifyDueDate('2026-12-25', 'done', REFERENCE)).toBe('completed');
  });
});
