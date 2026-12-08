# Architecture and tooling plan (draft)

Area: architecture-tooling. Draft for the reviewer and the integrator. Confidence labels: **high** = checked against the MVP code or the design document; **medium** = reasoned estimate; **low** = needs measurement.

## 1. Scope

This area covers:
- the tech stack, repository layout, layer rules and module ownership;
- how content is registered, the save system, determinism, and performance budgets for 800 forms;
- build, deployment and continuous integration;
- the testing strategy and harnesses;
- the MVP port-or-rewrite list;
- the integrator workflow and the track brief template.

It leaves to other areas:
- **combat**: battle rules, the engine, AI and the type chart;
- **creatures-progression**: the form, XP, expertise, EP, talent and move data;
- **trainers-competition**: classes, Calls, rivals and championships;
- **world-regions**: areas, scaling and encounters;
- **story**: flags and scripts;
- **creature-design**: the style guide, art and rigs;
- **ui-ux**: scenes, menus, sprite sizing and input feel.

This area provides the containers, harnesses and contracts they plug into. Their content and rules are theirs.

## 2. Binding inputs

- **§4 v0.50**: 800 distinct forms, 200 per region (60 exclusive, 140 shared). The registry and the asset pipeline must scale to this.
- **§4 v0.51 (owner direction)**:
  - content volume is not a constraint;
  - the game is 2D/2.5D like the MVP;
  - "careful planning, clear code structure and independent parallel work tracks".
- **§4 v0.53/v0.54**:
  - separate repository;
  - the MVP is frozen;
  - all creature art is simplified code-drawn vector art by the assistant;
  - a pilot and per-batch review gates: silhouette, same-scale line-up, type readability. These need tooling.
- **§3 (approved 2026-12-06)**: region of capture is recorded per individual. Saves must store it permanently.
- **§3 v0.49**: separate regional and lifetime team presets are saved.
- **§5 v0.51/v0.53**: championship checkpoints (64-trainer stage, High Council, champion, rival). Saves must persist the stage state.
- **§10 v0.51**: scaling is formula-based and fixed on first entry. Saves store the completed-region count at entry, and levels are recomputed deterministically from it.
- **§11 v0.51**: type expertise only, per individual (19 values).
- **§14 v0.30/v0.32**: a permanent move library with per-move mastery. Drives save size.
- **§17 v0.35**: singles, doubles and special formats. The harness must handle any number of slots per side.
- **§20 (approved 2026-12-06)**: four difficulties, changeable outside battle; fair AI with "no hidden manipulation of RNG" and no access to unexecuted commands. This drives the RNG-stream and AI-view design.
- **§23 v0.46**: permanent lifetime records per individual. The largest save-size driver.
- **§26**:
  - no copied names or assets;
  - an asset provenance register;
  - franchise names stay out of code and data (also CLAUDE.md).
- **R04**: no individual-value or effort-value stats.
- **§26 v0.53 / CLAUDE.md**: no riding.
- **CLAUDE.md**:
  - `claude/<track>` branches and pull requests into `main`;
  - only the integrator merges, one pull request at a time;
  - checks are listed in `planning/TRACKS.md`;
  - minor decisions are recorded in `planning/DECISIONS.md`;
  - no secrets and no model identifiers in files.
- **§24/§25 (proposal, adopted)**: build a vertical slice before multiplying content. The CI and simulation gates are designed around it.

## 3. Design

### 3.1 Tech stack: keep Phaser 4 + TypeScript + Vite (recommended, confidence high)

| Option | For | Against |
|---|---|---|
| **Phaser 4 + TS + Vite + Vitest + Playwright** (MVP stack) | Proven by the MVP: a headless engine shared by the game, tests and simulations; runtime SVG baking; Playwright screenshots; Workers deploy. Agents write TypeScript well. Small web payload. | Phaser 4 is young and has fewer examples. The MVP scenes grew into files of about 1,700 lines (a structure problem, not an engine one). |
| PixiJS + own framework | Lighter, full control. | Scenes, input, tweens, cameras and the tilemap must be rebuilt. Weeks of engine work for no player-facing gain. |
| Godot 4 web export | Strong editor and 2.5D tools. | Web builds of tens of MB load slowly on phones. GDScript cannot share the pure TS engine with Node simulations. Editor-centric scene files merge badly across parallel tracks. |
| Unity WebGL | Mature. | Heavy web payload, licence terms, binary scene merges. |
| DOM/React UI over a canvas | Good for menu-heavy screens. | Two rendering models. ui-ux may still choose DOM overlays for some menus; the layout allows it under `src/game/ui`. |

