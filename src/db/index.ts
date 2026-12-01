import "server-only";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { sql?: ReturnType<typeof postgres> };

function client() {
  // No connection is opened until the first query, so a missing URL only fails when data is requested.
  const url = process.env.DATABASE_URL ?? "postgres://missing-database-url@127.0.0.1:1/none";
  // prepare:false is required for Supabase's transaction pooler (port 6543).
  return postgres(url, { prepare: false, max: 5 });
}

const sql = globalForDb.sql ?? client();
if (process.env.NODE_ENV !== "production") globalForDb.sql = sql;

export const db = drizzle(sql, { schema });
export { schema };
