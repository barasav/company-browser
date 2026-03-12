/**
 * Postgres client for server-side use (API routes, scripts).
 * Uses connection pool for efficient connection handling.
 */

import { Pool } from "pg";

let _pool: Pool | null = null;

const DEFAULT_LOCAL_URL = "postgresql://localhost/company_browser";

export function getPool(): Pool {
  if (!_pool) {
    const databaseUrl =
      process.env.DATABASE_URL ??
      (process.env.NODE_ENV !== "production" ? DEFAULT_LOCAL_URL : undefined);
    if (!databaseUrl) {
      throw new Error(
        "Missing DATABASE_URL. Set it in .env.local (e.g. postgresql://localhost/company_browser)"
      );
    }
    _pool = new Pool({
      connectionString: databaseUrl,
      max: 10,
      idleTimeoutMillis: 30000,
    });
  }
  return _pool;
}
