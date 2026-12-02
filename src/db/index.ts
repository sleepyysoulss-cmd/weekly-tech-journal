import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

type Db = ReturnType<typeof create>;

function create(url: string) {
  return drizzle({ client: neon(url), schema });
}

let cached: Db | undefined;

/**
 * Lazy accessor: the connection is created on first use, not at import time,
 * so `next build` and unrelated routes never crash when DATABASE_URL is unset.
 */
export function getDb(): Db {
  if (cached) return cached;
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  cached = create(url);
  return cached;
}
