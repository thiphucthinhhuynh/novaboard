import { z } from 'zod';

import { TASK_PRIORITIES, TASK_STATUSES } from '@/features/tasks/types';

// supabase/schema.sql only constrains title to a non-empty trimmed string;
// these max lengths are a UX safeguard, not a database constraint.
const TITLE_MAX_LENGTH = 200;
const DESCRIPTION_MAX_LENGTH = 2000;

export const taskFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required.')
    .max(TITLE_MAX_LENGTH, `Title must be ${TITLE_MAX_LENGTH} characters or fewer.`),
  description: z
    .string()
    .trim()
    .max(DESCRIPTION_MAX_LENGTH, `Description must be ${DESCRIPTION_MAX_LENGTH} characters or fewer.`)
    .optional()
    .or(z.literal(''))
    .transform((value) => (value ? value : null)),
  status: z.enum(TASK_STATUSES),
  priority: z.enum(TASK_PRIORITIES),
  dueDate: z
    .string()
    .optional()
    .or(z.literal(''))
    .transform((value) => (value ? value : null)),
});

export type TaskFormInput = z.input<typeof taskFormSchema>;
export type TaskFormValues = z.output<typeof taskFormSchema>;
