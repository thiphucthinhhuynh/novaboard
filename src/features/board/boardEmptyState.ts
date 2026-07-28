export type BoardEmptyState = 'none' | 'no-tasks' | 'no-results';

/**
 * Decides which empty state (if any) the board should show, keeping the
 * genuinely-empty-board case distinct from filters/search matching
 * nothing in an otherwise non-empty board.
 */
export function getBoardEmptyState(totalCount: number, visibleCount: number): BoardEmptyState {
  if (totalCount === 0) return 'no-tasks';
  if (visibleCount === 0) return 'no-results';
  return 'none';
}
