'use client';

import { useCallback, useMemo, useState } from 'react';
import { EDITIONS } from '@/data/mockEditions';
import type { Edition } from '@/types/journal';
import { Header } from '@/components/reader/Header';
import { StoriesRail } from '@/components/reader/StoriesRail';
import { StoryViewer } from '@/components/reader/StoryViewer';
import { CategoryChips } from '@/components/reader/CategoryChips';
import { Feed } from '@/components/reader/Feed';
import { Sidebar } from '@/components/reader/Sidebar';
import { BottomNav } from '@/components/reader/BottomNav';
import { WeeklySummary } from '@/components/reader/WeeklySummary';
import { EditorsNote } from '@/components/reader/EditorsNote';
import { WeeklyArchive } from '@/components/reader/WeeklyArchive';
import { useStoredSet } from '@/lib/useStoredSet';
import { useReducedMotion } from '@/lib/useReducedMotion';

const ALL_STORIES = EDITIONS.flatMap((e) => e.stories);

export default function ReaderPage() {
  const [edition, setEdition] = useState<Edition>(EDITIONS[0]);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string | null>(null);
  const [savedOnly, setSavedOnly] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [storyIndex, setStoryIndex] = useState<number | null>(null);

  const likes = useStoredSet('wtj:likes');
  const saves = useStoredSet('wtj:saved');
  const viewed = useStoredSet('wtj:viewed');
  const reducedMotion = useReducedMotion();

  const editionStories = useMemo(() => [...edition.stories].sort((a, b) => a.rank - b.rank), [edition]);

  // Saved works across every issue; otherwise show the current issue only.
  const pool = useMemo(
    () => (savedOnly ? ALL_STORIES.filter((s) => saves.value.has(s.id)) : editionStories),
    [savedOnly, saves.value, editionStories],
  );

  const categories = useMemo(() => [...new Set(pool.map((s) => s.category))], [pool]);
  const activeCategory = category && categories.includes(category) ? category : null;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pool.filter((s) => {
      if (activeCategory && s.category !== activeCategory) return false;
      if (!q) return true;
      return [s.title, s.subtitle, s.category, s.author.name].some((field) => field.toLowerCase().includes(q));
    });
  }, [pool, activeCategory, query]);

  const filtering = Boolean(query.trim() || activeCategory);
  const resetFilters = () => {
    setQuery('');
    setCategory(null);
  };

  const scrollTop = () => window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  const goHome = () => {
    setSavedOnly(false);
    resetFilters();
    scrollTop();
  };
  const selectEdition = (next: Edition) => {
    setEdition(next);
    setSavedOnly(false);
    resetFilters();
    scrollTop();
  };
  const markViewed = useCallback((id: string) => viewed.add(id), [viewed]);

  return (
    <div className="min-h-screen bg-paper pb-20 text-stone-900 selection:bg-stone-900 selection:text-white lg:pb-0">
      <Header
        edition={edition}
        query={query}
        onQueryChange={setQuery}
        savedCount={saves.value.size}
        savedOnly={savedOnly}
        onToggleSavedOnly={() => setSavedOnly((v) => !v)}
        onOpenArchive={() => setArchiveOpen(true)}
        onHome={goHome}
      />

      <div className="mx-auto grid max-w-[1000px] gap-x-8 sm:px-4 lg:grid-cols-[minmax(0,620px)_1fr]">
        <main className="min-w-0 pb-6">
          <h1 className="sr-only">
            Weekly Tech Journal, issue {edition.issueCode}, {edition.dateRange}
          </h1>

          {!savedOnly && (
            <StoriesRail
              stories={editionStories}
              viewed={viewed.value}
              onOpen={setStoryIndex}
              onOpenArchive={() => setArchiveOpen(true)}
            />
          )}

          <div className="flex flex-col gap-2 pb-3 pt-1">
            <CategoryChips categories={categories} active={activeCategory} onChange={setCategory} />
            <p className="px-3 text-sm text-stone-500 sm:px-0" role="status" aria-live="polite">
              {savedOnly
                ? `Saved stories · ${visible.length}`
                : `Issue ${edition.issueCode} · ${edition.dateRange} · ${visible.length} ${visible.length === 1 ? 'story' : 'stories'}`}
            </p>
          </div>

          <Feed
            articles={visible}
            liked={likes.value}
            saved={saves.value}
            onToggleLike={likes.toggle}
            onToggleSave={saves.toggle}
            emptyTitle={savedOnly && !filtering ? 'Nothing saved yet' : 'No stories match'}
            emptyHint={
              savedOnly && !filtering
                ? 'Tap the bookmark on any story and it will show up here, across every issue.'
                : 'Try a different word or clear the topic filter.'
            }
            onReset={filtering ? resetFilters : savedOnly ? () => setSavedOnly(false) : undefined}
          />

          {/* On small screens the sidebar content sits under the feed */}
          <div className="mt-3 flex flex-col gap-3 lg:hidden">
            <WeeklySummary summary={edition.weeklySummary} />
            <EditorsNote note={edition.editorsNote} />
          </div>

          <p className="mt-6 px-3 text-center text-sm text-stone-500 sm:px-0">
            <span className="font-display text-lg italic text-stone-700">Weekly Tech Journal</span> · See you next Friday
          </p>
        </main>

        <aside className="hidden lg:block" aria-label="About this issue">
          <Sidebar edition={edition} editions={EDITIONS} onSelectEdition={selectEdition} />
        </aside>
      </div>

      <BottomNav
        savedOnly={savedOnly}
        savedCount={saves.value.size}
        onHome={goHome}
        onToggleSaved={() => setSavedOnly((v) => !v)}
        onOpenArchive={() => setArchiveOpen(true)}
      />

      <WeeklyArchive
        isOpen={archiveOpen}
        onClose={() => setArchiveOpen(false)}
        editions={EDITIONS}
        currentEditionId={edition.id}
        onSelectEdition={selectEdition}
      />

      {storyIndex !== null && (
        <StoryViewer
          stories={editionStories}
          startIndex={storyIndex}
          onClose={() => setStoryIndex(null)}
          onViewed={markViewed}
        />
      )}
    </div>
  );
}
