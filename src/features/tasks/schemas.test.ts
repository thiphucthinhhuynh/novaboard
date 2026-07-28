import { describe, expect, it } from 'vitest';

import { taskFormSchema } from '@/features/tasks/schemas';

const validInput = {
  title: 'Write milestone docs',
  description: 'Cover roadmap and architecture updates',
  status: 'todo' as const,
  priority: 'normal' as const,
  dueDate: '2026-08-01',
};

describe('taskFormSchema', () => {
  it('accepts a fully populated valid task', () => {
    const result = taskFormSchema.safeParse(validInput);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual(validInput);
    }
  });

  it('trims the title before validating', () => {
    const result = taskFormSchema.safeParse({ ...validInput, title: '  Ship it  ' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe('Ship it');
    }
  });

  it('rejects an empty title', () => {
    const result = taskFormSchema.safeParse({ ...validInput, title: '' });
    expect(result.success).toBe(false);
  });

  it('rejects a title that is only whitespace', () => {
    const result = taskFormSchema.safeParse({ ...validInput, title: '   ' });
    expect(result.success).toBe(false);
  });

  it('rejects a title over the max length', () => {
    const result = taskFormSchema.safeParse({ ...validInput, title: 'a'.repeat(201) });
    expect(result.success).toBe(false);
  });

  it('normalizes an empty description to null', () => {
    const result = taskFormSchema.safeParse({ ...validInput, description: '' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.description).toBeNull();
    }
  });

  it('normalizes an empty due date to null', () => {
    const result = taskFormSchema.safeParse({ ...validInput, dueDate: '' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.dueDate).toBeNull();
    }
  });

  it('rejects an invalid status', () => {
    const result = taskFormSchema.safeParse({ ...validInput, status: 'archived' });
    expect(result.success).toBe(false);
  });

  it('rejects an invalid priority', () => {
    const result = taskFormSchema.safeParse({ ...validInput, priority: 'urgent' });
    expect(result.success).toBe(false);
  });
});