The toolchain:
- the current Node LTS, pinned in `.nvmrc`;
- TypeScript 7 in strict mode, as in the MVP;
- Vite 8, Vitest 5 and Playwright, all pinned;
- Biome for format and lint, with `noRestrictedImports` and a ban on `Math.random` in pure code;
- dependency-cruiser for the layer rules;
- `@fontsource` fonts bundled locally, which keeps screenshots deterministic.

Phaser is pinned to an exact version and imported only under `src/game` and `src/art/runtime`.

### 3.2 Layers

```
contracts  ← content  ← engine  ← game
    ↑           ↑         ↑
  (types)    (data)   (pure rules, Node-runnable)   game = Phaser, DOM, audio, storage
```

- `src/contracts`: types and pure helper signatures only, with no runtime imports.
- `src/content`: data files. They import only `contracts` and `content/_lib` helpers.
- `src/engine`: pure rules (battle, progression, world rules, save logic). No Phaser and no DOM. It receives content as a `ContentDb` parameter and never imports `src/content`, so tests inject fixture content.
- `src/game`: Phaser scenes and UI. It wires `content/index.ts` into the engine.
- `src/platform`: browser adapters (storage, input, audio, viewport).

dependency-cruiser fails CI on any upward or sideways import. The engine sub-domains (`engine/battle`, `engine/progression`, …) may import each other only through their `index.ts`.

### 3.3 Content format and registration

TypeScript data files, auto-registered with `import.meta.glob`. This is the MVP pattern, and it worked.

- **One family per file** (`src/content/families/<family-id>.ts`), matching the one design brief per family (§4 v0.54). The file exports `FAMILY = defineFamily({...})` with every form's data. The art lives in a sibling `src/content/art/<family-id>.art.ts`, owned by creature-design, so stat edits and art edits never touch the same file.
- **Moves, talents and items** live in `src/content/{moves,talents,items}/<group>.ts`.
- **Each region** has its own `src/content/regions/<region-id>/{region.ts, areas/*.ts, trainers/*.ts, story/*.ts}`.
- **Registration**: `src/content/index.ts` globs every folder, merges the results in sorted path order, and builds `ContentDb`. Duplicate ids throw in tests and log in production.
- **Ids**:
  - lowercase kebab-case strings, unique per kind;
  - **never renamed once merged**, because saves reference them;
  - a rename goes through `src/content/aliases.ts`, which maps old ids to new ones and is applied on load.
- **TypeScript rather than JSON**: type-checked, art is code anyway, and comments carry design rationale. Data objects must stay JSON-compatible (no functions except in `*.art.ts` and engine hooks), so tools can export them.
- **Provenance (§26)**:
  - every art module declares `provenance: { method: 'code-vector', author: 'assistant', brief: '<family-id>' }`;
  - `tools/provenance` generates `docs/PROVENANCE.md` at build time;
  - a contract test fails if any provenance is missing.

### 3.4 Determinism and RNG

- **The RNG**: `createRng(seed)` is a small-state PRNG. The MVP's mulberry32 is ported, with a fork function.
- **Streams**: every consumer forks a labelled stream.
  - `battleSeed = hash(saveSeed, battleCounter)`;
  - inside a battle, the streams are `battle.fork('rules')`, `fork('ai:<side>')` and `fork('capture')`.
  - AI choices therefore never consume the rolls that decide outcomes, which keeps the §20 promise of "no hidden manipulation of RNG" testable.
- **No hidden information**: AI functions receive a `SideView` (what that side may legally know), never the `BattleState`. They are not given the unexecuted choices of the opponent (§20). dependency-cruiser forbids `engine/battle/ai` from importing the engine's internal state module.
- **No clocks or `Math.random` in the engine**: banned by lint. The MVP has 38 `Math.random` calls outside tests, which shows why a lint rule is needed.
- **Replays**: a battle is fully described by `BattleSetup + seed + choices[]`, so logs are replayable and hashable (§3.8).

### 3.5 The save system

**Storage.** IndexedDB, through a 40-line wrapper, with a localStorage fallback and an in-memory backend for tests.

Size estimate per Kindrel (confidence medium):

