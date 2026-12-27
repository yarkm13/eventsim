// Kept apart from vite.config.ts: the React Router plugin is for the app and does not work under Vitest.
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Only the source folder: git worktrees under .claude/ have tests of their own.
  test: { include: ['src/**/*.test.{ts,tsx}'] },
});
