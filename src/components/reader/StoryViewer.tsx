/* eslint-disable @next/next/no-img-element -- covers come from arbitrary editor-supplied hosts */
'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, X } from 'lucide-react';
import type { Article } from '@/types/journal';
import { useReducedMotion } from '@/lib/useReducedMotion';

const DURATION_MS = 7000;

interface StoryViewerProps {
  stories: Article[];
  startIndex: number;
  onClose: () => void;
  onViewed: (id: string) => void;
}

/**
 * Full-screen story reader. Auto-advances every few seconds, tap the left or
 * right edge (or use the arrow keys) to move, press and hold to pause.
 * With reduced motion on, nothing auto-advances.
 */
export function StoryViewer({ stories, startIndex, onClose, onViewed }: StoryViewerProps) {
  const [index, setIndex] = useState(startIndex);
  const [holding, setHolding] = useState(false);
  const reduced = useReducedMotion();
  const dialogRef = useRef<HTMLDivElement>(null);
  const story = stories[index];

  const next = useCallback(() => {
    if (index >= stories.length - 1) onClose();
    else setIndex(index + 1);
  }, [index, stories.length, onClose]);

  const prev = useCallback(() => setIndex((i) => Math.max(0, i - 1)), []);

  useEffect(() => {
    onViewed(story.id);
  }, [story.id, onViewed]);

  // Keyboard, scroll lock, and focus trap
  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === 'Tab') {
        const focusable = dialogRef.current?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])');
        if (!focusable || focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      previouslyFocused?.focus?.();
    };
  }, [next, prev, onClose]);

  const topTakeaway = story.fullContent.keyTakeaways[0];

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`Story ${story.rank} of ${stories.length}: ${story.title}`}
      tabIndex={-1}
      className="viewer-in fixed inset-0 z-[70] flex items-center justify-center bg-black outline-none sm:bg-black/90"
    >
      <div className="relative flex h-full w-full max-w-[440px] flex-col overflow-hidden bg-neutral-900 text-[#fff] sm:h-[min(92vh,820px)] sm:rounded-2xl">
        <img
          key={story.id}
          src={story.coverImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90" />

        {/* Progress segments */}
        <div className="relative z-10 flex gap-1 px-3 pt-3" aria-hidden>
          {stories.map((s, i) => (
            <span key={s.id} className="h-[3px] flex-1 overflow-hidden rounded-full bg-[#fff]/30">
              {i < index && <span className="block h-full w-full bg-[#fff]" />}
              {i === index && (
                <span
                  key={story.id}
                  onAnimationEnd={next}
                  className={`block h-full w-full bg-[#fff] ${reduced ? '' : 'story-fill'}`}
                  style={{
                    ['--story-duration' as string]: `${DURATION_MS}ms`,
                    animationPlayState: holding ? 'paused' : 'running',
                  }}
                />
              )}
            </span>
          ))}
        </div>

        {/* Top bar */}
        <div className="relative z-10 flex items-center gap-2.5 px-3 pb-2 pt-3">
          <img src={story.author.avatar} alt="" className="h-8 w-8 rounded-full border border-[#fff]/70 object-cover" />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold">{story.author.name}</p>
            <p className="truncate text-xs text-[#fff]/75">
              {story.category} · {story.readTime}
            </p>
          </div>
          {holding && <Pause className="h-4 w-4 text-[#fff]/80" aria-hidden />}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close stories"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#fff]/15 focus-visible:outline-2 focus-visible:outline-[#fff] cursor-pointer"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Tap zones (press and hold anywhere to pause) */}
        <div
          className="absolute inset-x-0 bottom-52 top-16 z-[5] flex"
          onPointerDown={() => setHolding(true)}
          onPointerUp={() => setHolding(false)}
          onPointerLeave={() => setHolding(false)}
          onPointerCancel={() => setHolding(false)}
        >
          <button type="button" onClick={prev} aria-label="Previous story" className="group h-full w-1/3 cursor-pointer focus-visible:outline-none">
            <ChevronLeft className="ml-2 hidden h-8 w-8 rounded-full bg-black/30 p-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:block" />
          </button>
          <span className="h-full flex-1" />
          <button type="button" onClick={next} aria-label="Next story" className="group flex h-full w-1/3 cursor-pointer items-center justify-end focus-visible:outline-none">
            <ChevronRight className="mr-2 hidden h-8 w-8 rounded-full bg-black/30 p-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:block" />
          </button>
        </div>

        {/* Caption */}
        <div className="relative z-10 mt-auto px-4 pb-5">
          <h2 className="font-display text-[1.75rem] leading-[1.1]">{story.title}</h2>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#fff]/85">{story.subtitle}</p>
          {topTakeaway && (
            <div className="mt-3 rounded-xl bg-[#fff]/15 px-3 py-2 backdrop-blur-md">
              <p className="line-clamp-2 text-sm leading-snug">{topTakeaway}</p>
            </div>
          )}
          <Link
            href={`/articles/${story.id}`}
            className="mt-3.5 flex w-full items-center justify-center rounded-xl bg-[#fff] px-4 py-3 text-sm font-semibold text-neutral-900 hover:bg-neutral-200"
          >
            Read the full story
          </Link>
        </div>
      </div>
    </div>
  );
}
