import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { TaskForm } from '@/features/tasks/TaskForm';
import type { TaskFormInput } from '@/features/tasks/schemas';

const defaultValues: TaskFormInput = {
  title: '',
  description: '',
  status: 'todo',
  priority: 'normal',
  dueDate: '',
};

describe('TaskForm', () => {
  it('shows a validation error and does not submit when the title is empty', async () => {
    const onSubmit = vi.fn();
    render(<TaskForm defaultValues={defaultValues} onSubmit={onSubmit} onCancel={vi.fn()} submitLabel="Create task" />);

    fireEvent.click(screen.getByRole('button', { name: 'Create task' }));

    expect(await screen.findByText('Title is required.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits trimmed, validated values', async () => {
    const onSubmit = vi.fn().mockResolvedValue(true);
    render(<TaskForm defaultValues={defaultValues} onSubmit={onSubmit} onCancel={vi.fn()} submitLabel="Create task" />);

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: '  Ship the board  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create task' }));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(1));
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ title: 'Ship the board' }));
  });

  it('disables the submit button while a save is in flight', async () => {
    let resolveSubmit!: (value: boolean) => void;
    const onSubmit = vi.fn(
      () =>
        new Promise<boolean>((resolve) => {
          resolveSubmit = resolve;
        }),
    );
    render(<TaskForm defaultValues={defaultValues} onSubmit={onSubmit} onCancel={vi.fn()} submitLabel="Create task" />);

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Ship the board' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create task' }));

    const submitButton = await screen.findByRole('button', { name: 'Saving…' });
    expect(submitButton).toBeDisabled();
    expect(onSubmit).toHaveBeenCalledTimes(1);

    // A second click while saving must not fire a duplicate submission.
    fireEvent.click(submitButton);
    expect(onSubmit).toHaveBeenCalledTimes(1);

    resolveSubmit(true);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Create task' })).not.toBeDisabled());
  });

  it('preserves entered values and shows an error when the save fails', async () => {
    const onSubmit = vi.fn().mockResolvedValue(false);
    render(<TaskForm defaultValues={defaultValues} onSubmit={onSubmit} onCancel={vi.fn()} submitLabel="Create task" />);

    fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Ship the board' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create task' }));

    expect(await screen.findByText(/Couldn't save this task/)).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toHaveValue('Ship the board');
  });
});
