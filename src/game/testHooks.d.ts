/**
 * True in dev, unit tests and the browser-check build (`vite build --mode e2e`); false in the release build;
 * the bundler replaces it with a literal (vite.config.ts). Guard every test hook
 * with `if (__TEST_HOOKS__)` directly: the bundler only removes the dead branch when the literal
 * sits in the condition itself, not behind an imported constant.
 */
declare const __TEST_HOOKS__: boolean;
