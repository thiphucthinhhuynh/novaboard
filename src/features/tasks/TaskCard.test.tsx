import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { TaskCard } from '@/features/tasks/TaskCard';
import type { Task } from '@/features/tasks/types';

// TaskCard classifies due dates against the real clock, so fix "now" to
// keep this deterministic instead of relying on the date staying in the past.
const REFERENCE = new Date(2026, 6, 15); // Wed Jul 15, 2026, local midnight

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(REFERENCE);
});

afterEach(() => {
  vi.useRealTimers();
});

function makeTask(overrides: Partial<Task>): Task {
  return {
    id: 'id',
    title: 'Ship the release',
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

const noop = () => {};

describe('TaskCard due-date badge', () => {
  it('shows an overdue label for a past due date on a task that is not done', () => {
    render(
      <TaskCard
        task={makeTask({ status: 'todo', due_date: '2020-01-01' })}
        onEdit={noop}
        onDelete={noop}
        onMove={noop}
      />,
    );
    expect(screen.getByText(/Overdue/)).toBeInTheDocument();
  });

  it('never shows an overdue label for a completed task, even with a stale due date', () => {
    render(
      <TaskCard
        task={makeTask({ status: 'done', due_date: '2020-01-01' })}
        onEdit={noop}
        onDelete={noop}
        onMove={noop}
      />,
    );
    expect(screen.queryByText(/Overdue/)).not.toBeInTheDocument();
  });

  it('renders nothing extra when there is no due date', () => {
    render(
      <TaskCard task={makeTask({ due_date: null })} onEdit={noop} onDelete={noop} onMove={noop} />,
    );
    expect(screen.queryByText(/Overdue/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Due/)).not.toBeInTheDocument();
  });
});
