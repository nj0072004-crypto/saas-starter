import Link from 'next/link';
import { ArrowRight, Check, FileText, NotebookPen } from 'lucide-react';
import { Brand } from '@/components/brand';
import { Button } from '@/components/ui/button';

const sampleNotes = ['Monday reset', 'Ideas to come back to', 'Reading list'];

function NotePreview() {
  return (
    <figure className="rounded-[1.75rem] border border-border bg-muted p-3 sm:p-6 lg:p-8">
      <figcaption className="mb-4 flex items-center gap-2 px-2 text-xs font-semibold text-muted-foreground">
        <NotebookPen className="size-4 text-primary" aria-hidden="true" />
        A sample notebook
      </figcaption>
      <div className="grid overflow-hidden rounded-2xl border border-border bg-card shadow-[0_18px_36px_-28px] shadow-primary/50 sm:grid-cols-[9rem_minmax(0,1fr)]">
        <div className="border-b bg-muted/50 p-3 sm:border-r sm:border-b-0 sm:py-5">
          <p className="px-2 text-xs font-bold text-foreground">Notes</p>
          <ul className="mt-3 space-y-1">
            {sampleNotes.map((title, index) => (
              <li
                key={title}
                className={
                  index === 0
                    ? 'flex items-center gap-2 rounded-lg bg-accent px-2 py-2 text-xs font-semibold text-primary'
                    : 'hidden items-center gap-2 px-2 py-2 text-xs text-muted-foreground sm:flex'
                }
              >
                <FileText className="size-3.5 shrink-0" aria-hidden="true" />
                {title}
              </li>
            ))}
          </ul>
        </div>
        <div className="min-w-0 px-5 py-7 sm:px-6 sm:py-8">
          <p className="text-xs font-semibold text-muted-foreground">Personal</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight">Monday reset</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Make a little room for what matters this week.
          </p>
          <ul className="mt-6 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded bg-primary text-primary-foreground">
                <Check className="size-3" aria-hidden="true" />
                <span className="sr-only">Done</span>
              </span>
              Pick one priority
            </li>
            <li className="flex items-start gap-2.5">
              <span className="mt-0.5 size-4 shrink-0 rounded border border-input">
                <span className="sr-only">To do</span>
              </span>
              Block out time to read
            </li>
          </ul>
        </div>
      </div>
    </figure>
  );
}

export default function HomePage() {
  return (
    <>
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-5 py-14 sm:px-8 sm:py-20">
        <section aria-labelledby="hero-title" className="grid items-center gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-12">
          <div>
            <h1 id="hero-title" className="max-w-lg text-[clamp(2.75rem,6vw,4.5rem)] leading-[1.05] font-extrabold tracking-[-0.055em]">
              A little space to <span className="text-primary">think.</span>
            </h1>
            <p className="mt-5 max-w-sm text-base leading-relaxed text-muted-foreground sm:text-lg">
              Daymark is a simple place for your notes, ideas, and everyday lists.
            </p>
            <Button asChild size="lg" className="mt-8 h-12 rounded-xl px-5 font-semibold">
              <Link href="/sign-up">
                Get started <ArrowRight aria-hidden="true" />
              </Link>
            </Button>
          </div>
          <NotePreview />
        </section>
      </main>
      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Brand />
          <Link href="/pricing" className="rounded-sm text-sm font-semibold text-muted-foreground hover:text-primary focus-visible:outline-2">
            Pricing
          </Link>
        </div>
      </footer>
    </>
  );
}
