import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    // Puzzle uniqueness is a real search over run-sum constraints, so the
    // generator and solver suites are legitimately slow. The default 5s cap
    // made those suites flaky under parallel load rather than catching bugs.
    testTimeout: 60000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@content": path.resolve(__dirname, "./content"),
    },
  },
});