| Item | Size |
|---|---|
| Core (form, level, XP, EP, origin region and capture data) | 200 B |
| Expertise, sparse 19 values | 150 B |
| Move library, 30 moves × about 25 B (with mastery and variant) | 750 B |
| Talents and equipped moves | 200 B |
| Lifetime record: counters 300 B, plus 20 capped notable events × 60 B | 1.5 KB |
| **Total** | **about 2.8 KB** |

A collector with 600 Kindrels reaches about 1.7 MB per slot, plus world, rival and story state. Several slots would exceed localStorage's limit of about 5 M characters. Hence IndexedDB.

**Envelope.**

```ts
interface SaveEnvelope {
  format: 'kindrels-save'; schema: number;        // envelope version
  gameVersion: string; savedAt: string; seed: number;
  slices: Record<string, { v: number; data: unknown }>;
  checksum: string;                               // FNV-1a of the JSON slices, detects truncation
}
```

**Slices let parallel tracks add save data without sharing a file.** Each domain registers its own slice, with its own version and migrations, from its own folder (`src/engine/<domain>/save.ts`). A glob collects them. Examples:
- `party` and `storage` (creatures-progression);
- `world` (world-regions: visited areas, region-entry counts per §10 v0.51, flags);
- `championship` (trainers-competition: stage checkpoints per §5);
- `rivals`, `story`, `settings` (with difficulty, §20) and `trainer` (class and Calls).

**Migration rules.**
- A slice's `migrate` is a list of pure steps, `vN → vN+1`. Load runs every step from the stored `v` to the current version.
- Unknown slices are kept untouched, so a downgrade does not lose data.
- Steps are never edited after release. A fix is a new step.
- Content id aliases (§3.3) are applied after migration.
- Saving never writes a slice that fails its own `validate`. The game keeps the last good save instead and reports an error.

**Atomicity and recovery.**
- Each save is one IndexedDB transaction that writes `slot` and moves the previous value to `slot.backup`.
- If the checksum or the parse fails on load, the backup is offered.
- Export and import of a `.kindrels.json` file covers device moves and bug reports.

**Golden save fixtures.** Every tagged release adds a save to `tests/fixtures/saves/`. A contract test loads each one through the full migration chain and checks it against the current validators.

**When to save.** At safe points: area change, after a battle, menu close, and championship stage transitions. Never in the middle of a battle. A championship stage resumes from its checkpoint (§5 v0.51).

### 3.6 Performance for 800 forms

The budgets below are measured by CI or nightly jobs. The numbers are starting targets (confidence low until the vertical slice is profiled).

| Budget | Target |
|---|---|
| Initial transfer: HTML, JS, CSS and fonts, gzip | ≤ 1.2 MB, of which Phaser is about 350 KB |
| Any lazy chunk, gzip | ≤ 150 KB |
| Form data, eager (stats, types, names, learnset references) | about 0.5 KB × 800 ≈ 400 KB raw, about 70 KB gzip |
| Art code | about 8–20 KB per family across about 300 families. **Never in the initial chunk**: one lazy chunk per family through a non-eager glob. |
| Bake 4 forms for a doubles battle, mid-range phone, 4× CPU throttle in CI | ≤ 150 ms; the battle intro covers it |
| Prefetch idle slice | ≤ 8 ms per frame |
| Creature atlas pages (2048², about 16.7 MB each) | phone: 3 full-detail pages + 1 icon page (about 67 MB); desktop: 8 pages |
| Frame rate | desktop 60 fps; phone ≥ 30 fps sustained on the map and in battle |

**Art pipeline.** The MVP's runtime pipeline is ported and kept: SVG markup is rasterised into atlas pages on demand (`ensureForms`, `prefetchForms`), and least-recently-used pages are evicted, except pinned ones.

**What is prefetched when.**
- On area entry: the party, the area's encounter table and the area's trainers.
- On opening the storage box or the index: the visible page plus one page ahead, with a silhouette placeholder while loading.

**Why runtime baking rather than prebuilt PNG atlases.** Prebuilt atlases would be about 100 KB per form × 800 = 80 MB of downloads. Code-drawn art is a few KB. Runtime baking is kept unless the bake budget fails; the fallback is to prebake icons only, at build time, with Playwright.

**Art complexity cap.** The contract test also enforces the style guide's part cap (§4 v0.54), at a proposed ≤ 24 parts and ≤ 400 path commands per form, because path count drives bake time.

**Sprite size on screen.** The MVP's sprites filled the battle screen. The fix is a contract: art declares a `sizeClass` and a `heightM`, and ui-ux owns the on-screen scaling curve. The MVP's `battleScale` (a power curve of 0.6 above a reference size) is offered as a starting point.

