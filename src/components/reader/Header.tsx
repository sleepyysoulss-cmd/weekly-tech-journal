'use client';

import { useEffect, useRef, useState } from 'react';
import { Archive, Bookmark, Search, X } from 'lucide-react';
import type { Edition } from '@/types/journal';
import { ThemeToggle } from '@/components/ThemeToggle';

interface HeaderProps {
  edition: Edition;
  query: string;
  onQueryChange: (q: string) => void;
  savedCount: number;
  savedOnly: boolean;
  onToggleSavedOnly: () => void;
  onOpenArchive: () => void;
  onHome: () => void;
}

export function Header({
  edition,
  query,
  onQueryChange,
  savedCount,
  savedOnly,
  onToggleSavedOnly,
  onOpenArchive,
  onHome,
}: HeaderProps) {
  const [mobileSearch, setMobileSearch] = useState(false);
  const mobileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (mobileSearch) mobileInput.current?.focus();
  }, [mobileSearch]);

  // "/" jumps to search, like most social and SaaS apps
  const desktopInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.key !== '/' || target?.closest('input, textarea, [contenteditable]')) return;
      e.preventDefault();
      if (window.matchMedia('(min-width: 768px)').matches) desktopInput.current?.focus();
      else setMobileSearch(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const iconBtn =
    'relative h-9 w-9 items-center justify-center rounded-full text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 cursor-pointer';

  return (
    <header className="sticky top-0 z-30 border-b border-stone-200 bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1000px] items-center gap-3 px-3 sm:px-4">
        {mobileSearch ? (
          <div className="flex flex-1 items-center gap-2 md:hidden">
            <Search className="h-5 w-5 shrink-0 text-stone-500" />
            <input
              ref={mobileInput}
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search stories, topics, authors"
              aria-label="Search stories"
              className="h-9 min-w-0 flex-1 rounded-lg bg-stone-100 px-3 text-base text-stone-900 placeholder:text-stone-500 focus:outline-2 focus:outline-stone-400"
            />
            <button
              type="button"
              onClick={() => {
                setMobileSearch(false);
                onQueryChange('');
              }}
              className="px-1 text-sm font-medium text-stone-700 cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onHome}
            className="flex min-w-0 items-baseline gap-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 md:w-56"
            aria-label="Weekly Tech Journal, back to top"
          >
            <span className="whitespace-nowrap font-display text-2xl italic leading-none text-stone-900 sm:text-[1.7rem]">Weekly Tech Journal</span>
          </button>
        )}

        {/* Desktop search */}
        <label className="relative mx-auto hidden w-full max-w-sm md:block">
          <span className="sr-only">Search stories</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
          <input
            ref={desktopInput}
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search stories, topics, authors"
            className="h-9 w-full rounded-lg bg-stone-100 pl-9 pr-9 text-sm text-stone-900 placeholder:text-stone-500 focus:outline-2 focus:outline-stone-400"
          />
          {query ? (
            <button
              type="button"
              onClick={() => onQueryChange('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-stone-500 hover:text-stone-900 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 rounded border border-stone-300 px-1.5 text-[11px] text-stone-500">/</kbd>
          )}
        </label>

        {!mobileSearch && (
          <div className="ml-auto flex shrink-0 items-center gap-0.5 md:ml-0">
            <span className="mr-1.5 hidden rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700 sm:inline">
              Issue {edition.issueCode}
            </span>
            <button type="button" onClick={() => setMobileSearch(true)} aria-label="Search" className={`${iconBtn} inline-flex md:hidden`}>
              <Search className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={onToggleSavedOnly}
              aria-pressed={savedOnly}
              aria-label={savedOnly ? 'Show all stories' : `Show saved stories (${savedCount})`}
              className={`${iconBtn} hidden lg:inline-flex`}
            >
              <Bookmark className={`h-5 w-5 ${savedOnly ? 'fill-stone-900 text-stone-900' : ''}`} />
              {savedCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-[#fff]">
                  {savedCount}
                </span>
              )}
            </button>
            <button type="button" onClick={onOpenArchive} aria-label="Browse past issues" className={`${iconBtn} hidden lg:inline-flex`}>
              <Archive className="h-5 w-5" />
            </button>
            <ThemeToggle variant="icon" />
          </div>
        )}
      </div>
    </header>
  );
}
