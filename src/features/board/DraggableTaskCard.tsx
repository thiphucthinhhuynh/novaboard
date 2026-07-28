import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

import { TaskCard } from '@/features/tasks/TaskCard';
import type { Task, TaskStatus } from '@/features/tasks/types';

interface DraggableTaskCardProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
  onMove: (status: TaskStatus) => void;
}

export function DraggableTaskCard({ task, onEdit, onDelete, onMove }: DraggableTaskCardProps) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { status: task.status },
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={isDragging ? 'opacity-40' : ''}
    >
      <TaskCard
        task={task}
        onEdit={onEdit}
        onDelete={onDelete}
        onMove={onMove}
        dragHandleProps={{ listeners, attributes, setActivatorNodeRef }}
      />
    </div>
  );
}
