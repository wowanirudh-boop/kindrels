# Architecture

The integrated architecture for Kindrels: Eight Horizons. It is drawn from the eight area drafts in this folder and the cross-check in `REVIEW.md`. The drafts hold the detailed designs; where a draft and this file disagree, this file and the resolutions in `REVIEW.md` §1–4 win.

## Stack

Phaser 4 (pinned), TypeScript in strict mode, Vite, Vitest and Playwright, as in the earlier prototype. dependency-cruiser enforces the layer rules. Fonts are bundled locally. The reasons and alternatives are in `architecture-tooling.md` §3.1.

## Layers

```
contracts  <-  content  <-  engine  <-  game   (+ platform)
 (types)       (data)      (pure rules,      (Phaser, DOM, audio,
                            runs in Node)     storage, input)
```

- **`src/contracts`** holds types and pure helper signatures, with no runtime imports. The integrator owns it. A contract changes only through a small pull request whose title starts with `contract:`.
- **`content/`** holds data files. They import only `contracts` and `content/_lib`, and register automatically: a new file needs no edit to a shared index.
- **`src/engine`** holds the pure rules. It uses no Phaser and no DOM. It receives content as a parameter, so tests can inject fixture content.
- **`src/game`** and **`src/platform`** hold the Phaser scenes, the UI and the browser adapters.
- **Determinism.** All randomness goes through the seeded, integer-based `Rng` contract, never `Math.random`. The battle and the AI use separate random streams. The AI sees only what its side may legally know.
- **Saves.** Each area owns a versioned save section with its own migrations. Saved games from every release are kept as test fixtures and must still load.

## Source layout (owner per directory)

Layers `src/contracts` ← `content/` ← `src/engine` ← `src/game` (+ `src/platform`), enforced by dependency-cruiser; `content/` imports only contracts and `content/_lib`.

```
src/contracts/                 integrator (ids, form, kindrel, move, battle, world, trainer, story,
                               art schema, save slice, rng, input, ui service)
src/engine/
  rng/ save/                   architecture
  battle/{core,types,effects,field,features,doubles,view,sim}/   combat
  ai/ scaling/                 trainers-competition
  trainers/ competition/ rivals/ halls/   trainers-competition
  progression/                 creatures-progression (bands, stats, xp, ep, evolution, expertise,
                               talents, library, learnsets, combos, capture, kindrel, history, pipeline)
  world/{format,encounters,traversal,travel,validate}/  script/   world-regions
  story/                       story
  art-render/                  creature-design (pure FormArt → SVG, metrics)
src/game/
  boot/ testApi.ts art/bake/   architecture       art/kindrel/   creature-design
  world/                       world-regions      battle/launcher.ts   combat
  battle/ ui/{kit,screens,types,strings}/   ui-ux
src/platform/storage/ audio/   architecture       platform/input/ viewport/   ui-ux
content/
  _lib/ index.ts aliases.ts    architecture
  types/ moves/                combat
  items/ talents/ combos/      creatures-progression
  classes/ calls/ archetypes/  trainers-competition
  catalog/ art/plans/          creature-design
  families/<id>/{brief,art,data}.ts   family production tracks
  regions/<id>/world/          world-regions    regions/<id>/trainers/   trainers-competition
  regions/<id>/story/          story            hub/{world,story}/       world-regions / story
  story/{bible.md,cast,rivals}/  story
tests/
  contracts/ fixtures/content/ integrator       fixtures/saves/   architecture
  sim/battles/                 combat           sim/campaign/     architecture (+ owners' scenarios/)
  e2e/                         architecture; e2e/screens ui-ux; e2e/world world-regions
tools/  namescan provenance budget: architecture; art-review catalog-solver: creature-design;
        learnset-gen catalog-report: creatures-progression; compile-areas: world-regions
```


## Checks on every pull request

Type-check, lint, layer rules, unit and contract tests, content validation, a ban on `Math.random` in the pure layers, the franchise-name scan, and a build. Battle replays, a campaign smoke run and browser tests at desktop and phone sizes join as their tracks land (`TRACKS.md`).
