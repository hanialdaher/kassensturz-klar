// @lovable.dev/vite-tanstack-config already handles
// or the app will break with duplicate plugins
// - TanStack devtools (dev-only, first plugin)
// - nitro (build-only using cloudflare-functions)
// React/TanStack dedupe, error logger, etc.
// Never set ssr.external or resolve.external
// the build fails. Never add compression here -
// hosting already compresses at the edge.
// You can pass additional config via define
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  build: {
    outDir: "dist",
  },
});
