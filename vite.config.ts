import { defineConfig } from 'vitest/config';

export default defineConfig(({ mode }) => ({
  // Test hooks exist in every mode except the release build (browser checks build with `--mode e2e`);
  // see src/game/testHooks.d.ts.
  define: { __TEST_HOOKS__: JSON.stringify(mode !== 'production') },
  base: './',
  build: {
    target: 'es2022',
    // Keep the expanded family catalog and campaign under the per-chunk transfer limit.
    rolldownOptions: {
      output: {
        strictExecutionOrder: true,
        codeSplitting: {
          includeDependenciesRecursively: false,
          groups: [
            { name: 'campaign', test: /src[\\/]game[\\/]campaign[\\/]/ },
            { name: 'screens', test: /src[\\/]game[\\/]ui[\\/]screens[\\/]/ },
            { name: 'battle', test: /src[\\/]engine[\\/]battle[\\/]/ },
            { name: 'progression', test: /src[\\/]engine[\\/]progression[\\/]/ },
            { name: 'families', test: /content[\\/]families[\\/].+[\\/]data\.ts$/, maxSize: 950000 },
            { name: 'regions', test: /content[\\/]regions[\\/]/, maxSize: 400000 },
            { name: 'world', test: /src[\\/]game[\\/]world[\\/]/, maxSize: 340000 },
          ],
        },
      },
    },
    chunkSizeWarningLimit: 2000,
  },
  test: {
    include: ['src/**/*.test.ts', 'content/**/*.test.ts', 'tests/**/*.test.ts', 'tools/**/*.test.ts'],
    environment: 'node',
  },
}));
