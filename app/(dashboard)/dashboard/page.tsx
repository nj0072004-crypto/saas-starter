import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/lib/db/drizzle';
import { getUser } from '@/lib/db/queries';
import { notes } from '@/lib/db/schema';
import { NotesBoard } from './notes-board';

export const metadata: Metadata = { title: 'My notes | Daymark' };

export default async function DashboardPage() {
  const user = await getUser();
  if (!user) redirect('/sign-in');

  const userNotes = await db.select({
    id: notes.id,
    title: notes.title,
    body: notes.body,
    color: notes.color,
    updatedAt: notes.updatedAt,
  })
    .from(notes)
    .where(eq(notes.userId, user.id))
    .orderBy(desc(notes.updatedAt), desc(notes.id));

  return (
    <NotesBoard
      notes={userNotes}
      accountName={user.name || user.email}
      email={user.email}
    />
  );
}
