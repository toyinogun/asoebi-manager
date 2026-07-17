import { defineConfig } from "vitest/config";
import path from "node:path";

// Self-sufficient: globalSetup builds, seeds a dedicated DB, and starts the
// Next.js server on http://localhost:3000 (mirrors playwright's webServer),
// then tears it down. No dev server needs to be running.
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  test: {
    include: ["tests/security/**/*.test.ts"],
    globalSetup: ["tests/security/global-setup.ts"],
    environment: "node",
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
