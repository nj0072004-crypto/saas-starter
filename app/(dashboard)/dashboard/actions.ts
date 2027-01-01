'use server';

import { validatedActionWithUser } from '@/lib/auth/middleware';
import { db } from '@/lib/db/drizzle';
import { notes } from '@/lib/db/schema';
import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { noteColors } from './note-colors';

const noteSchema = z.object({
  id: z.coerce.number().int().positive().max(2147483647).optional(),
  title: z.string().trim().max(120),
  body: z.string().trim().max(10000),
  color: z.enum(noteColors),
}).refine(({ title, body }) => title.length > 0 || body.length > 0, {
  message: 'Add a title or some text before saving.',
});

export const saveNote = validatedActionWithUser(noteSchema, async ({ id, ...note }, _, user) => {
  try {
    if (id === undefined) {
      await db.insert(notes).values({ ...note, userId: user.id });
    } else {
      const [updated] = await db.update(notes)
        .set({ ...note, updatedAt: new Date() })
        .where(and(eq(notes.id, id), eq(notes.userId, user.id)))
        .returning({ id: notes.id });

      if (!updated) {
        return { error: 'This note is no longer available.' };
      }
    }
  } catch (error) {
    console.error('Unable to save note:', error instanceof Error ? error.name : 'Unknown error');
    return { error: 'Your note could not be saved. Please try again.' };
  }

  revalidatePath('/dashboard');
  return { success: 'Note saved.' };
});
