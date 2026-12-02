import { and, asc, count, desc, eq, getTableColumns, ilike, or, sql, type SQL } from "drizzle-orm";
import { getDb } from "@/db";
import { entries, type NewEntry } from "@/db/schema";
import type { CreateEntryInput, ListQuery } from "@/lib/validation";

/** Escape LIKE wildcards so user input is matched literally. */
const likePattern = (q: string) => `%${q.replace(/[\\%_]/g, "\\$&")}%`;

const allColumns = getTableColumns(entries);
const summaryColumns = Object.fromEntries(
  Object.entries(allColumns).filter(([name]) => name !== "content" && name !== "sources"),
) as Omit<typeof allColumns, "content" | "sources">;

export async function listEntries(query: ListQuery) {
  const db = getDb();
  const filters: SQL[] = [];
  if (query.category) filters.push(eq(entries.category, query.category));
  if (query.q) {
    const p = likePattern(query.q);
    const match = or(ilike(entries.title, p), ilike(entries.subtitle, p), ilike(entries.author, p));
    if (match) filters.push(match);
  }
  const where = filters.length ? and(...filters) : undefined;

  const order =
    query.sort === "oldest"
      ? [asc(entries.createdAt)]
      : query.sort === "rank"
        ? [sql`${entries.rank} asc nulls last`, desc(entries.createdAt)]
        : [desc(entries.createdAt)];

  const base = query.view === "summary" ? db.select(summaryColumns) : db.select();

  // Run the page and the total in parallel (two round trips become one wait).
  const [rows, [totalRow]] = await Promise.all([
    base.from(entries).where(where).orderBy(...order).limit(query.limit).offset(query.offset),
    db.select({ total: count() }).from(entries).where(where),
  ]);

  return { rows, total: totalRow?.total ?? 0 };
}

export async function getEntry(id: string) {
  const [row] = await getDb().select().from(entries).where(eq(entries.id, id));
  return row ?? null;
}

export async function insertEntry(input: CreateEntryInput) {
  const values: NewEntry = { ...input };
  const [row] = await getDb().insert(entries).values(values).returning();
  return row;
}

export async function patchEntry(id: string, patch: Partial<CreateEntryInput>) {
  const [row] = await getDb()
    .update(entries)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(entries.id, id))
    .returning();
  return row ?? null;
}

export async function removeEntry(id: string) {
  const [row] = await getDb().delete(entries).where(eq(entries.id, id)).returning({ id: entries.id });
  return row ?? null;
}
