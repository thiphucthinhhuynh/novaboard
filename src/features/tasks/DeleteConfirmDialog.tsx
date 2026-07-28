import { useState } from 'react';

import { Dialog } from '@/components/Dialog';
import type { Task } from '@/features/tasks/types';

interface DeleteConfirmDialogProps {
  task: Task;
  onCancel: () => void;
  onConfirm: (id: string) => Promise<boolean>;
}

export function DeleteConfirmDialog({ task, onCancel, onConfirm }: DeleteConfirmDialogProps) {
  const [isDeleting, setIsDeleting] = useState(false);

  async function handleConfirm() {
    setIsDeleting(true);
    const succeeded = await onConfirm(task.id);
    if (!succeeded) {
      setIsDeleting(false);
    }
  }

  return (
    <Dialog titleId="delete-task-dialog-title" title="Delete task" onClose={onCancel}>
      <p className="text-sm text-slate-600">
        Delete <span className="font-medium text-slate-900">&ldquo;{task.title}&rdquo;</span>? This can&apos;t be
        undone.
      </p>
      <div className="mt-6 flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-border-subtle px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          disabled={isDeleting}
          className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
        >
          {isDeleting ? 'Deleting…' : 'Delete task'}
        </button>
      </div>
    </Dialog>
  );
}
