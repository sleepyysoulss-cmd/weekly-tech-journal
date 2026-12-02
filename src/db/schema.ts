import { pgTable, uuid, varchar, text, timestamp, integer, jsonb, index } from "drizzle-orm/pg-core";

export type EntrySource = { title: string; url: string; outlet?: string | null };

export const entries = pgTable(
  "entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: varchar("title", { length: 200 }).notNull(),
    subtitle: varchar("subtitle", { length: 300 }),
    category: varchar("category", { length: 50 }),
    author: varchar("author", { length: 100 }),
    authorRole: varchar("author_role", { length: 100 }),
    authorAvatar: text("author_avatar"),
    imageUrl: text("image_url"),
    content: text("content").notNull(),
    takeaways: jsonb("takeaways").$type<string[]>().notNull().default([]),
    sources: jsonb("sources").$type<EntrySource[]>().notNull().default([]),
    rank: integer("rank"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [
    // Newest-first listing is the hot path; category filter and rank sort are the next two.
    index("entries_created_at_idx").on(t.createdAt.desc()),
    index("entries_category_idx").on(t.category),
    index("entries_rank_idx").on(t.rank),
  ],
);

export type Entry = typeof entries.$inferSelect;
export type NewEntry = typeof entries.$inferInsert;
