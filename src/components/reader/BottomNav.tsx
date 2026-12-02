'use client';

import { Archive, Bookmark, Home } from 'lucide-react';

interface BottomNavProps {
  savedOnly: boolean;
  savedCount: number;
  onHome: () => void;
  onToggleSaved: () => void;
  onOpenArchive: () => void;
}

/** Thumb-reach navigation for phones and tablets. */
export function BottomNav({ savedOnly, savedCount, onHome, onToggleSaved, onOpenArchive }: BottomNavProps) {
  const item = (active: boolean) =>
    `relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-stone-900 ${
      active ? 'text-stone-900' : 'text-stone-500'
    }`;

  return (
    <nav
      aria-label="Primary"
      className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-paper/95 backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex max-w-md">
        <button type="button" onClick={onHome} aria-current={!savedOnly ? 'page' : undefined} className={item(!savedOnly)}>
          <Home className={`h-6 w-6 ${!savedOnly ? 'fill-stone-900' : ''}`} />
          Home
        </button>
        <button type="button" onClick={onToggleSaved} aria-current={savedOnly ? 'page' : undefined} className={item(savedOnly)}>
          <span className="relative">
            <Bookmark className={`h-6 w-6 ${savedOnly ? 'fill-stone-900' : ''}`} />
            {savedCount > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-[#fff]">
                {savedCount}
              </span>
            )}
          </span>
          Saved
        </button>
        <button type="button" onClick={onOpenArchive} className={item(false)}>
          <Archive className="h-6 w-6" />
          Past issues
        </button>
      </div>
    </nav>
  );
}
