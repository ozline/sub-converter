import * as schema from "./schema";

export { schema };

// ─── Cloudflare D1 ───────────────────────────────────────────────────────────

export function getD1Db(d1: D1Database) {
  // Lazy require so this import is never bundled into the local-dev path.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { drizzle } = require("drizzle-orm/d1") as typeof import("drizzle-orm/d1");
  return drizzle(d1, { schema });
}

// ─── Local SQLite (development only) ─────────────────────────────────────────

// These packages are excluded from the Cloudflare Workers bundle via
// `serverExternalPackages` in next.config.ts. They only execute inside the
// local Node.js dev server.
// eslint-disable-next-line @typescript-eslint/no-require-imports
const getLocalDb = (() => {
  let cached: ReturnType<typeof import("drizzle-orm/better-sqlite3").drizzle<typeof schema>> | undefined;

  return function () {
    if (!cached) {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { drizzle } = require("drizzle-orm/better-sqlite3") as typeof import("drizzle-orm/better-sqlite3");
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const Database = require("better-sqlite3") as typeof import("better-sqlite3");
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const path = require("path") as typeof import("path");
      const sqlite = new Database(
        path.join(process.cwd(), "data", "sub-converter.db")
      );
      sqlite.pragma("journal_mode = WAL");
      sqlite.pragma("foreign_keys = ON");
      cached = drizzle(sqlite, { schema });
    }
    return cached;
  };
})();

export { getLocalDb };

// ─── Auto-detecting helper ────────────────────────────────────────────────────
// Returns a D1-backed db when running inside Cloudflare Workers; falls back to
// the local SQLite file otherwise (i.e. during `next dev`).

export async function getDb() {
  try {
    const { getCloudflareContext } = await import("@opennextjs/cloudflare");
    const { env } = await getCloudflareContext({ async: true });
    if (env.DB) {
      return getD1Db(env.DB);
    }
  } catch {
    // Not in a Cloudflare context — fall through to local SQLite.
  }
  return getLocalDb();
}
