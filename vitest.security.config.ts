import { defineConfig } from "vitest/config";
import path from "node:path";

// Runs against a live server on http://localhost:3000 (see package.json).
export default defineConfig({
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
  test: {
    include: ["tests/security/**/*.test.ts"],
    environment: "node",
    fileParallelism: false,
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
