'use client';

import { useState } from 'react';
import type { Edition } from '@/types/journal';

interface WeeklySummaryProps {
  summary: Edition['weeklySummary'];
}

export function WeeklySummary({ summary }: WeeklySummaryProps) {
  const [open, setOpen] = useState(false);
  return (
    <section className="border-y border-stone-200 bg-white p-4 sm:rounded-2xl sm:border">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-display text-2xl leading-none text-stone-900">The week in 150 words</h2>
        <span className="shrink-0 text-xs text-stone-500">{summary.wordCount} words</span>
      </div>
      <p className={`mt-2.5 text-sm leading-relaxed text-stone-700 ${open ? '' : 'line-clamp-4'}`}>{summary.narrative}</p>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="mt-1.5 text-sm font-medium text-stone-500 hover:text-stone-900 cursor-pointer"
      >
        {open ? 'Show less' : 'Read more'}
      </button>
    </section>
  );
}
