import { defineConfig } from "vitest/config";

// Separate from vite.config.ts: the React Router plugin builds the app and
// isn't meant to run under Vitest. Unit tests cover pure logic in app/.
export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    include: ["app/**/*.test.ts"],
    environment: "node",
  },
});
