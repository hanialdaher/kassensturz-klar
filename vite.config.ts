
// @lovable.dev/vite-tanstack-config already handles
// TanStack Start, Nitro, React and other plugins.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
    spa: {
      enabled: true,
      prerender: {
        outputPath: "/index.html",
      },
    },
  },
  build: {
    outDir: "dist",
  },
});
