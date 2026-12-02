'use client';

import { useCallback, useSyncExternalStore } from 'react';

/**
 * A Set of ids persisted in localStorage (likes, saved stories, viewed stories).
 * Every component using the same key stays in sync, including across tabs.
 */
const EMPTY: ReadonlySet<string> = new Set();
const listeners = new Map<string, Set<() => void>>();
const cache = new Map<string, { raw: string | null; value: ReadonlySet<string> }>();

function read(key: string): ReadonlySet<string> {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    /* storage unavailable: behave as empty */
  }
  const hit = cache.get(key);
  if (hit && hit.raw === raw) return hit.value; // stable reference between reads

  let value: ReadonlySet<string> = EMPTY;
  if (raw) {
    try {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) value = new Set(parsed.filter((v): v is string => typeof v === 'string'));
    } catch {
      /* corrupt value: ignore */
    }
  }
  cache.set(key, { raw, value });
  return value;
}

/** Persist, or keep the choice in memory for this visit when storage is blocked. */
function write(key: string, value: ReadonlySet<string>) {
  try {
    localStorage.setItem(key, JSON.stringify([...value]));
  } catch {
    cache.set(key, { raw: null, value });
  }
}

function emit(key: string) {
  listeners.get(key)?.forEach((fn) => fn());
}

export function useStoredSet(key: string) {
  const subscribe = useCallback(
    (onChange: () => void) => {
      let set = listeners.get(key);
      if (!set) listeners.set(key, (set = new Set()));
      set.add(onChange);
      const onStorage = (e: StorageEvent) => {
        if (e.key === key) onChange();
      };
      window.addEventListener('storage', onStorage);
      return () => {
        set.delete(onChange);
        window.removeEventListener('storage', onStorage);
      };
    },
    [key],
  );

  const value = useSyncExternalStore(subscribe, () => read(key), () => EMPTY);

  const toggle = useCallback(
    (id: string) => {
      const next = new Set(read(key));
      if (!next.delete(id)) next.add(id);
      write(key, next);
      emit(key);
    },
    [key],
  );

  const add = useCallback(
    (id: string) => {
      const current = read(key);
      if (current.has(id)) return;
      write(key, new Set([...current, id]));
      emit(key);
    },
    [key],
  );

  return { value, toggle, add };
}