**Region content.** Areas, trainers and story are lazy-loaded per region on first entry to that region. The world map and the region index are eager.

### 3.7 Deployment

- **Cloudflare Workers static assets.** Workers Builds deploys `main` to production from the Git integration, as in the MVP, so there is no Cloudflare API token in GitHub.
- **Preview URLs.** Non-production branches get their own preview builds, which serve as the playtest links for each pull request.
- **Caching.** `_headers` sets hashed assets to `immutable, max-age=1y` and `index.html` to `no-cache`. A `version.json` lets the game show its build and detect a stale tab.
- **Rollback.** Through the Cloudflare dashboard, or `wrangler rollback` run by the owner. The previous version stays deployed.
- **Limits.** Workers allows 20,000 files and 25 MiB per file, far above our needs.
- **Offline play and installing the game as an app**: deferred until after the vertical slice (see Q2).
- **Single-file claude.ai artifact build** (MVP `build:artifact`): not carried over, because preview URLs replace it.

### 3.8 Continuous integration (GitHub Actions, on every pull request)

`.github/workflows/ci.yml` runs with `concurrency: cancel-in-progress`. The target is ≤ 10 minutes of wall time.

| Job | Steps |
|---|---|
| `check` | `npm ci` (cached); `tsc --noEmit`; Biome; dependency-cruiser; Vitest unit and contract tests; content validation; franchise-name scan |
| `sim` | Battle golden replays (all); campaign smoke: 3 seeds, the regions present, one persona per difficulty |
| `build` | `vite build`; bundle-budget script (fails over budget, comments sizes on the pull request) |
| `e2e` | Runs after `build`, in the pinned Playwright container: smoke flows at desktop 1280×720, phone portrait 390×844 and phone landscape 844×390; screenshot comparison. On failure it uploads the diffs and traces. |

- **Nightly (`nightly.yml`).** The full campaign simulation (20 seeds × personas × difficulties × visit position 1–5), uploaded as a balance report. Also the full screenshot matrix and the performance probe at 4× CPU throttle. A regression opens an issue labelled `nightly-red`.
- **Branch protection on `main`.** The four jobs are required, and branches must be up to date before merging.
- **The franchise-name scan.** The denylist is committed as **SHA-256 hashes** of normalised words and two-word phrases, so the scanner itself contains no franchise names (CLAUDE.md). It scans `src/`, `docs/` and `planning/`, and excludes `design/GDD.md`.

### 3.9 Testing strategy

1. **Unit tests** (Vitest, `*.test.ts` next to the code), owned by each track. Pure engine code has a coverage floor of 80% of lines.
2. **Contract tests** (`tests/contracts/`), owned by the integrator through CODEOWNERS; tracks cannot edit them. They check:
   - `ContentDb` integrity: unique ids, resolvable references, every form in a family, the 19×19 chart with no pair super-effective in both directions (§16 v0.53);
   - catalog counts per region (200 / 60 / 140), switched on by a `contentComplete[region]` flag so partial regions pass;
   - no individual-value or effort-value fields (R04);
   - provenance and the art caps;
   - the save round trip and the golden-fixture migration;
   - engine determinism (same seed and choices give the same hash);
   - the AI's isolation from hidden state;
   - every registered save slice migrating from v1.
3. **Deterministic battle simulation.**
   - `tests/sim/battles/*.golden.json` hold the setup, seed, choices and the expected event-log hash.
   - A rules change that alters a hash must update the golden in the same pull request and state why. Reviewers see the diff in outcomes.
   - Property runs: 10,000 random seeded AI-vs-AI battles in singles and doubles. The invariants are: no exceptions, termination within 200 turns, HP and stamina within bounds, and no negative counters.
