/* eslint-disable @next/next/no-img-element -- covers and avatars come from arbitrary editor-supplied hosts */
'use client';

import Link from 'next/link';
import { useRef, useState } from 'react';
import { Bookmark, Check, Clock, Heart, Link2 } from 'lucide-react';
import type { Article } from '@/types/journal';

interface PostCardProps {
  article: Article;
  liked: boolean;
  saved: boolean;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  /** First card in the feed loads eagerly so it paints with the page. */
  priority?: boolean;
}

export function PostCard({ article, liked, saved, onToggleLike, onToggleSave, priority }: PostCardProps) {
  const [burst, setBurst] = useState(0); // increments to replay the heart animation
  const [copied, setCopied] = useState(false);
  const [bump, setBump] = useState(0);
  const copyTimer = useRef<number | undefined>(undefined);
  const href = `/articles/${article.id}`;

  const like = () => {
    onToggleLike(article.id);
    setBump((n) => n + 1);
  };

  // Double-tap the cover to like (never un-likes, like Instagram).
  const doubleTap = () => {
    if (!liked) onToggleLike(article.id);
    setBurst((n) => n + 1);
  };

  const share = async () => {
    const url = `${window.location.origin}${href}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: article.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* share sheet dismissed or clipboard blocked: nothing to do */
    }
  };

  const iconBtn =
    'inline-flex h-10 w-10 items-center justify-center rounded-full text-stone-900 transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-stone-900 cursor-pointer';

  return (
    <article className="border-y border-stone-200 bg-white sm:rounded-2xl sm:border">
      {/* Byline */}
      <div className="flex items-center gap-2.5 px-3 py-2.5">
        <span className="story-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full p-[2px]">
          <img
            src={article.author.avatar}
            alt=""
            className="h-full w-full rounded-full border-2 border-white object-cover"
          />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="truncate text-sm font-semibold text-stone-900">{article.author.name}</p>
          <p className="truncate text-xs text-stone-500">
            {article.category} · {article.publishedDate}
          </p>
        </div>
        {article.rank === 1 && (
          <span className="shrink-0 rounded-full bg-stone-900 px-2.5 py-1 text-xs font-semibold text-white">
            Top story
          </span>
        )}
      </div>

      {/* Cover: double-tap to like */}
      <div
        className="relative aspect-[4/3] w-full select-none overflow-hidden bg-stone-200 sm:aspect-[16/10]"
        onDoubleClick={doubleTap}
      >
        <img
          src={article.coverImage}
          alt={article.title}
          loading={priority ? 'eager' : 'lazy'}
          decoding="async"
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <span className="absolute left-3 top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-semibold text-[#fff] backdrop-blur-sm">
          #{article.rank}
        </span>
        {burst > 0 && (
          <span key={burst} aria-hidden className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <Heart className="heart-pop h-24 w-24 fill-[#fff] text-[#fff] drop-shadow-[0_4px_16px_rgba(0,0,0,0.45)]" />
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-0.5 px-1.5 pt-1">
        <button
          type="button"
          onClick={like}
          aria-pressed={liked}
          aria-label={liked ? 'Remove like' : 'Like this story'}
          className={iconBtn}
        >
          <Heart
            key={bump}
            className={`h-6 w-6 ${bump > 0 ? 'like-bump' : ''} ${liked ? 'fill-red-500 text-red-500' : ''}`}
          />
        </button>
        <button type="button" onClick={share} aria-label="Share this story" className={iconBtn}>
          {copied ? <Check className="h-6 w-6 text-emerald-600" /> : <Link2 className="h-6 w-6" />}
        </button>
        <span className="ml-1 text-xs font-medium text-emerald-600" role="status" aria-live="polite">
          {copied ? 'Link copied' : ''}
        </span>
        <span className="ml-auto inline-flex items-center gap-1 pr-1 text-xs text-stone-500">
          <Clock className="h-3.5 w-3.5" />
          {article.readTime}
        </span>
        <button
          type="button"
          onClick={() => onToggleSave(article.id)}
          aria-pressed={saved}
          aria-label={saved ? 'Remove from saved' : 'Save this story'}
          className={iconBtn}
        >
          <Bookmark className={`h-6 w-6 ${saved ? 'fill-stone-900' : ''}`} />
        </button>
      </div>

      {/* Caption */}
      <div className="px-3 pb-3.5 pt-0.5">
        <h2 className="text-base leading-snug text-stone-900">
          <Link href={href} className="font-semibold hover:underline focus-visible:underline">
            {article.title}
          </Link>
        </h2>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-stone-600">{article.subtitle}</p>
        <Link
          href={href}
          className="mt-1.5 inline-block text-sm font-medium text-stone-500 hover:text-stone-900"
        >
          Read the full story
        </Link>
      </div>
    </article>
  );
}
