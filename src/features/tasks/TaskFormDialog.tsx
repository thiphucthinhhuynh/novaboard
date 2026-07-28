import { Dialog } from '@/components/Dialog';
import { TaskForm } from '@/features/tasks/TaskForm';
import type { TaskFormInput, TaskFormValues } from '@/features/tasks/schemas';
import type { Task, TaskStatus } from '@/features/tasks/types';

interface CreateTaskDialogProps {
  mode: 'create';
  defaultStatus: TaskStatus;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => Promise<boolean>;
}

interface EditTaskDialogProps {
  mode: 'edit';
  task: Task;
  onClose: () => void;
  onSubmit: (values: TaskFormValues) => Promise<boolean>;
}

type TaskFormDialogProps = CreateTaskDialogProps | EditTaskDialogProps;

export function TaskFormDialog(props: TaskFormDialogProps) {
  const defaultValues: TaskFormInput =
    props.mode === 'create'
      ? { title: '', description: '', status: props.defaultStatus, priority: 'normal', dueDate: '' }
      : {
          title: props.task.title,
          description: props.task.description ?? '',
          status: props.task.status,
          priority: props.task.priority,
          dueDate: props.task.due_date ?? '',
        };

  return (
    <Dialog
      titleId="task-form-dialog-title"
      title={props.mode === 'create' ? 'New task' : 'Edit task'}
      onClose={props.onClose}
    >
      <TaskForm
        defaultValues={defaultValues}
        onSubmit={async (values) => {
          const succeeded = await props.onSubmit(values);
          if (succeeded) {
            props.onClose();
          }
          return succeeded;
        }}
        onCancel={props.onClose}
        submitLabel={props.mode === 'create' ? 'Create task' : 'Save changes'}
      />
    </Dialog>
  );
}
