# Tracks

The build plan: the waves and tracks from `REVIEW.md` §6, adopted with the changes noted below. Each track has its own branch `claude/<id>` and opens one or more pull requests into `main`. Only the integrator merges, one pull request at a time. At most 6 tracks run at once.

## How a track works

1. It starts from a brief (`planning/tracks/<id>.md`): goal, owned paths, the contracts it uses, acceptance tests and model.
2. It edits only its owned paths. A needed contract change goes to the integrator as a `contract:` pull request; it is never patched locally.
3. It pushes small commits often, so that no work is lost if a session restarts.
4. It is done when its acceptance tests pass in CI. The integrator merges it and re-runs everything on `main`. If `main` breaks, it is fixed or the change is reverted before anything else merges.
5. Gates: a track marked **Gate** waits for an owner decision (`OWNER-QUESTIONS.md`) before it starts or finishes, as stated.

## Changes from REVIEW.md §6

- **I0** has no deployment yet. A Cloudflare project for this repository is an owner action (`OWNER-QUESTIONS.md`). Browser tests join CI with T18.
- **I1** freezes the art contract (creature-design's `FormArt`) first, so that **T1**, the creature pilot, can start as soon as it lands.

## Status

| Track | State |
|---|---|
| Planning | Done: 8 drafts, review, this plan |
| I0 Scaffold and CI | Done (PR #3): checks on every pull request; no deployment yet (owner action) |
| I1 Contracts | Done (PRs #4, #6): all contracts, content registry, name scan in CI |
| T1 Creature pilot | Pilot A and revision 2 merged (PRs #14, #18). Gate M2 (a) decided: the owner chose the MVP's finish over pilot A; restyle in T1v |
| T1v Creature style v2 | Done (PRs #37, #38): 32 body plans, 8% cap, pilot A redrawn; integrator review: not yet at the MVP's richness |
| T1w Creature style revision 2 | Done (PRs #54, #53): style v3 accepted as baseline by integrator review; per-family fixes go to T23a |
| T2 Determinism and save | Done (PR #10); save speed follow-up in T8 |
| T3 Battle core, type chart | Done (PR #11) |
| T4 Progression numbers | Done (PR #9) |
| T5 UI foundations | Done (PRs #8, #15) |
| T6 Overworld engine | Done (PR #23) |
| T7 Effects, field, doubles | Done (PR #19) |
| T8 Kindrel life cycle | Done (PR #17) |
| T9 Moves and learnsets | Done (PR #20); Gate M1a as a named constant |
| T11 Art runtime and catalog | Done (PR #25); Gate M4b as a named constant |
| T12 Story | Part a done (PR #13); part b is T12b |
| T10 Scaling, classes, Calls, teams | Done (PR #24); Gate M5a: six classes as data |
| T13 Battle features, AI interface, launcher | Done (PR #27); Gates M1b, M1c: recommended defaults behind named switches |
| T14 Talents and items | Done (PR #30); no prices until M6 |
| T15 AI tiers | Done (PRs #36, #38) |
| T16 World systems | Done (PR #29) |
| T17 Battle view | Done (PRs #32, #38) |
| T18 Browser harness | Done (PR #22): e2e CI job at three viewports |
| T13b Battle integration | Done (PR #35) |
| T13c Battle rules (owner M1a, M1b) | Running (`claude/T13c`): full-power combos with summed cost, 4 + 2 slots |
| T21 Slice world: Tidewater | Done (PRs #31, #38): `?scene=slice` |
| I2 Contract batch (non-battle) | Done (PR #33) |
| T19 Championships, rivals, halls | Done (PRs #43, #53) |
| T20 Team, Kindrel, shell screens | Done (PR #58) |
| T12b Story bible and cast | Done (PR #44); owner chose to proceed without reading it |
| T28 Economy | Done (PR #41) |
| I3 Cleanup, CI sharding | Done (PRs #42, #53): e2e in 6 shards; `npm run build:e2e` before browser tests |
| R1–R8 Region worlds | Done (PR #62, batch of #45–#52) |
| I4 Playable slice loop | Done (PR #59): owner playtest build |
| T22 Slice story | Done (PR #56) |
| D0 Family data kit | Done (PR #60) |
| T23 Creature production P01–P16 | Art and data PRs #63–#78; creatures integrator batching (`claude/integ-creatures`) |
| I5 Chapter 0 and first partner | Running (cloud, `claude/I5`) |
| T26 Catalog, Map, Championship screens | Running (cloud, `claude/T26`) |
| T27 Endgame | Running (cloud, `claude/T27`) |
| T23a Pilot B | Running (cloud, `claude/T23a`): 20 families plus pilot A fixes; blind review after |

**How tracks run (owner direction 2026-12-07: "as many as possible").** New tracks run as separate cloud sessions, one machine each; the integrator's machine only integrates. Domain integrator sessions pre-merge and review batches (regions first). The repository is public (owner, 2026-12-07), so CI minutes are not limited.

## The plan

Branch `claude/<id>`; at most 6 concurrent tracks. **Gate** = cannot finish (or start, where stated) without the owner question in §7.

**Wave 0 — integrator, sequential**

| Id | Name | Owned paths | Acceptance |
|---|---|---|---|
| I0 | Scaffold and CI (A0) | configs, `.github/`, CODEOWNERS, `wrangler.jsonc` | Trivial PR green ≤ 8 min; planted layer violation and `Math.random` fail; preview URL |
| I1 | Contracts, registry, name scan (A1 + §1) | `src/contracts`, `content/_lib`, `content/index.ts`, `tests/contracts`, `tools/namescan`, `planning/TRACKS.md` | Every §1 resolution compiles with fixtures; band table and `expertiseFraction` frozen; duplicate id, dangling ref, mutual-2× pair, missing provenance, planted name hash all fail |

**Wave 1** (after I1)

| Id | Name | Owned paths | Depends | Acceptance | Model |
|---|---|---|---|---|---|
| T1 | **Creature pilot** (CD-1, 3, 4, 5) | `engine/art-render`, `tools/art-review`, `content/art/plans`, `content/families/<pilot 12>`, `planning/art-review` | I1 | Lint fixtures rejected; SVG snapshot; 14 yardsticks; 12 families pass gates 0–4; owner packet. **Gate M2 at exit; no production before approval** | Opus |
| T2 | Determinism and save (A2, A3) | `engine/{rng,save}`, `platform/storage`, `tests/sim/campaign` harness, `tests/fixtures/saves` | I1 | A2/A3 tests; 1,500 max-size Kindrels; integer RNG; fork isolation | Opus |
| T3 | Battle core, type chart (C1, C2) | `engine/battle/{core,types}`, `content/types`, `tests/sim/battles` | I1 | C1/C2 tests; calibration on `E(L)/3` at L1, 5, 10, 100, 500, 1000; stamina carried over in an endurance fixture | Opus |
| T4 | Progression numbers (CP1, CP2, bands) | `engine/progression/{validators,stats,xp,bands}`, `tools/catalog-report` | I1 | CP1/CP2 tests; band table incl. k = 8; integer `levelAt`; learnset coverage incl. k = 8 | Opus |
| T5 | UI foundations (UI-1, input, viewport) | `game/ui/{kit,types,strings}`, `platform/{input,viewport}` | I1 | UI-1 tests; held run survives 10 scene restarts; parameterised strings | Opus |
| T6 | Overworld engine and format (W1, W2) | `engine/world/{format,validate}`, `game/world`, `tools/compile-areas` | I1, T5 | W1/W2 tests; held run across seam, door, gate | Opus |

**Wave 2**

| Id | Name | Owned paths | Depends | Acceptance | Model |
|---|---|---|---|---|---|
| T7 | Effects, field, doubles (C3, C4) | `engine/battle/{effects,field,doubles}` | T3 | C3/C4 tests | Opus |
| T8 | Kindrel life cycle (CP3, CP6, P1, P11) | `engine/progression/{expertise,ep,evolution,kindrel,history,capture,pipeline}` | T4, T3 | CP3/CP6 tests; N8 numbers; capture odds monotonic per §22 factor; hall eligibility | Opus |
| T9 | Move catalog and learnsets (P3, CP4) | `content/{moves,combos}`, `engine/progression/{library,learnsets,combos}`, `tools/learnset-gen` | T3, T4 | All moves validate; band invariants; combo gates; equip refused under lock. **Gate M1a** (UI stays flexible) | Opus |
| T10 | Scaling tiers, classes, Calls, teams (TC1 minus bands, TC2, TC4) | `engine/{scaling,trainers}`, `content/{classes,calls,archetypes}` | T4, T8 | TC1/TC2/TC4 tests; Beastmaster per C25. **Gate M5a** (built with six) | Opus |
| T11 | Art runtime and catalog (A4, CD-2, CD-6) | `game/art/{bake,kindrel}`, `tools/{budget,catalog-solver}`, `content/catalog` | T1, T2 | A4/CD-2 tests on the shared size fixture; solver 200/60/140, 1,120. **Gate M4b** | Opus |
| T12 | Story logic and bible (S1, S2) | `engine/story`, `content/story/{bible.md,cast}` | I1 | S1 permutations over 120 orders; tone lint. **Gate M3: bible approval; no scene track starts before it** | Opus |

**Wave 3**

| Id | Name | Owned paths | Depends | Acceptance | Model |
|---|---|---|---|---|---|
| T13 | Battle features, AI interface, launcher, formats (C5, C6, P5, P6) | `engine/battle/{features,view,sim}`, `game/battle/launcher.ts` | T7, T8 | C5/C6 tests; `forecast`; guard-an-ally win condition; boss `actionsPerTurn`; request→setup for every kind. **Gate M1b, M1c** (defaults behind flags) | Opus |
| T14 | Talents and items (CP5, P4, P12) | `content/{talents,items}`, `engine/progression/talents` | T8, T13 | CP5 tests; orbs, catalysts, fossils, revival; no unknown effect kind | Opus |
| T15 | AI tiers (TC3) | `engine/ai` | T13 | TC3 tests with node budgets; cross-machine determinism | Opus |
| T16 | World systems (W3–W6) | `engine/world/{encounters,traversal,travel}`, `engine/script` | T6, T8 | W3–W6 tests; strict revisits; band stored at entry | Opus |
| T17 | Battle view (UI-2) | `game/battle` (not launcher) | T5, T11, T13 | UI-2 tests on the shared fixture; foe bars without numbers | Opus |
| T18 | Platform and e2e harness (A5, A6 rest) | `platform/audio`, `game/{boot,testApi.ts}`, `tests/e2e` | I0, T5 | A5/A6 tests | Sonnet |

**Wave 4 — vertical slice** (§25)

| Id | Name | Owned paths | Depends | Acceptance | Model |
|---|---|---|---|---|---|
| T19 | Championship, rivals, halls (TC5–TC8) | `engine/{competition,rivals,halls}` | T10, T13, T15 | TC5–TC8 tests; ≥ 1 rival battle; `council` stage | Opus |
| T20 | Team, Kindrel, shell screens (UI-3, UI-4) | `game/ui/screens/*` except catalog, map, championship | T8, T14, T17 | UI-3/UI-4 tests; real title | Opus |
| T21 | Slice world: Tidewater segment | `content/regions/tidewater/world`, `content/hub/world` | T16 | R-pilot tests (two climates, one underground Area, one hall). **Gate M4a for the full region** | Opus |
| T22 | Slice story: Chapter 0, Tidewater | `content/regions/tidewater/story`, `content/hub/story` | T12, T21 | S4 at counts 0 and 4. **Gate M3** | Opus |
| T1v | Creature style v2: MVP finish, about 30 body plans, 8% plan cap, pilot A redrawn | `engine/art-render`, `tools/art-review`, `content/art`, `content/families/<pilot 12>`, `planning/art-review`, `contracts/art.ts` (plans, bones, eyes, render fields) | T1, T11 | Lint v2 fixtures; a yardstick per plan; plan-cap validator; 12 families pass gates 0–4 under v2; level-of-detail test at 48 px | Opus |
| T23a | Pilot B: about 20 new families, each on a different body plan | `content/families/<pilot B>` | T1w | All gates; integrator review plus a blind review (the owner delegated the review) | Opus |
| T23 | Family batch 1 (starters, Tidewater) | `content/families/<batch 1>` | T23a, T9, T11 | All gates and validators | Opus |
| T28 | Economy: one currency, prizes, prices, loss penalty (owner M6) | `engine/economy`, `content/economy`, prices in `content/items`, `game/economy` | T10, T14 | Owner rules tested; income simulation | Opus |
| T24 | Slice trainers and halls | `content/regions/tidewater/trainers` | T19, T23 | Catalog-only forms; stage and kit match tables | Sonnet |

**Wave 5 onward — production lanes** (≤ 6 at once; suggested mix: T25, T26, two family lanes, one region lane, one story lane)

| Id | Name | Depends | Model |
|---|---|---|---|
| T25 | Balance simulation (CP7, TC9; N1, N6, N7) | slice | Opus |
| T26 | Catalog, Map, Championship screens, visual QA (UI-5, UI-6) | T19, T21 | Sonnet |
| R2–R8 | Region maps, `content/regions/<id>/world` | T21, M4a | Sonnet + Opus review |
| F2–F8 | Family production by home region | T23 | Opus |
| S5–S7 | Region stories, advanced regions, rivals | T22, M3 | Sonnet; Opus for S6, S7 |
| T27 | Endgame: global championship, facilities, legendaries (TC10, P7) | all regions; **Gate M5b, M4b** | Opus |

### Follow-ups not yet assigned
- Combos: apply `ComboDef.effects`; conditional and reactive triggers (tier 3 plays as a plain sequence); cooperative combos through Coordinate (only the fallback bonus exists).
- Contract batch: T10 (`KitTier` 0–9, ledger types and slice, `masteryRules`, `ScalingCtx`/`NpcTeam`, `class` effect source, team archetypes), T11 (`FormArtManifestEntry.scale`), T13 (guarding-ally volatile, side-condition fields, `items` in `BattleData`, per-side `actionsPerTurn`, action slots, rules and costs in `SideView`, CP events), T8 (`koUids`), and the earlier T1, T2, T4 and T12 items.
- Art runtime: the app boot does not import it yet; fading sprites show overlapping layers; about 56 KB of yardstick art and briefs load at boot.
- Release builds: strip the `?test=1` hook.
- World (T16): moving NPCs and a camera command; picked-up items still drawn (AreaView hook); music, sound, shop and cutscene placeholders; the real launcher binding; discovery events. Contract proposals: WorldState steps, dig ledger and discoveries; weather overrides on climate zones; diversity validation codes, with `checkDiversity` called from `validateRegion`.
- Talents (T14): missing effect kinds (speed multiplier, end-of-turn healing, passive damage cut, contact recoil, weather- or terrain-conditional boosts); content fossils have no `revivesTo` yet; NPC talents should use `npcAutoTalents` (T10's path ignores tier gates). `DigEntry` and `DigTable` into `world.ts`.

