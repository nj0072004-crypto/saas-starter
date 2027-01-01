import { NotebookPen } from 'lucide-react';
import Link from 'next/link';

export function Brand() {
  return (
    <Link href="/" className="inline-flex items-center gap-2.5 rounded-md text-lg font-extrabold tracking-tight focus-visible:outline-2">
      <span className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
        <NotebookPen className="size-5" aria-hidden="true" />
      </span>
      Daymark
    </Link>
  );
}
