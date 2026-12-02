'use client';

import { useState } from 'react';
import type { Edition } from '@/types/journal';

interface EditorsNoteProps {
  note: Edition['editorsNote'];
}

export function EditorsNote({ note }: EditorsNoteProps) {
  const [open, setOpen] = useState(false);
  return (
    <section className="border-y border-stone-200 bg-white p-4 sm:rounded-2xl sm:border">
      <h2 className="font-display text-2xl leading-none text-stone-900">From the editor</h2>
      <p className={`mt-2.5 text-sm leading-relaxed text-stone-700 ${open ? '' : 'line-clamp-4'}`}>{note.content}</p>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-1.5 text-sm font-medium text-stone-500 hover:text-stone-900 cursor-pointer"
      >
        {open ? 'Show less' : 'Read more'}
      </button>
      <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-stone-100 pt-3">
        <div className="min-w-0 leading-tight">
          <p className="truncate text-sm font-semibold text-stone-900">{note.editorName}</p>
          <p className="truncate text-xs text-stone-500">{note.editorRole}</p>
        </div>
        <p className="shrink-0 font-display text-lg text-stone-700">{note.signOff.replace('->', '→')}</p>
      </div>
    </section>
  );
}
