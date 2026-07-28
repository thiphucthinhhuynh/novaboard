import { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import { AlertTriangle, LayoutGrid, Plus, SearchX, UserRound } from 'lucide-react';

import { Toast } from '@/components/Toast';
import { useAuth } from '@/features/auth/AuthContext';
import { getBoardEmptyState } from '@/features/board/boardEmptyState';
import { BoardSkeleton } from '@/features/board/BoardSkeleton';
import { Column } from '@/features/board/Column';
import {
  DEFAULT_FILTERS,
  filterTasks,
  hasActiveFilters,
  type TaskFilters,
} from '@/features/filters/filters';
import { FilterBar } from '@/features/filters/FilterBar';
import { computeBoardStats } from '@/features/statistics/statistics';
import { StatsBar } from '@/features/statistics/StatsBar';
import { DeleteConfirmDialog } from '@/features/tasks/DeleteConfirmDialog';
import { TaskCard } from '@/features/tasks/TaskCard';
import { TaskFormDialog } from '@/features/tasks/TaskFormDialog';
import { BOARD_COLUMNS, groupTasksByStatus } from '@/features/tasks/taskBoard';
import { useTasks } from '@/features/tasks/useTasks';
import type { Task, TaskStatus } from '@/features/tasks/types';
import { getSupabaseClient } from '@/lib/supabase/client';

type DialogState =
  | { type: 'create'; status: TaskStatus }
  | { type: 'edit'; task: Task }
  | { type: 'delete'; task: Task };

export function Board() {
  const auth = useAuth();
  const {
    loadState,
    tasks,
    feedback,
    dismissFeedback,
    reload,
    createTask,
    editTask,
    removeTask,
    moveTask,
  } = useTasks();
  const [dialog, setDialog] = useState<DialogState | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [sessionLost, setSessionLost] = useState(false);
  const [filters, setFilters] = useState<TaskFilters>(DEFAULT_FILTERS);

  useEffect(() => {
    const supabase = getSupabaseClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        setSessionLost(true);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor),
  );

  // Statistics always describe the full task collection; filtering only
  // changes what's visible on the board, not what's counted.
  const stats = useMemo(() => computeBoardStats(tasks), [tasks]);
  const filteredTasks = useMemo(() => filterTasks(tasks, filters), [tasks, filters]);
  const grouped = useMemo(() => groupTasksByStatus(filteredTasks), [filteredTasks]);
  const filtersActive = hasActiveFilters(filters);
  const emptyState =
    loadState.status === 'ready' ? getBoardEmptyState(tasks.length, filteredTasks.length) : 'none';

  function handleDragStart(event: DragStartEvent) {
    const task = tasks.find((item) => item.id === event.active.id);
    setActiveTask(task ?? null);
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;
    void moveTask(String(active.id), over.id as TaskStatus);
  }

  if (sessionLost) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-surface-muted px-4">
        <div className="w-full max-w-sm rounded-xl border border-border-subtle bg-surface p-6 text-center shadow-sm">
          <AlertTriangle className="mx-auto size-6 text-red-500" aria-hidden="true" />
          <h1 className="mt-3 text-base font-semibold text-slate-900">Your session ended</h1>
          <p className="mt-1 text-sm text-slate-500">
            Reload the page to start a new guest session.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Reload
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh min-w-0 flex-col bg-surface-muted">
      <p className="sr-only" role="status">
        {loadState.status === 'loading' ? 'Loading your tasks…' : null}
      </p>

      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-surface px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2">
          <LayoutGrid className="size-5 text-accent" aria-hidden="true" />
          <h1 className="text-lg font-semibold text-slate-900">NovaBoard</h1>
        </div>
        <div className="flex items-center gap-3">
          {auth.status === 'ready' && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-muted px-3 py-1 text-xs font-medium text-slate-500">
              <UserRound className="size-3.5" aria-hidden="true" />
              Guest <span className="font-mono">{auth.session.user.id.slice(0, 8)}</span>
            </span>
          )}
          <button
            type="button"
            onClick={() => setDialog({ type: 'create', status: 'todo' })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <Plus className="size-4" aria-hidden="true" />
            Add task
          </button>
        </div>
      </header>

      {loadState.status === 'ready' && tasks.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle bg-surface px-4 py-3 sm:px-6">
          <FilterBar filters={filters} onChange={setFilters} />
          <StatsBar stats={stats} />
        </div>
      )}

      <main className="min-w-0 flex-1 py-4">
        {loadState.status === 'loading' && <BoardSkeleton />}

        {loadState.status === 'error' && (
          <div className="flex flex-1 items-center justify-center px-4 py-16">
            <div
              role="alert"
              className="w-full max-w-sm rounded-xl border border-border-subtle bg-surface p-6 text-center shadow-sm"
            >
              <AlertTriangle className="mx-auto size-6 text-red-500" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold text-slate-900">
                Couldn&apos;t load your tasks
              </h2>
              <p className="mt-1 text-sm text-slate-500">{loadState.message}</p>
              <button
                type="button"
                onClick={reload}
                className="mt-4 inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Try again
              </button>
            </div>
          </div>
        )}

        {emptyState === 'no-tasks' && (
          <div className="flex flex-1 items-center justify-center px-4 py-16">
            <div className="max-w-sm text-center">
              <LayoutGrid className="mx-auto size-8 text-slate-300" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold text-slate-900">Your board is empty</h2>
              <p className="mt-1 text-sm text-slate-500">
                Create your first task to get your board moving.
              </p>
              <button
                type="button"
                onClick={() => setDialog({ type: 'create', status: 'todo' })}
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-accent-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Plus className="size-4" aria-hidden="true" />
                Add task
              </button>
            </div>
          </div>
        )}

        {emptyState === 'no-results' && (
          <div className="flex flex-1 items-center justify-center px-4 py-16">
            <div className="max-w-sm text-center">
              <SearchX className="mx-auto size-8 text-slate-300" aria-hidden="true" />
              <h2 className="mt-3 text-base font-semibold text-slate-900">
                No tasks match your search
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Try a different title or clear your filters.
              </p>
              <button
                type="button"
                onClick={() => setFilters(DEFAULT_FILTERS)}
                className="mt-4 inline-flex items-center justify-center rounded-lg border border-border-subtle bg-surface px-4 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-surface-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                Clear search and filters
              </button>
            </div>
          </div>
        )}

        {emptyState === 'none' && (
          <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onDragCancel={() => setActiveTask(null)}
          >
            <div className="flex gap-4 overflow-x-auto px-4 pb-2 sm:px-6">
              {BOARD_COLUMNS.map((column) => (
                <Column
                  key={column.status}
                  column={column}
                  tasks={grouped[column.status]}
                  hasActiveFilters={filtersActive}
                  onAddTask={(status) => setDialog({ type: 'create', status })}
                  onEditTask={(task) => setDialog({ type: 'edit', task })}
                  onDeleteTask={(task) => setDialog({ type: 'delete', task })}
                  onMoveTask={(task, status) => void moveTask(task.id, status)}
                />
              ))}
            </div>
            <DragOverlay>
              {activeTask && (
                <TaskCard
                  task={activeTask}
                  onEdit={() => {}}
                  onDelete={() => {}}
                  onMove={() => {}}
                  isOverlay
                />
              )}
            </DragOverlay>
          </DndContext>
        )}
      </main>

      {dialog?.type === 'create' && (
        <TaskFormDialog
          mode="create"
          defaultStatus={dialog.status}
          onClose={() => setDialog(null)}
          onSubmit={(values) =>
            createTask({
              title: values.title,
              description: values.description,
              status: values.status,
              priority: values.priority,
              due_date: values.dueDate,
            })
          }
        />
      )}

      {dialog?.type === 'edit' && (
        <TaskFormDialog
          mode="edit"
          task={dialog.task}
          onClose={() => setDialog(null)}
          onSubmit={(values) =>
            editTask(dialog.task.id, {
              title: values.title,
              description: values.description,
              status: values.status,
              priority: values.priority,
              due_date: values.dueDate,
            })
          }
        />
      )}

      {dialog?.type === 'delete' && (
        <DeleteConfirmDialog
          task={dialog.task}
          onCancel={() => setDialog(null)}
          onConfirm={async (id) => {
            const succeeded = await removeTask(id);
            if (succeeded) setDialog(null);
            return succeeded;
          }}
        />
      )}

      {feedback && <Toast feedback={feedback} onDismiss={dismissFeedback} />}
    </div>
  );
}
