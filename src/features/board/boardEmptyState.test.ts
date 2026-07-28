import { describe, expect, it } from 'vitest';

import { getBoardEmptyState } from '@/features/board/boardEmptyState';

describe('getBoardEmptyState', () => {
  it('returns "no-tasks" when the guest has no tasks at all', () => {
    expect(getBoardEmptyState(0, 0)).toBe('no-tasks');
  });

  it('returns "no-results" when tasks exist but none match the active filters', () => {
    expect(getBoardEmptyState(5, 0)).toBe('no-results');
  });

  it('returns "none" when at least one task is visible', () => {
    expect(getBoardEmptyState(5, 2)).toBe('none');
  });

  it('returns "none" when every task is visible (no filters active)', () => {
    expect(getBoardEmptyState(3, 3)).toBe('none');
  });
});
