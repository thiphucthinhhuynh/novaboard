import type { ComponentType } from 'react';
import type { DraggableAttributes, DraggableSyntheticListeners } from '@dnd-kit/core';
import { format, parseISO } from 'date-fns';
import {
  AlertTriangle,
  Calendar,
  Clock,
  GripVertical,
  Pencil,
  Trash2,
  type LucideProps,
} from 'lucide-react';

import { classifyDueDate, type DueDateCategory } from '@/features/tasks/dueDate';
import { BOARD_COLUMNS } from '@/features/tasks/taskBoard';
import type { Task, TaskPriority, TaskStatus } from '@/features/tasks/types';

const PRIORITY_STYLES: Record<TaskPriority, { label: string; className: string }> = {
  low: { label: 'Low', className: 'bg-slate-100 text-slate-600' },
  normal: { label: 'Normal', className: 'bg-blue-50 text-blue-700' },
  high: { label: 'High', className: 'bg-red-50 text-red-700' },
};

const DUE_DATE_STYLES: Record<
  Exclude<DueDateCategory, 'none'>,
  { icon: ComponentType<LucideProps>; className: string }
> = {
  overdue: { icon: AlertTriangle, className: 'text-red-600' },
  today: { icon: Clock, className: 'text-amber-600' },
  soon: { icon: Clock, className: 'text-blue-600' },
  upcoming: { icon: Calendar, className: 'text-slate-400' },
  completed: { icon: Calendar, className: 'text-slate-400' },
};

function dueDateLabel(category: Exclude<DueDateCategory, 'none'>, dueDate: string): string {
  const formatted = format(parseISO(dueDate), 'MMM d, yyyy');
  if (category === 'overdue') return `Overdue · ${formatted}`;
  if (category === 'today') return 'Due today';
  return formatted;
}

export interface TaskCardProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  onMove: (status: TaskStatus) => void;
  dragHandleProps?: {
    listeners?: DraggableSyntheticListeners;
    attributes?: DraggableAttributes;
    setActivatorNodeRef?: (element: HTMLElement | null) => void;
  };
  isOverlay?: boolean;
}

export function TaskCard({
  task,
  onEdit,
  onDelete,
  onMove,
  dragHandleProps,
  isOverlay,
}: TaskCardProps) {
  const priority = PRIORITY_STYLES[task.priority];
  const otherColumns = BOARD_COLUMNS.filter((column) => column.status !== task.status);
  const dueDateCategory = classifyDueDate(task.due_date, task.status);
  const dueDateBadge =
    task.due_date && dueDateCategory !== 'none' ? DUE_DATE_STYLES[dueDateCategory] : null;
  const DueDateIcon = dueDateBadge?.icon;

  return (
    <div
      className={`rounded-lg border border-border-subtle bg-surface p-3 shadow-sm ${
        isOverlay ? 'rotate-2 shadow-lg' : ''
      }`}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          ref={dragHandleProps?.setActivatorNodeRef}
          {...dragHandleProps?.listeners}
          {...dragHandleProps?.attributes}
          aria-label={`Drag "${task.title}"`}
          className="mt-0.5 shrink-0 cursor-grab touch-none rounded p-0.5 text-slate-300 transition-colors hover:text-slate-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent active:cursor-grabbing"
        >
          <GripVertical className="size-4" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <h3 className="break-words text-sm font-medium text-slate-900">{task.title}</h3>
          {task.description && (
            <p className="mt-1 line-clamp-2 break-words text-xs text-slate-500">
              {task.description}
            </p>
          )}

          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${priority.className}`}>
              {priority.label}
            </span>
            {task.due_date && dueDateBadge && DueDateIcon && (
              <span
                className={`inline-flex items-center gap-1 text-xs font-medium ${dueDateBadge.className}`}
              >
                <DueDateIcon className="size-3.5" aria-hidden="true" />
                {dueDateLabel(dueDateCategory as Exclude<DueDateCategory, 'none'>, task.due_date)}
              </span>
            )}
          </div>
        </div>
      </div>

      {!isOverlay && (
        <div className="mt-3 flex items-center justify-between gap-2 border-t border-border-subtle pt-2">
          <label className="sr-only" htmlFor={`move-task-${task.id}`}>
            Move &ldquo;{task.title}&rdquo; to another column
          </label>
          <select
            id={`move-task-${task.id}`}
            value=""
            onChange={(event) => {
              const nextStatus = event.target.value as TaskStatus;
              if (nextStatus) {
                onMove(nextStatus);
              }
            }}
            className="rounded-md border border-border-subtle bg-surface px-2 py-1 text-xs text-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <option value="">Move to…</option>
            {otherColumns.map((column) => (
              <option key={column.status} value={column.status}>
                {column.title}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Edit "${task.title}"`}
              className="rounded p-1 text-slate-400 transition-colors hover:bg-surface-muted hover:text-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Pencil className="size-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              aria-label={`Delete "${task.title}"`}
              className="rounded p-1 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <Trash2 className="size-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
