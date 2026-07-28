import { BOARD_COLUMNS } from '@/features/tasks/taskBoard';

export function BoardSkeleton() {
  return (
    <div className="flex gap-4 overflow-x-auto px-4 pb-4 sm:px-6" aria-hidden="true">
      {BOARD_COLUMNS.map((column) => (
        <div
          key={column.status}
          className="flex w-72 shrink-0 flex-col gap-2 rounded-xl bg-surface-muted p-3 sm:w-80"
        >
          <div className="h-4 w-24 animate-pulse rounded bg-slate-200 motion-reduce:animate-none" />
          <div className="mt-2 flex flex-col gap-2">
            {[0, 1].map((row) => (
              <div
                key={row}
                className="h-20 animate-pulse rounded-lg bg-surface motion-reduce:animate-none"
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
