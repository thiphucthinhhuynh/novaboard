import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { FilterBar } from '@/features/filters/FilterBar';
import type { TaskFilters } from '@/features/filters/filters';

describe('FilterBar', () => {
  it('reports search input changes via onChange', () => {
    const onChange = vi.fn();
    const filters: TaskFilters = { search: '', priority: 'all' };
    render(<FilterBar filters={filters} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Search tasks by title'), { target: { value: 'bug' } });

    expect(onChange).toHaveBeenCalledWith({ search: 'bug', priority: 'all' });
  });

  it('reports priority selection via onChange and is reachable by its accessible label', () => {
    const onChange = vi.fn();
    const filters: TaskFilters = { search: '', priority: 'all' };
    render(<FilterBar filters={filters} onChange={onChange} />);

    fireEvent.change(screen.getByLabelText('Filter by priority'), { target: { value: 'high' } });

    expect(onChange).toHaveBeenCalledWith({ search: '', priority: 'high' });
  });

  it('shows a clear button for the search field only when it has a value, and clears just the search text', () => {
    const onChange = vi.fn();
    const filters: TaskFilters = { search: 'bug', priority: 'high' };
    render(<FilterBar filters={filters} onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));

    expect(onChange).toHaveBeenCalledWith({ search: '', priority: 'high' });
  });

  it('does not render a search clear button when the search field is empty', () => {
    render(<FilterBar filters={{ search: '', priority: 'all' }} onChange={vi.fn()} />);
    expect(screen.queryByRole('button', { name: 'Clear search' })).not.toBeInTheDocument();
  });

  it('only shows "Clear filters" when a filter is active, and it resets both fields', () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <FilterBar filters={{ search: '', priority: 'all' }} onChange={onChange} />,
    );
    expect(screen.queryByRole('button', { name: 'Clear filters' })).not.toBeInTheDocument();

    rerender(<FilterBar filters={{ search: 'bug', priority: 'high' }} onChange={onChange} />);
    fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));

    expect(onChange).toHaveBeenCalledWith({ search: '', priority: 'all' });
  });
});