4. **Campaign simulation** (`tests/sim/campaign/`; the harness is ported in spirit from the MVP's `tests/campaign`). Personas (casual, strategist, speedrunner, grinder) play each region at each visit position under each difficulty. The report covers win rates per boss, attempts, levels at halls, XP and EP pacing, and the championship stage results.
   - combat and creatures-progression own the **targets**;
   - this area owns the harness and the report format.
   - Astra balance confirmation (§16 v0.53) runs here.
5. **Playwright end-to-end tests** (`tests/e2e/`).
   - The flows: new game → first battle → capture → save → reload; area change while holding the run key (a regression test for the MVP bug); a doubles battle; a championship checkpoint resume; touch-only menu navigation on phone sizes.
   - The game exposes `window.__kindrels` only in dev and test builds: `ready()`, `seed(n)`, `freeze()`, `warp()`, `give()` and `startBattle()`.
   - Screenshots use `?test` mode: animations frozen, fixed clock and seed, local fonts, SwiftShader WebGL in the pinned container. The tolerance is `maxDiffPixelRatio: 0.002`.
   - Baselines are generated **only in CI**: a `/update-screenshots` label runs a workflow that commits new baselines to the pull request branch, and the reviewer approves the image diff.
6. **Agent playtests.**
   - At each milestone, an agent session drives the preview URL through the test API and screenshots, following persona scripts: newcomer, strategist, phone-only.
   - It files `playtests/<milestone>-agent.md` from a fixed template: blockers, confusion points, pacing, readability, and a screenshot set.
   - It also runs the creature review sheets: a silhouette sheet, a same-scale line-up and a type-readability grid, generated by `tools/lineup` (§4 v0.54 gates).
7. **Owner playtests.** At milestone gates (infrastructure ready, vertical slice, creature pilot, first full region, then each region):
   - the owner gets a preview link and a one-page "what to try" note;
   - feedback becomes issues labelled `owner-feedback`;
   - major items go to the design document.

### 3.10 MVP modules: port or rewrite (confidence medium; not every file was read)

| MVP module | Decision | Notes |
|---|---|---|
| `core/color.ts` RNG, `core/runKeys.ts`, `core/stick.ts`, `core/view.ts` | **Port** | Small and tested. `runKeys` fixed the lost-run-key bug at window level. |
| `art/svg.ts`, `art/evict.ts`, `creatures/lazy.ts` | **Port, with API cleanup** | Rename species to form; add the art caps; keep the eviction tests. |
| `creatures/puppet.ts` (animation runtime) | **Port after review** | creature-design decides. |
| The 20 body templates (`creatures/*.ts`, `batches/`) | **Rewrite** | The owner rejected the look (§4 v0.53). New art follows the style guide. |
| `audio/` (synth, sequencer, sfx) | **Port** | Engine only; the tracks are new. |
| `battle/engine.ts`, `rules.ts`, `ai.ts`, `sim.ts` | **Rewrite** | Singles only, per-move use counts, 18 types. The full game needs stamina, doubles, Calls, combos and simultaneous commitment. AI tier and prediction ideas are reused. |
| `battle/expertise.ts` | **Rewrite** | The rule is reused; the data model is new. |
| `game/state.ts` (localStorage, `version: 1`) | **Rewrite** | Replaced by the slices, IndexedDB and migrations. |
| The `import.meta.glob` registries | **Reuse the pattern** | |
| `scenes/*` (`MapScene` and `BattleScene` about 1,700 lines each), `ui/*` | **Rewrite** | Split into small modules; ui-ux may port `ui/kit.ts` and `widgets.ts` after review. |
| `ui/battleFit.ts` | **Port as a reference** | For ui-ux. |
| `scripts/screenshots.cjs`, `tests/campaign` | **Rewrite** | As a Playwright test project and the new simulation harness. |
| `world/integrity.test.ts` ideas | **Port** | Broken references and unreachable maps. |
| All content (species, moves, maps, trainers, story) | **Do not port** | New roster, regions and story. |

### 3.11 Integrator workflow

- **Branches.** Each track works on `claude/<track>` from `main`. Pull requests stay small: ≤ about 600 changed lines, excluding data files and baselines. One concern per pull request.
- **Ownership.** CODEOWNERS gives the integrator `src/contracts/`, `tests/contracts/`, `package.json` and the lockfile, the configuration files, `.github/` and `planning/`.
  - A track that needs a contract change or a new dependency says so in its pull request description, or opens a small `contract:` pull request.
  - The integrator merges contract changes **first**; dependent tracks then rebase.
- **Merge order.**
  1. Scaffold and CI.
  2. Contracts and registry.
  3. RNG, save and the harnesses.
  4. Engine tracks, in contract-dependency order.
  5. Content and art pull requests, in any order, since they are auto-registered and touch no shared files.
  6. Scenes and UI.
- **How a pull request is merged.** One at a time:
  1. update the branch onto `main`;
  2. wait for green;
  3. review against the brief's acceptance tests;
  4. squash-merge with the attribution lines.
  A personal-account repository likely lacks the GitHub merge queue, so this is manual.
- **Shared files.** If two tracks need the same file, the integrator first extracts a registration point (a glob folder or a slice) so that they no longer collide.
- **When `main` breaks** (a required check red on `main`, a failed deploy, or a nightly regression):
  1. the integrator labels an issue `main-red` and stops merging;
  2. within one working session, **revert first** (`git revert` of the squash commit through a pull request) unless a fix of ≤ 20 lines is obvious;
  3. the owning track reopens a fixed pull request;
  4. a bad deploy is rolled back in Cloudflare at once.
  - **Flaky tests** go into `tests/quarantine.json`, with an owner and an expiry of at most 7 days. Expired entries fail CI.

### 3.12 The track brief template (`planning/tracks/<track>.md`)

```
# Track <id>: <name>        Branch: claude/<id>     Model: Opus | Sonnet
Goal: <one paragraph, player-visible outcome if any>
Binding GDD refs: <§ and version list>
Owned paths (write): <globs>          Read-only paths: <globs>
Contracts consumed: <file@version>     Contracts provided: <file + signatures>
Depends on: <contracts / merged tracks>   Blocks: <tracks>
Out of scope: <list>
Deliverables, as a PR sequence: PR1 … PRn (each ≤ ~600 lines, each green alone)
Acceptance tests (define done): <named test files and measurable criteria>
Definition of done: CI green; contract tests untouched; minor decisions recorded in
  planning/DECISIONS.md; no franchise names; screenshots updated via label; brief's open
  questions answered or escalated
Escalation: major decisions (scope, core rules, art, story, reversals) → integrator → owner
Hand-off notes: <what the next track needs to know>
```

## 4. Contracts

**Provided by this area** (in `src/contracts/`):

```ts
// ids
type FormId = string; type FamilyId = string; type MoveId = string; type AreaId = string;
type RegionId = 'tidewater-delta'|'terrace-highlands'|'starwell-desert'|'fjord-isles'|
  'canopy-ruins'|'sky-shelf'|'iron-capital'|'first-wilds';

// registry
interface ContentDb {
  forms: ReadonlyMap<FormId, FormDef>; families: ReadonlyMap<FamilyId, FamilyDef>;
  moves: ReadonlyMap<MoveId, MoveDef>; talents: ReadonlyMap<string, TalentTreeDef>;
  regions: ReadonlyMap<RegionId, RegionDef>; trainers: ReadonlyMap<string, TrainerDef>;
  typeChart: TypeChart; aliases: ReadonlyMap<string, string>;
}
function defineFamily(f: FamilyDef): FamilyDef;           // identity + dev-time checks
function loadRegionContent(id: RegionId): Promise<RegionContent>;  // lazy chunk

// rng
interface Rng { next(): number; int(maxExclusive: number); chance(p: number): boolean;
  fork(label: string): Rng; snapshot(): RngState; }
function createRng(seed: number): Rng;

// save
interface SaveSlice<T> { key: string; version: number; init(): T;
  migrations: Array<(old: unknown) => unknown>;   // index i: v(i+1) → v(i+2)
  validate(x: unknown): x is T; }
function registerSaveSlice<T>(s: SaveSlice<T>): SaveSlice<T>;
interface SaveStore { load(slot: number): Promise<LoadResult>; save(slot: number): Promise<void>;
  exportFile(slot: number): Blob; importFile(f: File): Promise<LoadResult>; }

// art runtime
interface FormArtModule { provenance: Provenance; arts: Record<FormId, CreatureArt>; }
function ensureForms(ids: FormId[], lod: 'full'|'icon'): Promise<void>;
function prefetchForms(ids: FormId[]): void;

// sim harness
interface BattleLog { setup: BattleSetup; seed: number; choices: TurnChoices[]; hash: string; }
interface Persona { id: 'casual'|'strategist'|'speedrunner'|'grinder'; policy: PlayerPolicy; }
function simulateRegion(db: ContentDb, r: RegionId, visitIndex: number, p: Persona,
  difficulty: Difficulty, seed: number): RegionReport;

// test hook (dev/test builds only)
interface TestApi { ready(): Promise<void>; seed(n: number): void; freeze(on: boolean): void;
  warp(area: AreaId, x: number, y: number): void; give(form: FormId, level: number): void;
  startBattle(s: BattleSetup): Promise<void>; state(): unknown; }
```

**Needed from other areas:**
- **combat**: `BattleSetup` (format, sides, slots), `createBattle(db, setup, rng)`, `step(choices)`, `SideView`, `PlayerPolicy`, `TypeChart`, `MoveDef`, and an event log that can be serialised.
- **creatures-progression**:
  - `FormDef` and `FamilyDef` (stats, types, EP thresholds, learnsets to level 1000, talent-tree references);
  - `Kindrel`, the individual (expertise, library, mastery, lifetime record, `originRegion`);
  - their save slices.
- **trainers-competition**: `TrainerDef`, `TrainerClass`, `Call`, and the `championship`, `rivals` and `trainer` save slices.
- **world-regions**: `RegionDef`, `AreaDef` (JSON-compatible), `levelFor(relPos, completedAtEntry)`, and the `world` slice.
- **story**: the flag ids and the `story` slice.
- **creature-design**: `CreatureArt`, with `sizeClass`, `heightM`, part and path counts and a palette.
- **ui-ux**: the scene keys, `battleScale` ownership and the test-mode hooks in its scenes.

## 5. Code ownership (proposed layout)

```
src/contracts/            integrator (this area)
src/content/_lib/         this area (defineFamily, registry, aliases)
src/content/index.ts      this area
src/content/families/     creatures-progression   src/content/art/   creature-design
src/content/moves|talents|items/  creatures-progression / combat (per planning)
src/content/types/        combat
src/content/regions/<id>/{region,areas}  world-regions; /trainers trainers-competition; /story story
src/engine/rng/, src/engine/save/        this area
src/engine/battle/        combat     src/engine/progression/  creatures-progression
src/engine/trainers/      trainers-competition   src/engine/world/  world-regions
src/engine/story/         story
src/art/runtime/          this area (bake, atlas, evict, lazy)
src/platform/             this area (storage, input, view, audio engine)
src/game/scenes|ui/       ui-ux (battle and map scenes split by sub-folder per owner)
src/game/testApi.ts       this area
tests/contracts/          integrator     tests/sim/  this area (harness) + owners (goldens, targets)
tests/e2e/                this area (harness, smoke) + ui-ux (flows)   tests/fixtures/saves/  this area
tools/{lineup,provenance,budget,namescan}/  this area
.github/, configs, package.json, CODEOWNERS  integrator
```

## 6. Build tracks

| Track | Goal and owned files | Depends on | Acceptance tests | Model |
|---|---|---|---|---|
| **A0 Scaffold & CI** | Repository skeleton, configurations, Biome, dependency-cruiser, `ci.yml`/`nightly.yml`, CODEOWNERS, pull request template, `wrangler.jsonc`, `_headers`, a hello scene | — | A trivial pull request goes green in ≤ 8 minutes; a planted layer violation and a planted `Math.random` both fail CI; `main` deploys and a branch gets a preview URL | Sonnet |
| **A1 Contracts & registry** | `src/contracts/*`, `src/content/_lib`, `content/index.ts`, `tests/contracts/*`, `tools/namescan` | A0 | Fixture content passes; duplicate id, dangling reference, 2×-both-ways chart pair, missing provenance and a planted franchise-name hash all fail | Opus |
| **A2 Determinism & simulation harness** | `engine/rng`, `tests/sim/*` harness, battle golden replay, property runner, `simulateRegion` and report writer | A1; combat's engine contract (runs against a stub engine until the real one lands) | Same seed gives the same hash over 1,000 runs; forking AI streams leaves rule rolls unchanged; property runner catches a planted infinite loop; report generated | Opus |
| **A3 Save system** | `engine/save`, `platform/storage`, `tests/fixtures/saves` | A1 | Round trip of a synthetic 600-Kindrel save (about 1.7 MB) in ≤ 100 ms in Chromium; a corrupted checksum falls back to the backup; a v1→v3 migration chain of a test slice passes; unknown slices preserved; export/import round trip | Opus |
| **A4 Art runtime & performance** | `src/art/runtime` (ports `svg`, `evict`, `lazy`), lazy family chunks, `tools/lineup`, `tools/budget`, the performance probe | A1; creature-design's `CreatureArt` | No art in the initial chunk; bundle budgets enforced; 4 forms bake in ≤ 150 ms under throttle; page budget never exceeded across a 300-form scroll; line-up and silhouette sheets render | Opus |
| **A5 End-to-end & playtest harness** | `playwright.config.ts`, `game/testApi.ts`, smoke flows, the baseline-update workflow, the agent playtest template and runner | A0; ui-ux scenes for flows (stub scene first) | Smoke passes at three viewports; screenshots stable over 5 consecutive CI runs; held-run-key test passes; agent playtest produces a report from the preview URL | Sonnet |
| **A6 Platform port** | `platform/input` (`runKeys`, stick), `platform/view`, `platform/audio` engine port, boot and fonts | A0 | Ported unit tests pass; key state survives a scene restart in end-to-end tests; audio unlocks on the first touch on phone | Sonnet |

A2, A3, A4 and A6 can run in parallel after A1. A5 can start after A0.

## 7. Decisions (minor, to record in `planning/DECISIONS.md`)

1. **Keep Phaser 4 + TS + Vite + Vitest + Playwright.** Proven by the MVP, with the smallest payload and a shared Node engine.
2. **TypeScript data files, one family per file, art in a separate file.** Type safety, and no file is shared between tracks.
3. **Immutable kebab-case ids plus an alias table.** Saves survive renames.
4. **Engine receives a `ContentDb` and never imports content.** Fixture-driven tests and simulations.
5. **Labelled RNG streams and `SideView` for AI.** Makes the §20 fairness requirements testable.
6. **IndexedDB with per-domain versioned slices.** Fits about 2 MB saves and lets tracks extend saves independently.
7. **Runtime SVG baking with lazy per-family chunks.** Downloads stay small; build-time prebaking is the fallback.
8. **Screenshot baselines only from the pinned CI container.** Avoids GPU and font drift.
9. **Franchise denylist stored as hashes.** The scanner cannot itself break the no-names rule.
10. **Workers Builds Git integration with preview URLs.** No deploy token in GitHub; a playtest link per pull request.
11. **The claude.ai artifact build is dropped.** Preview URLs replace it.
12. **Squash merges, revert-first on a red `main`, quarantine with expiry.** Keeps `main` deployable.

## 8. Questions for the owner

**Q1. Save slots and cloud saves** (player-facing scope).
- (a) Three local slots plus a save-file export and import.
- (b) One local slot plus export and import.
- (c) Account-based cloud saves, which need a backend, sign-in and a privacy policy.

**Recommendation: (a).** Cloud saves can be added later, because the envelope format is backend-neutral.

**Q2. Offline play and installing the game as an app.**
- (a) Online only until the vertical slice, then add offline support.
- (b) Offline support from the start.
- (c) Never.

**Recommendation: (a).** Caching rules interact with lazy chunks and are easier to get right once the chunk layout is stable.

**Q3. Who can reach the builds before the title and the IP review are settled** (§26).
- (a) Public, like the MVP.
- (b) Production public; pull request previews behind Cloudflare Access.
- (c) Everything behind Cloudflare Access (free for small teams; CI and agent playtests use a service token stored as a GitHub secret) until a title is chosen.

**Recommendation: (c).** It is cheap, and it avoids publishing an uncleared name and creature roster.

## 9. Risks

| Risk | Likelihood | Mitigation |
|---|---|---|
| Phaser 4 bugs or API churn | Medium | Pin an exact version; keep Phaser under `src/game` and `src/art/runtime` only; upgrade in a dedicated pull request with the full screenshot run |
| Screenshot flakiness across runs | Medium | Pinned container, SwiftShader, frozen test mode, local fonts, a 5-run stability gate in A5, quarantine with expiry |
| Save bloat from lifetime records | Medium | Cap the notable-event lists; sparse expertise; size test at 600 Kindrels; IndexedDB |
| Contract churn blocking parallel tracks | High early, low later | Contracts merged first; versioned contract files; changes only through small integrator pull requests; stub implementations so tracks build against interfaces |
| Simulation runtime outgrows the 10-minute pull request budget | Medium | Smoke-size simulations on pull requests, full runs nightly; seeds sharded across a job matrix |
| Art bake cost on low-end phones at 800 forms | Medium | Part and path caps in contract tests; throttled performance probe; prebake icons as a fallback |
| Dev-server and type-check time with about 1,500 content files | Low to medium | TypeScript 7's native compiler; eager globs only for small form data, lazy for art and regions; measure at 300 families |
| A track edits a file it does not own | Medium | CODEOWNERS plus a CI check of changed paths against the track's owned globs, declared in the pull request template |
| Integrator becomes the bottleneck merging one pull request at a time | Medium | Small pull requests; content pull requests are auto-registered and conflict-free; a fast CI budget |
