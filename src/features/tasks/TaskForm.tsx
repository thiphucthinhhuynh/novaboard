import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { taskFormSchema, type TaskFormInput, type TaskFormValues } from '@/features/tasks/schemas';
import { BOARD_COLUMNS } from '@/features/tasks/taskBoard';
import { TASK_PRIORITIES } from '@/features/tasks/types';

const PRIORITY_LABELS: Record<(typeof TASK_PRIORITIES)[number], string> = {
  low: 'Low',
  normal: 'Normal',
  high: 'High',
};

interface TaskFormProps {
  defaultValues: TaskFormInput;
  onSubmit: (values: TaskFormValues) => Promise<boolean>;
  onCancel: () => void;
  submitLabel: string;
}

export function TaskForm({ defaultValues, onSubmit, onCancel, submitLabel }: TaskFormProps) {
  const [submitError, setSubmitError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TaskFormInput, unknown, TaskFormValues>({
    resolver: zodResolver(taskFormSchema),
    defaultValues,
  });

  async function onValid(values: TaskFormValues) {
    setSubmitError(null);
    const succeeded = await onSubmit(values);
    if (!succeeded) {
      setSubmitError("Couldn't save this task. Your entered values are preserved — please try again.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onValid)} noValidate className="space-y-4">
      <div>
        <label htmlFor="task-title" className="block text-sm font-medium text-slate-700">
          Title
        </label>
        <input
          id="task-title"
          type="text"
          autoComplete="off"
          aria-invalid={errors.title ? 'true' : 'false'}
          aria-describedby={errors.title ? 'task-title-error' : undefined}
          className="mt-1 block w-full rounded-lg border border-border-subtle px-3 py-2 text-sm text-slate-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          {...register('title')}
        />
        {errors.title && (
          <p id="task-title-error" role="alert" className="mt-1 text-sm text-red-600">
            {errors.title.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="task-description" className="block text-sm font-medium text-slate-700">
          Description <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id="task-description"
          rows={3}
          aria-invalid={errors.description ? 'true' : 'false'}
          aria-describedby={errors.description ? 'task-description-error' : undefined}
          className="mt-1 block w-full rounded-lg border border-border-subtle px-3 py-2 text-sm text-slate-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          {...register('description')}
        />
        {errors.description && (
          <p id="task-description-error" role="alert" className="mt-1 text-sm text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="task-status" className="block text-sm font-medium text-slate-700">
            Status
          </label>
          <select
            id="task-status"
            className="mt-1 block w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-slate-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            {...register('status')}
          >
            {BOARD_COLUMNS.map((column) => (
              <option key={column.status} value={column.status}>
                {column.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="task-priority" className="block text-sm font-medium text-slate-700">
            Priority
          </label>
          <select
            id="task-priority"
            className="mt-1 block w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-slate-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            {...register('priority')}
          >
            {TASK_PRIORITIES.map((priority) => (
              <option key={priority} value={priority}>
                {PRIORITY_LABELS[priority]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="task-due-date" className="block text-sm font-medium text-slate-700">
          Due date <span className="font-normal text-slate-400">(optional)</span>
        </label>
        <input
          id="task-due-date"
          type="date"
          aria-invalid={errors.dueDate ? 'true' : 'false'}
          aria-describedby={errors.dueDate ? 'task-due-date-error' : undefined}
          className="mt-1 block w-full rounded-lg border border-border-subtle px-3 py-2 text-sm text-slate-900 shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          {...register('dueDate')}
        />
        {errors.dueDate && (
          <p id="task-due-date-error" role="alert" className="mt-1 text-sm text-red-600">
            {errors.dueDate.message}
          </p>
        )}
      </div>

      {submitError && (
        <p role="alert" className="text-sm text-red-600">
          {submitError}
        </p>
      )}

      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-border-subtle px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {isSubmitting ? 'Saving…' : submitLabel}
        </button>
      </div>
    </form>
  );
}
