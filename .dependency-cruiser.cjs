/**
 * Layer rules (planning/ARCHITECTURE.md):
 *   src/contracts  <-  content/  <-  src/engine  <-  src/game   (+ src/platform)
 * contracts import nothing of ours; content imports only contracts and content/_lib;
 * engine is pure (no Phaser, no game, no platform); platform never imports game or engine.
 */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'contracts-are-leaves',
      comment: 'src/contracts may only import other contracts.',
      severity: 'error',
      from: { path: '^src/contracts/' },
      to: { pathNot: '^src/contracts/' },
    },
    {
      name: 'content-imports-contracts-only',
      comment: 'content/ may import only src/contracts and content/ itself (content/_lib for helpers).',
      severity: 'error',
      from: { path: '^content/' },
      to: { pathNot: ['^src/contracts/', '^content/'] },
    },
    {
      name: 'engine-is-pure',
      comment: 'src/engine runs in Node: no Phaser, no game, no platform, no browser-only packages.',
      severity: 'error',
      from: { path: '^src/engine/' },
      to: { path: ['^src/game/', '^src/platform/', 'node_modules/phaser', 'node_modules/@fontsource'] },
    },
    {
      name: 'platform-below-game',
      comment: 'src/platform may not import the game or the engine.',
      severity: 'error',
      from: { path: '^src/platform/' },
      to: { path: ['^src/game/', '^src/engine/', '^content/'] },
    },
    {
      name: 'no-phaser-outside-game',
      comment: 'Only src/game and src/platform may touch Phaser.',
      severity: 'error',
      from: { pathNot: ['^src/game/', '^src/platform/'] },
      to: { path: 'node_modules/phaser' },
    },
    {
      name: 'tests-not-imported',
      severity: 'error',
      from: { pathNot: ['^tests/', '\\.test\\.ts$'] },
      to: { path: ['^tests/', '\\.test\\.ts$'] },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    parser: 'swc',
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
    },
    exclude: { path: ['^dist/', '\\.d\\.m?ts$'] },
  },
};
