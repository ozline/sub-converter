import type { Config } from "drizzle-kit";

// Default: local SQLite for `drizzle-kit generate` and `drizzle-kit studio`.
// The same migration SQL files are also applied to Cloudflare D1 via wrangler
// (see README for the `db:migrate:d1` and `db:migrate:d1:remote` scripts).
export default {
  schema: "./server/db/schema.ts",
  out: "./drizzle",
  dialect: "sqlite",
  dbCredentials: {
    url: "./data/sub-converter.db",
  },
} satisfies Config;
