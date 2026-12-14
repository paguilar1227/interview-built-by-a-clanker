// Test-only harness added by the bug hunt. Not product code.
// @acme/shared is aliased to its source so every git worktree tests its own shared code
// (worktrees symlink node_modules to the main clone, whose dist would otherwise win).
import { defineConfig } from "vitest/config";
import path from "node:path";

const r = (p: string) => path.resolve(__dirname, p);
const alias = {
  "@acme/shared": r("packages/shared/src/index.ts"),
  "~": r("apps/web/src"),
};

export default defineConfig({
  test: {
    coverage: {
      provider: "v8",
      reporter: ["json-summary", "json", "text-summary"],
      include: ["apps/*/src/**/*.{ts,tsx}", "packages/*/src/**/*.ts"],
      exclude: ["**/*.test.*", "**/routeTree.gen.ts", "**/*.d.ts"],
    },
    projects: [
      {
        resolve: { alias },
        test: {
          name: "node",
          environment: "node",
          include: ["apps/api/**/*.test.ts", "packages/shared/**/*.test.ts", "tests/**/*.test.ts"],
          exclude: ["**/node_modules/**", "**/dist/**"],
        },
      },
      {
        resolve: { alias },
        esbuild: { jsx: "automatic" },
        test: {
          name: "web",
          environment: "jsdom",
          include: ["apps/web/**/*.test.{ts,tsx}"],
          exclude: ["**/node_modules/**", "**/dist/**"],
          setupFiles: [r("vitest.setup.web.ts")],
        },
      },
    ],
  },
});
