// Augment the CloudflareEnv interface provided by @opennextjs/cloudflare with
// the project-specific bindings declared in wrangler.jsonc.
//
// This gives full TypeScript type coverage for `env.DB` retrieved via
// `getCloudflareContext()` throughout the codebase.

import "@opennextjs/cloudflare";

declare global {
  interface CloudflareEnv {
    /** D1 database binding (see wrangler.jsonc → d1_databases) */
    DB: D1Database;
  }
}
