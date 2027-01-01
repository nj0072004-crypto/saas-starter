'use client';

import { useActionState, useRef, useState } from 'react';
import Link from 'next/link';
import { Dialog } from 'radix-ui';
import { ArrowUpRight, Check, LayoutGrid, LogOut, Plus, Search, Settings, StickyNote, Users, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { mutate } from 'swr';
import { signOut } from '@/app/(login)/actions';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import type { notes as notesTable } from '@/lib/db/schema';
import { noteColors } from './note-colors';
import { saveNote } from './actions';
import styles from './notes-board.module.css';

type Note = Omit<typeof notesTable.$inferSelect, 'userId'>;

const dateFormat = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

function NoteEditor({ note, close }: { note: Note | null; close: () => void }) {
  const [title, setTitle] = useState(note?.title ?? '');
  const [body, setBody] = useState(note?.body ?? '');
  const [color, setColor] = useState(note?.color ?? noteColors[0]);
  const [state, submit, pending] = useActionState(async (_: { error?: string }, data: FormData) => {
    try {
      const result = await saveNote({}, data);
      if (result.error) return { error: result.error };
      close();
      return {};
    } catch {
      return { error: 'Your note could not be saved. Please try again.' };
    }
  }, {});

  return (
    <Dialog.Portal>
      <Dialog.Overlay className={styles.overlay} />
      <Dialog.Content
        className={styles.editor}
        data-color={color}
        aria-describedby={undefined}
        onEscapeKeyDown={(event) => { if (pending) event.preventDefault(); }}
        onPointerDownOutside={(event) => event.preventDefault()}
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <div className={styles.editorHeader}>
          <Dialog.Title>{note ? 'Edit note' : 'New note'}</Dialog.Title>
          <Dialog.Close className={styles.iconButton} aria-label="Close note" disabled={pending}>
            <X size={19} />
          </Dialog.Close>
        </div>
        <form action={submit} className={styles.editorForm}>
          <fieldset className={styles.editorFields} disabled={pending}>
            {note && <input type="hidden" name="id" value={note.id} />}
            <label className="sr-only" htmlFor="note-title">Title</label>
            <input id="note-title" name="title" maxLength={120} placeholder="Note title"
              value={title} onChange={(event) => setTitle(event.target.value)} />
            <label className="sr-only" htmlFor="note-body">Note text</label>
            <textarea id="note-body" name="body" maxLength={10000} rows={7} placeholder="Write something…"
              value={body} onChange={(event) => setBody(event.target.value)} />
            <fieldset className={styles.colors}>
              <legend>Paper color</legend>
              <div>
                {noteColors.map((option) => (
                  <label key={option} className={styles.swatch} data-color={option} title={option}>
                    <input className="sr-only" type="radio" name="color" value={option}
                      checked={color === option} onChange={() => setColor(option)} />
                    <span className="sr-only">{option}</span>
                    {color === option && <Check size={15} aria-hidden="true" />}
                  </label>
                ))}
              </div>
            </fieldset>
          </fieldset>
          {state.error && <p className={styles.error} role="alert">{state.error}</p>}
          <div className={styles.editorActions}>
            <Dialog.Close type="button" className={styles.secondaryButton} disabled={pending}>Cancel</Dialog.Close>
            <button className={styles.primaryButton} disabled={pending}>{pending ? 'Saving…' : 'Save note'}</button>
          </div>
        </form>
      </Dialog.Content>
    </Dialog.Portal>
  );
}

export function NotesBoard({ notes, accountName, email }: {
  notes: Note[];
  accountName: string;
  email: string;
}) {
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState<{ note: Note | null } | null>(null);
  const lastTrigger = useRef<HTMLButtonElement>(null);
  const newNoteButton = useRef<HTMLButtonElement>(null);
  const router = useRouter();
  const search = query.trim().toLowerCase();
  const visibleNotes = notes.filter(({ title, body }) =>
    title.toLowerCase().includes(search) || body.toLowerCase().includes(search)
  );

  function openEditor(trigger: HTMLButtonElement, note: Note | null) {
    lastTrigger.current = trigger;
    setEditor({ note });
  }

  function closeEditor() {
    setEditor(null);
    requestAnimationFrame(() => {
      const target = lastTrigger.current?.isConnected ? lastTrigger.current : newNoteButton.current;
      target?.focus();
    });
  }

  async function handleSignOut() {
    await signOut();
    await mutate('/api/user', null, { revalidate: false });
    router.push('/sign-in');
    router.refresh();
  }

  return (
    <div className={styles.app}>
      <header className={styles.topbar}>
        <Link className={styles.brand} href="/dashboard">
          <span className={styles.brandIcon}><StickyNote size={19} aria-hidden="true" /></span>
          Daymark
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className={styles.account} aria-label="Account menu" title={accountName}>
              {accountName.slice(0, 1).toUpperCase()}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <p className="truncate px-2 py-1.5 text-xs text-neutral-600" title={email}>{email}</p>
            <DropdownMenuItem asChild>
              <Link href="/dashboard/general"><Settings /> Account settings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild className="min-[761px]:hidden">
              <Link href="/dashboard/team"><Users /> Team settings</Link>
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleSignOut}><LogOut /> Sign out</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </header>

      <div className={styles.workspace}>
        <aside className={styles.sidebar}>
          <nav aria-label="Workspace">
            <Link href="/dashboard" aria-current="page"><LayoutGrid size={18} aria-hidden="true" /> All notes</Link>
          </nav>
          <Link className={styles.settingsLink} href="/dashboard/team">
            <Settings size={18} aria-hidden="true" /> Team settings
          </Link>
        </aside>

        <main className={styles.board}>
          <div className={styles.content}>
            <div className={styles.heading}>
              <h1>My notes<span aria-hidden="true">.</span></h1>
              <button ref={newNoteButton} className={styles.primaryButton} onClick={(event) => openEditor(event.currentTarget, null)}>
                <Plus size={20} aria-hidden="true" /> New note
              </button>
            </div>

            <section aria-label="All notes">
              <div className={styles.toolbar}>
                <p aria-live="polite">
                  {search ? `${visibleNotes.length} of ${notes.length} notes` : `${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`}
                </p>
                <label className={styles.search}>
                  <Search size={17} aria-hidden="true" />
                  <span className="sr-only">Search notes</span>
                  <input type="search" placeholder="Search notes…" value={query} onChange={(event) => setQuery(event.target.value)} />
                </label>
              </div>

              {visibleNotes.length > 0 ? (
                <ul className={styles.grid}>
                  {visibleNotes.map((note) => (
                    <li key={note.id}>
                      <button className={styles.paper} data-color={note.color} onClick={(event) => openEditor(event.currentTarget, note)}>
                        <span className={styles.paperTop}><StickyNote size={17} aria-hidden="true" /><ArrowUpRight size={18} aria-hidden="true" /></span>
                        <span className={styles.paperTitle}>{note.title || 'Untitled note'}</span>
                        <span className={styles.paperBody}>{note.body}</span>
                        <time dateTime={note.updatedAt.toISOString()}>{dateFormat.format(note.updatedAt)}</time>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className={styles.empty}>
                  <div className={styles.illustration} aria-hidden="true"><StickyNote size={32} /></div>
                  <h2>{search ? 'No matching notes' : 'A fresh board'}</h2>
                  <p>{search ? 'Try another word or phrase.' : 'Add a sticky note to save whatever’s on your mind.'}</p>
                  {search ? (
                    <button className={styles.secondaryButton} onClick={() => setQuery('')}>Clear search</button>
                  ) : (
                    <button className={styles.secondaryButton} onClick={(event) => openEditor(event.currentTarget, null)}>
                      <Plus size={17} aria-hidden="true" /> Create your first note
                    </button>
                  )}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>

      <Dialog.Root open={editor !== null} onOpenChange={(open) => { if (!open) closeEditor(); }}>
        {editor && <NoteEditor note={editor.note} close={closeEditor} />}
      </Dialog.Root>
    </div>
  );
}
