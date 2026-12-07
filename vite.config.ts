import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  // Test hooks exist in every mode except the release build (browser checks build with `--mode e2e`);
  // see src/game/testHooks.d.ts.
  define: { __TEST_HOOKS__: JSON.stringify(mode !== 'production') },
  base: './',
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 2000,
  },
  test: {
    include: ['src/**/*.test.ts', 'content/**/*.test.ts', 'tests/**/*.test.ts', 'tools/**/*.test.ts'],
    environment: 'node',
  },
}));
