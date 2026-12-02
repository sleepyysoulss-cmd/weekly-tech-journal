/* eslint-disable @next/next/no-img-element -- covers come from arbitrary editor-supplied hosts */
'use client';

import { Archive } from 'lucide-react';
import type { Article } from '@/types/journal';

interface StoriesRailProps {
  stories: Article[];
  viewed: ReadonlySet<string>;
  onOpen: (index: number) => void;
  onOpenArchive: () => void;
}

/** Ranked story circles. Unviewed ones get the gradient ring, like Instagram. */
export function StoriesRail({ stories, viewed, onOpen, onOpenArchive }: StoriesRailProps) {
  return (
    <nav aria-label="This week's top stories" className="no-scrollbar flex gap-3.5 overflow-x-auto px-3 py-2.5 sm:px-1">
      <button
        type="button"
        onClick={onOpenArchive}
        className="group flex w-[68px] shrink-0 flex-col items-center gap-1.5 cursor-pointer focus-visible:outline-none"
      >
        <span className="inline-flex h-[64px] w-[64px] items-center justify-center rounded-full border border-dashed border-stone-400 bg-stone-100 text-stone-700 transition-colors group-hover:bg-stone-200 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-stone-900">
          <Archive className="h-6 w-6" />
        </span>
        <span className="w-full truncate text-center text-xs text-stone-600">Past issues</span>
      </button>

      {stories.map((story, i) => {
        const seen = viewed.has(story.id);
        return (
          <button
            key={story.id}
            type="button"
            onClick={() => onOpen(i)}
            aria-label={`Story ${story.rank}: ${story.title}${seen ? ' (viewed)' : ''}`}
            className="group flex w-[68px] shrink-0 flex-col items-center gap-1.5 cursor-pointer focus-visible:outline-none"
          >
            <span
              className={`${seen ? 'story-ring-seen' : 'story-ring'} relative inline-flex h-[68px] w-[68px] items-center justify-center rounded-full p-[3px] transition-transform group-active:scale-95 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-stone-900`}
            >
              <img
                src={story.coverImage}
                alt=""
                loading={i < 3 ? 'eager' : 'lazy'}
                decoding="async"
                className="h-full w-full rounded-full border-[3px] border-white bg-stone-200 object-cover"
              />
              <span className="absolute -bottom-0.5 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-stone-900 px-1 text-[10px] font-bold text-white">
                {story.rank}
              </span>
            </span>
            <span className="w-full truncate text-center text-xs text-stone-700">{story.category}</span>
          </button>
        );
      })}
    </nav>
  );
}
