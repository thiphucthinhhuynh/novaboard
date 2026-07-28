import { useDroppable } from '@dnd-kit/core';
import { Plus } from 'lucide-react';

import { DraggableTaskCard } from '@/features/board/DraggableTaskCard';
import type { BoardColumn } from '@/features/tasks/taskBoard';
import type { Task, TaskStatus } from '@/features/tasks/types';

interface ColumnProps {
  column: BoardColumn;
  tasks: Task[];
  hasActiveFilters: boolean;
  onAddTask: (status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
  onDeleteTask: (task: Task) => void;
  onMoveTask: (task: Task, status: TaskStatus) => void;
}

export function Column({
  column,
  tasks,
  hasActiveFilters,
  onAddTask,
  onEditTask,
  onDeleteTask,
  onMoveTask,
}: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({ id: column.status });

  return (
    <div className="flex w-72 shrink-0 flex-col rounded-xl bg-surface-muted sm:w-80">
      <div className="flex items-center justify-between px-3 pt-3">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-semibold text-slate-700">{column.title}</h2>
          <span className="rounded-full bg-surface px-2 py-0.5 text-xs font-medium text-slate-500">
            {tasks.length}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onAddTask(column.status)}
          aria-label={`Add task to ${column.title}`}
          className="rounded-md p-1 text-slate-400 transition-colors hover:bg-surface hover:text-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Plus className="size-4" aria-hidden="true" />
        </button>
      </div>

      <div
        ref={setNodeRef}
        data-column={column.status}
        className={`m-2 flex min-h-40 flex-1 flex-col gap-2 rounded-lg p-2 transition-colors ${
          isOver ? 'bg-accent/10 ring-2 ring-accent/40' : ''
        }`}
      >
        {tasks.length === 0 ? (
          <p className="mt-2 px-2 text-center text-xs text-slate-400">
            {hasActiveFilters
              ? 'No tasks match your filters.'
              : 'No tasks yet. Drop a task here or use the + button to add one.'}
          </p>
        ) : (
          tasks.map((task) => (
            <DraggableTaskCard
              key={task.id}
              task={task}
              onEdit={() => onEditTask(task)}
              onDelete={() => onDeleteTask(task)}
              onMove={(status) => onMoveTask(task, status)}
            />
          ))
        )}
      </div>
    </div>
  );
}
