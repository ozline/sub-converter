import type { NextConfig } from "next";
import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";

// Sets up the Wrangler platform proxy during `next dev` so that
// `getCloudflareContext()` works the same way in both local and production.
initOpenNextCloudflareForDev();

const nextConfig: NextConfig = {
  // Prevent better-sqlite3 (a native addon) from being bundled into the
  // Cloudflare Workers output. It is only used in the local-dev code path
  // and is never loaded inside a Worker at runtime.
  serverExternalPackages: ["better-sqlite3"],
};

export default nextConfig;
