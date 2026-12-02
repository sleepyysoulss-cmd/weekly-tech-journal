/* eslint-disable @next/next/no-img-element -- covers and avatars come from arbitrary editor-supplied hosts */
'use client';

import { useParams, useRouter } from 'next/navigation';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Clock,
  ExternalLink,
  Heart,
  Link2,
} from 'lucide-react';
import { EDITIONS } from '@/data/mockEditions';
import { useStoredSet } from '@/lib/useStoredSet';


export default function ArticlePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const likes = useStoredSet('wtj:likes');
  const saves = useStoredSet('wtj:saved');

  // Reading progress: written straight to the DOM so scrolling never re-renders the page.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${ratio})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const allArticles = EDITIONS.flatMap((edition) => edition.stories);
  const article = allArticles.find((story) => story.id === params.id);

  if (!article) {
    return (
      <main className="min-h-screen bg-paper px-6 py-24 text-center">
        <h1 className="font-display text-4xl text-zinc-900">
          Story not found
        </h1>
        <p className="mt-3 text-zinc-600">
          This story may have moved or the link may be incorrect.
        </p>
        <button
          onClick={() => router.push('/')}
          className="mt-6 rounded-full bg-zinc-900 px-5 py-3 text-sm text-white"
        >
          Back to the journal
        </button>
      </main>
    );
  }

  const currentIndex = allArticles.findIndex(
    (story) => story.id === article.id
  );

  const previousArticle =
    currentIndex > 0 ? allArticles[currentIndex - 1] : null;

  const nextArticle =
    currentIndex < allArticles.length - 1
      ? allArticles[currentIndex + 1]
      : null;

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy this article link:', window.location.href);
    }
  };

  return (
    <main className="min-h-screen bg-paper text-zinc-900">
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-paper/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-2 px-3 sm:px-6">
          <button
            onClick={() => router.push('/')}
            className="inline-flex h-9 items-center gap-1.5 rounded-full pl-2 pr-3 text-sm font-medium text-zinc-800 hover:bg-zinc-100 cursor-pointer"
          >
            <ArrowLeft className="h-5 w-5" />
            Journal
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => likes.toggle(article.id)}
              aria-pressed={likes.value.has(article.id)}
              aria-label={likes.value.has(article.id) ? 'Remove like' : 'Like this story'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-800 hover:bg-zinc-100 cursor-pointer"
            >
              <Heart className={`h-5 w-5 ${likes.value.has(article.id) ? 'fill-red-500 text-red-500' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => saves.toggle(article.id)}
              aria-pressed={saves.value.has(article.id)}
              aria-label={saves.value.has(article.id) ? 'Remove from saved' : 'Save this story'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-zinc-800 hover:bg-zinc-100 cursor-pointer"
            >
              <Bookmark className={`h-5 w-5 ${saves.value.has(article.id) ? 'fill-zinc-900' : ''}`} />
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label="Copy link to this story"
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-100 cursor-pointer"
            >
              {copied ? <Check className="h-5 w-5 text-emerald-600" /> : <Link2 className="h-5 w-5" />}
              <span className="hidden sm:inline" role="status" aria-live="polite">
                {copied ? 'Link copied' : 'Share'}
              </span>
            </button>
            <ThemeToggle variant="icon" />
          </div>
        </div>
        <div className="h-[2px] w-full bg-transparent" aria-hidden>
          <div ref={progressRef} className="story-ring h-full origin-left" style={{ transform: 'scaleX(0)' }} />
        </div>
      </header>

      <article className="mx-auto max-w-3xl px-4 py-6 sm:px-8 sm:py-10">
        <div className="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-zinc-500">
          <span>#{String(article.rank).padStart(2, '0')}</span>
          <span>·</span>
          <span>{article.category}</span>
          <span>·</span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {article.readTime}
          </span>
        </div>

        <h1 className="font-display text-4xl leading-[1.05] tracking-tight sm:text-6xl">
          {article.title}
        </h1>

        <p className="mt-3 text-base leading-relaxed text-zinc-600 sm:text-lg">
          {article.subtitle}
        </p>

        <div className="mt-5 flex items-center gap-3 border-y border-zinc-200 py-3">
          <img
            src={article.author.avatar}
            alt={article.author.name}
            className="h-11 w-11 rounded-full object-cover"
          />
          <div>
            <p className="text-sm font-semibold">{article.author.name}</p>
            <p className="mt-1 text-xs text-zinc-500">
              {article.author.role} · {article.publishedDate}
            </p>
          </div>
        </div>

        <img
          src={article.coverImage}
          alt={article.title}
          className="mt-5 max-h-[460px] w-full rounded-xl object-cover"
        />

        {article.fullContent.keyTakeaways.length > 0 && (
          <section className="mt-6 rounded-xl border border-zinc-200 bg-white p-4 sm:p-6">
            <h2 className="font-display text-2xl">
              Key takeaways
            </h2>
            <ul className="mt-3 space-y-2.5">
              {article.fullContent.keyTakeaways.map((takeaway, index) => (
                <li key={index} className="flex gap-3 text-sm leading-relaxed text-zinc-700">
                  <span className="w-6 shrink-0 font-bold tabular-nums text-zinc-400">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span>{takeaway}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {article.fullContent.quote && (
          <blockquote className="my-7 border-l-2 border-zinc-400 pl-4">
            <p className="font-display text-2xl italic leading-snug text-zinc-800">
              “{article.fullContent.quote.text}”
            </p>
            <cite className="mt-3 block text-sm not-italic text-zinc-500">
              — {article.fullContent.quote.attribution}
            </cite>
          </blockquote>
        )}

        <div className="mt-6 space-y-5">
          {article.fullContent.paragraphs.map((paragraph, index) => (
            <p
              key={index}
              className="text-[17px] leading-8 text-zinc-700"
            >
              {paragraph}
            </p>
          ))}
        </div>

        {article.fullContent.sources.length > 0 && (
          <section className="mt-9 border-t border-zinc-200 pt-6">
            <h2 className="font-display text-2xl">
              Sources and further reading
            </h2>
            <ul className="mt-3 space-y-2.5">
              {article.fullContent.sources.map((source, index) => (
                <li key={index}>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start justify-between gap-3 rounded-lg border border-zinc-200 bg-white p-4 hover:border-zinc-400"
                  >
                    <span>
                      <span className="block text-sm font-medium text-zinc-900">
                        {source.title}
                      </span>
                      <span className="mt-1 block text-xs text-zinc-500">
                        {source.outlet}
                      </span>
                    </span>
                    <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-zinc-400" />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav className="mt-9 grid grid-cols-1 gap-3 border-t border-zinc-200 pt-6 sm:grid-cols-2">
          {previousArticle ? (
            <button
              onClick={() => router.push(`/articles/${previousArticle.id}`)}
              className="rounded-xl border border-zinc-200 bg-white p-5 text-left hover:border-zinc-400"
            >
              <span className="flex items-center gap-2 text-xs text-zinc-500">
                <ArrowLeft className="h-3.5 w-3.5" />
                Previous story
              </span>
              <span className="mt-2 block text-sm font-semibold">
                {previousArticle.title}
              </span>
            </button>
          ) : (
            <div />
          )}

          {nextArticle && (
            <button
              onClick={() => router.push(`/articles/${nextArticle.id}`)}
              className="rounded-xl border border-zinc-200 bg-white p-5 text-left hover:border-zinc-400 sm:text-right"
            >
              <span className="flex items-center gap-2 text-xs text-zinc-500 sm:justify-end">
                Next story
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
              <span className="mt-2 block text-sm font-semibold">
                {nextArticle.title}
              </span>
            </button>
          )}
        </nav>
      </article>
    </main>
  );
}
