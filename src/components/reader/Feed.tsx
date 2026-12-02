'use client';

import { SearchX } from 'lucide-react';
import type { Article } from '@/types/journal';
import { PostCard } from './PostCard';

interface FeedProps {
  articles: Article[];
  liked: ReadonlySet<string>;
  saved: ReadonlySet<string>;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  emptyTitle: string;
  emptyHint: string;
  onReset?: () => void;
}

export function Feed({ articles, liked, saved, onToggleLike, onToggleSave, emptyTitle, emptyHint, onReset }: FeedProps) {
  if (articles.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 border-y border-stone-200 bg-white px-6 py-14 text-center sm:rounded-2xl sm:border">
        <SearchX className="h-8 w-8 text-stone-400" />
        <p className="text-base font-semibold text-stone-900">{emptyTitle}</p>
        <p className="max-w-xs text-sm text-stone-500">{emptyHint}</p>
        {onReset && (
          <button
            type="button"
            onClick={onReset}
            className="mt-2 rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800 cursor-pointer"
          >
            Show all stories
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {articles.map((article, i) => (
        <PostCard
          key={article.id}
          article={article}
          liked={liked.has(article.id)}
          saved={saved.has(article.id)}
          onToggleLike={onToggleLike}
          onToggleSave={onToggleSave}
          priority={i === 0}
        />
      ))}
    </div>
  );
}
