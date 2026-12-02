'use client';

import { Check } from 'lucide-react';
import type { Edition } from '@/types/journal';
import { WeeklySummary } from './WeeklySummary';
import { EditorsNote } from './EditorsNote';

interface SidebarProps {
  edition: Edition;
  editions: Edition[];
  onSelectEdition: (edition: Edition) => void;
}

/** Desktop-only right column: this week's context plus a quick issue switcher. */
export function Sidebar({ edition, editions, onSelectEdition }: SidebarProps) {
  return (
    <div className="sticky top-[4.5rem] flex flex-col gap-3 pt-2.5">
      <div className="rounded-2xl border border-stone-200 bg-white p-4">
        <p className="text-xs font-medium text-stone-500">
          Issue {edition.issueCode} · {edition.dateRange}
        </p>
        <p className="mt-1 font-display text-3xl leading-[1.05] text-stone-900">{edition.headline}</p>
      </div>

      <WeeklySummary summary={edition.weeklySummary} />
      <EditorsNote note={edition.editorsNote} />

      <div className="rounded-2xl border border-stone-200 bg-white p-2">
        <h2 className="px-2.5 pb-1 pt-2 text-sm font-semibold text-stone-900">Past issues</h2>
        <ul>
          {editions.map((e) => {
            const active = e.id === edition.id;
            return (
              <li key={e.id}>
                <button
                  type="button"
                  onClick={() => onSelectEdition(e)}
                  aria-current={active ? 'true' : undefined}
                  className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors cursor-pointer ${
                    active ? 'bg-stone-100 font-semibold text-stone-900' : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">Issue {e.issueCode}</span>
                    <span className="block truncate text-xs font-normal text-stone-500">{e.dateRange}</span>
                  </span>
                  {active && <Check className="h-4 w-4 shrink-0" />}
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      <p className="px-1 text-xs text-stone-500">Five stories, every Friday.</p>
    </div>
  );
}
