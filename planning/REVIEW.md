# Review of the eight planning drafts

Reviewer's report for the integrator. Checked against `design/GDD.md` v0.55, `CLAUDE.md` and `planning/DECISIONS.md`; draft arithmetic rechecked by hand. Resolutions are proposals; the integrator records adopted minor ones in `planning/DECISIONS.md`.

Counts: 26 contract conflicts, 12 ownership conflicts, 14 orphans or push-offs, 13 numeric or rules conflicts, 14 contradictions with the design document (5 are franchise-term slips).

## 1. Contract conflicts

| # | Concept | Drafts and identifiers | Resolution |
|---|---|---|---|
| C1 | Region ids | architecture `'tidewater-delta'…'first-wilds'`; world-regions `'tidewater'…'skyshelf'\|'ironcapital'\|'firstwilds'`; story folders `skyshelf/` | Short kebab ids: `tidewater, terrace, starwell, fjord, canopy, sky-shelf, iron-capital, first-wilds` |
| C2 | Shared ids home | combat `src/shared/ids.ts`; architecture `src/contracts/` | `src/contracts/ids.ts` |
| C3 | Form | creatures-progression `FormDef { family, …, staminaBase, sizeClass, evolutions, regions }`; creature-design expects `{ familyId, types: [TypeId, TypeId?], evolvesTo[] }` | One `FormDef` (creatures-progression schema) with `familyId`, `evolutions`; drop `sizeClass` (C17), `staminaBase` (C7), `regions` (O5) |
| C4 | Kindrel instance | `KindrelSave { v, uid, form, capture.region }` (creatures-progression); `KindrelInstance { id, captureRegion }` (trainers-competition); `BattleKindrel { uid, formId }` (combat); `Kindrel.originRegion` (architecture); `KindrelUid`, `SlotView` (ui-ux) | Persistent `Kindrel` = `KindrelSave` without its own `v`; `uid`, `formId` everywhere; region via `captureRegion(k)`; NPCs use the same type; `toBattleKindrel(k, db)` derives the battle copy |
| C5 | Move | combat `MoveDef { staminaTier, anatomy? }`; creatures-progression wants `tier, staminaCost, requires, comboRole, masteryTrack, variants`; `EquippedMove` vs library `{ m, p, v? }` | One `MoveDef`: combat's fields + `learnTier: 1–6` (renamed from "tier"), `requires: AnatomyTag[]`, `comboRole`, `masteryTrack`, `variants`; cost derived from `staminaTier`; `LibraryEntry { moveId, masteryPts, variantId? }` |
| C6 | Technique vs Move | creatures-progression "Technique"; others "Move" | Code `LibraryEntry`; player text "Move" |
| C7 | Stamina pool | combat "Pool 100 for every Kindrel", talents ±20; creatures-progression `staminaBase` 80–120 per form | 100 fixed (combat owns stamina); remove `staminaBase` — 120 would afford 4 powerful moves, not 3 |
| C8 | Expertise scale | creatures-progression points 0–100; combat fraction [0, 0.30]; trainers-competition per cent `min(30, base + 2.5k)`, `seedNpcExpertise(k, vs, pct)`; ui-ux "19 fractions"; the MVP's 0–15 scale (old 15% component cap) | Store points 0–100; convert only via contract helper `expertiseFraction(p)`; battle copy carries fractions, UI shows %; NPC tables in points (15% = 50); port no MVP expertise constants |
| C9 | Battle request | combat `BattleSetup`, sync `runBattle(setup, agents, data)`; trainers-competition `runBattle(req: BattleRequest): Promise`; world `BattleLauncher.wild(e)/.trainer(id, opts)`; architecture `startBattle(s: BattleSetup)` | Game-level `BattleRequest { kind, format, wild?, trainerIds?, allyTrainerId?, rulesPreset, environment }` → `buildBattleSetup` in `src/game/battle/launcher.ts` (combat) → engine `BattleSetup`; engine stays synchronous |
| C10 | Battle kind | combat 7 kinds; creatures-progression EP list adds rival, story-boss; ui-ux `'wild'\|'trainer'` | `'wild'\|'trainer'\|'hall'\|'championship'\|'rival'\|'story'\|'boss'\|'facility'` |
| C11 | Battle result | combat `BattleResult.perKindrel` ("turns active", foes faced); creatures-progression `BattleSummary` (turns acted, damage pairs, moves with target levels) | One `BattleResult`; combat adds `actedTurns`, `pairs`, `moveUses { moveId, targetLevel }`; delete `BattleSummary` |
| C12 | Turn command | combat `TurnCommand { actions: Action[]; call? }`; trainers-competition `{ action; call?: { id, target } }`; ui-ux `TurnInput { commands; call? }` | Combat's shape; trainers-competition agents implement `BattleAgent.chooseTurn` |
| C13 | AI view | combat `SideView`, `previewDamage`, `determinize`; trainers-competition `BattleView`, `forecast`; ui-ux `BattleSnapshot` | `SideView`; combat adds `forecast`; UI derives its snapshot from the player's view |
| C14 | Calls and CP | combat `CallDef { cpCost, timing, target: Target, effects }`, default 2/5/+1 per 2 turns; trainers-competition `CallDef { cp, target: 'ally'\|'foe'\|'self'\|'pair', formats, effect }`, `CpRules { onFaint: 1 }` | Combat's shape + `formats`; values (incl. +1 on knockout) from trainers-competition data |
| C15 | Save sections | architecture `SaveSlice { key, version, init, migrations, validate }`, slices `party, storage, world, championship, rivals, story, settings, trainer`; world `SaveSlice<T> { get; set }`; `migrateKindrel` per record; story `StoryState { flags, … }` | Architecture interface (world's becomes `SliceHandle<T>`); per-slice migration only; add `presets`, `catalog`, `inventory` (creatures-progression) and `flags` (world script runtime, moved out of `story`) |
| C16 | Band function | creatures-progression `regionBand(completed)` table; trainers-competition `regionBand(k)` formula + `scaleLevel`; world `resolveLevel(rel, band, rng: () => number)` storing the band; architecture `levelFor(relPos, completedAtEntry)` storing the count | `bandFor(k)` table (N4), `levelAt(band, pMille)` in integers, `rollLevel(band, [p0, p1], rng)`; region state stores `completedAtEntry` **and** the band so retuning never moves an entered region |
| C17 | Size class | `'tiny'…'huge'` (creatures-progression); `'xs'…'colossal'` (creature-design); `'XS'…'XL'` (ui-ux); `sizeClass` + `heightM` (architecture) | creature-design's six classes, owned by art; drop `heightM` |
| C18 | Art object | creature-design `FormArt { formId, plan, size, palette, pieces, … }`; ui-ux `FormArt { sizeClass, w, h, anchor, svg(pose: 'front'\|'side') }`; architecture `CreatureArt` | creature-design's; ui-ux reads bbox, anchor and class from the manifest; one pose (M2) |
| C19 | Art loading | architecture `ensureForms(ids, 'full'\|'icon')`; creature-design `ensureFormArt(textures, ids, 'icon'\|'card'\|'rig')` | Architecture names, creature-design's three LODs |
| C20 | Provenance | `{ method, author, brief }` vs `{ author, briefVersion, reviewedBatch, date }` | Union |
| C21 | Anatomy | `FormArt.anatomy`, `anatomyOf()` (creature-design); `FormDef.anatomy`; combat `anatomy?: string[]` | `AnatomyTag` in contracts; `FormDef.anatomy` single source; art lint checks agreement |
| C22 | Statuses | combat burn, frostbite, poison, venom, paralysis, sleep; creature-design looks include `'frozen'` | Combat's `StatusId`; art adds `frostbitten` |
| C23 | Input | world `InputService { isHeld, pressed }`; ui-ux `{ held(a: Action), onPress, stickVector, lastDevice, pushContext }`; ui `Action` clashes with combat `Action` | ui-ux's service, renamed `InputAction` |
| C24 | RNG | architecture float `next()`, `int(maxExclusive)`, `chance(p)`, mulberry32; combat sfc32 + splitmix32, integer `int(lo, hi)`, `chance(num, den)`, `pick`; world and trainers `() => number` | Combat's integer API + `fork(label)`, `snapshot/restore`; every function takes `Rng` |
| C25 | Talent activation | creatures-progression: owned = active, limited to 1 capstone and 2 tier-4; ui-ux "Active 4/6", `toggleTalentActive`; trainers-competition Beastmaster "+1 active talent slot" | creatures-progression's model (v0.28 allows exclusivity); drop the toggle; Beastmaster becomes "+1 tier-4 allowance on one Kindrel" |
| C26 | Hall and stage records | world-regions and trainers-competition used franchise league terms for the hall record, the hall-eligibility check and the council stage; ui-ux the stage label | `HallDef` (trainers-competition), region lists hall ids; `isHallEligible`; stage `'bracket'\|'council'\|'finalStage'` (§4) |

Also renamed at freeze: `levelMoveset(form, level, aiTier)` / `movesAt` → `levelMoveset(formId, level, kitTier)`; `npcExpertise` / `seedNpcExpertise(…, pct)` → `seedNpcExpertise(k, types, points)`; combat `ComboDef.components` vs creatures-progression `{ a, b, tier }` → player combos `{ comboId, name, components, tier, trigger?, masteryPts }`, tiers 1–2 `sequential`, 3 `conditional`/`reactive`, 4 `signature`; the eligibility check → `isHallEligible(k, regionId)`; `expeditionCount` / `k` / `completedRegions` / `completedAtEntry` → one `completedRegionCount(world)`.

## 2. Ownership conflicts and orphans

### 2.1 Paths claimed twice

| # | Claim | Resolution |
|---|---|---|
| O1 | Top-level layout: architecture `src/engine/<domain>`, `src/content`; combat `src/combat`; creatures-progression `src/progression`, `src/data`; trainers-competition six top folders; creature-design `src/creature-art`; ui-ux `src/ui`, `src/input`, `src/strings`; world and story a root `content/` | §5 layout |
| O2 | Input: architecture A6 `platform/input`; ui-ux `src/input` (both port `stick.ts`) | ui-ux owns `src/platform/input`; A6 keeps storage, audio, boot, fonts |
| O3 | Viewport: architecture `platform/view`; ui-ux `src/ui/viewport.ts` | ui-ux |
| O4 | Art runtime: architecture `src/art/runtime`; creature-design `src/creature-art/{render,runtime,anim}` | Architecture: generic baker/atlas/LRU (`src/game/art/bake`). creature-design: pure render, sprite, clips, manifest, family chunks |
| O5 | Catalog: creatures-progression `FormDef.regions` "the single source"; creature-design `regions.ts` + solver | creature-design owns `content/catalog/<region>.ts`; creatures-progression owns `regionCatalog()` and validators |
| O6 | Family files: architecture splits stats/art files; creatures-progression CP8.n and creature-design CD-7–14 both produce the same families | One folder `content/families/<id>/{brief,art,data}.ts`, one production track per batch, creature-design leading, creatures-progression validators gating; CP8.n merged in |
| O7 | Region scripts: world `content/regions/<id>/scripts/**` vs story `content/story/<regionId>/` | `content/regions/<id>/{world,trainers,story}/` |
| O8 | Trainer data: architecture `src/content/regions/<id>/trainers`; trainers-competition `src/data/trainers`, `src/data/halls` | `content/regions/<id>/trainers/` |
| O9 | Simulation: architecture harness; combat says trainers-competition owns the simulator; creatures-progression and trainers-competition each a `tests/campaign` | Architecture harness `tests/sim/campaign`; combat `runMany`; trainers-competition personas; scenarios `tests/sim/campaign/scenarios/<area>-*.ts` |
| O10 | RNG module: architecture vs combat `rng.ts` | Architecture (C24 API) |
| O11 | Review tooling: architecture `tools/lineup` vs creature-design `tools/art-review` | creature-design |
| O12 | Unit tests colocated (architecture) vs `tests/progression`, `tests/ai` | Colocated |

### 2.2 Orphans and push-offs

| # | Responsibility | State | Proposed owner |
|---|---|---|---|
| P1 | **Capture odds** (§22 v0.40) | combat asks world for `CaptureResolver`; world silent; creatures-progression owns only the record | creatures-progression (`engine/progression/capture.ts`); trainers-competition supplies class/rank modifiers incl. unowned "trainer capture capability"; rename combat's genre-like `shakes` |
| P2 | **Level-band function** | four claims (C16) | creatures-progression (bands, XP and learnsets are one tuning problem); trainers-competition keeps stage/AI/kit tiers in `engine/scaling` |
| P3 | **Move catalog** | combat says creatures-progression; creatures-progression says combat | combat, dedicated track T9 |
| P4 | Items and economy (orbs, healing, held, catalysts, manuals, money, shops, `TrainerDef.reward`) | architecture "creatures-progression / combat"; no money design | creatures-progression; check money against §19 "no grindable currencies" |
| P5 | Talent effect kinds | creatures-progression → combat; C3 builds only basics | combat T13, from creatures-progression's list |
| P6 | Objective, endurance, cooperative, boss formats (§17 v0.35) | story → combat → trainers-competition; no objective win condition | combat (rules), trainers-competition (encounters) |
| P7 | Endgame (§23 v0.45): facilities, legendary encounters, rare expeditions, grandmaster trials | none except TC10 | trainers-competition + world-regions venues |
| P8 | Starter selection | creatures-progression → story; story "no starter-from-professor"; ui-ux "a story beat" | story (scene), creature-design (families), creatures-progression (rule, m1) |
| P9 | Non-creature art: tiles, NPC/player sprites, portraits, icons, beam and move effects | world → creature-design, which covers Kindrels only | world-regions (tiles, actors), ui-ux (portraits, icons, effects) under M2 style |
| P10 | String tables and loader | ui-ux and story → architecture, which omits it | ui-ux |
| P11 | Presets (§3 v0.49), seen/caught catalog, storage cap | ui draws; no data owner | creatures-progression |
| P12 | Excavation loot and fossil revival | world "jointly"; revival unowned | world tables; creatures-progression items, revival, EP sign-off |
| P13 | Music/SFX content; tutorials and staged complexity (§21 v0.43) | engine only; story points to unplanned ui-ux pop-ups | ui-ux |
| P14 | World ranking (story Chapter 3, epilogue) | no function | trainers-competition |

## 3. Numeric and rules conflicts

**N1. Damage level term against the stat curve.** combat calibrates `levelFactor = levelPower/6` on the §9 index (L1 = 100, L1000 = 860) with a provisional `⌊B·LP/100⌋ + 5`. creatures-progression defines `E(L) = 400L/(400+L)`, `stat = ⌊B·E/50⌋ + 5`, `HP = ⌊B·E/50 + E⌋ + 10` (all table rows verified). Recomputing combat's case (base 80, power 80, STAB) with `E/6`: L100 gives 29–35 of 218 HP and L1000 99–117 of 752, both **13–16%**, about 7 hits instead of 3–4. **Change to `levelFactor = E(L)/3`**: 56–67 of 218 and 196–231 of 752, **26–31%**. Consequences: L200 against L100 now deals **69–81%** (combat's table says 52–61%) because E(200)/E(100) = 1.67, not 1.43; at L1–3 every neutral hit is exactly 3 of 12 HP; the `+2` constant compresses power (120 vs 40 power is 1.8× at L5, 2.8× at L100). Regenerate combat's table; creatures-progression's claim that E is "close to §9" is wrong at low levels (L100/L1 is 2.65 on §9, 80 on E). Add L5 and L10 calibration rows; if early play feels flat, use `E + 10` in the stat formula.

**N2. Stamina against endurance stages.** combat Q1 recommends full stamina per High Council battle; §5 v0.10 forbids between-battle recovery. Benched Kindrels regain +5 per turn, refilling from 0 in 20 turns, and a council battle (6–8 foes × 3–5 turns) runs 18–40 turns, so carrying stamina over costs little. **Carry over** (m2).

**N3. Combo numbers.** creatures-progression: cost `0.8(A+B)`, power ×0.75; combat: `max(50, round(0.8(A+B)))`, ×0.7. Two basic moves: 16 vs 50 stamina. Combat's numbers stand.

**N4. Bands.** trainers-competition's `hi(k) = 40 + 35k + 2.5k(k−1)` reproduces hi (40…390, 460 at k = 8), but `lo(k) = hi(k−1) − 10` gives 105/150/200/255/315 for k = 3–7, five above §10's 100/145/195/250/310 used by creatures-progression and world. Effect: a fourth-visit hall master at p = 0.30 is **118** (world) vs **122** (trainers). **Use a table equal to §10 plus k = 8 = 380–460.** trainers-competition's team "113, 112, 110…" contradicts `round()` (65 + 0.97·50 = 113.5 → 114) and appears only because 0.97·50 is 48.4999… in doubles. Use per-mille integers: `lo + ⌊(pMille·(hi−lo) + 500)/1000⌋`.

**N5. Learnsets.** `LEARN_LEVELS` verified (32 slots, 10/5/5/5/3/3/4/3 per band; still ≥ 2 per band under the formula). It **fails k = 8 (380–460)**: only slot 400 falls inside, against the ≥ 2 invariant demanded by §10 v0.51. Add slots 430 and 460.

**N6. XP against scaling.** XP table verified (66; 10,290 to L50; 131,340 to L200; ≈ 813,800 to L500; ≈ 5,239,400 to L1000; M(0.8) = 0.585; ≈ 72 wins for the last level). The "lvl-1 foe: 22" example ignores stage-1 `xpYield` 0.8 (gives 18). trainers-competition's Casual ×0.95 NPC levels cut XP by 0.95^2.4 = 0.88 and expertise gain by 10%, so Casual players progress **slower**: drop it (m6). With recipient-relative XP each region costs 3 equal wins per level climbed; band rises of 35→65 levels make late regions about 1.9× as long as the second. T25 checks pacing per visit position.

**N7. EP pacing.** creatures-progression's starter tally (340 EP in region 1) omits halls and championship battles at 10 EP each (≈ +180). At ≈ 520 EP the starter passes the 350 needed for stage 3 about two-thirds through region 1, not "by the end of the second region". Raise the typical 2→3 threshold to ≈ 450 or cut boss EP; CP7 asserts both evolutions.

**N8. Expertise.** One scale (C8). n equal pairs give p = 166.7(1 − 0.976ⁿ): **64.1** after 20 (draft says 63.5), cap at ≈ 38 (correct); the cap is a clamp, acceptable under v0.14. NPC values in points: hall master 27 + 8.3k, champion 50 + 8.3k, capped at 100.

**N9. Talents.** 340 per path, 580–650 useful maximum and first capstone at ≈ L340 verified; ui-ux and trainers-competition active-slot assumptions conflict (C25).

**N10. Type caps.** creature-design ≤ 14% of a catalog, every type on ≥ 6 forms; world ≤ 20% of habitat slots and ≥ 14 of 19 types wild; trainers-competition ≤ 12% of entrants. Keep creature-design's as the target; world checks all 19 types obtainable (wild or by evolution); trainers keeps 12%.

**N11. Family mix.** creatures-progression ≈ 350 families without legendaries vs creature-design 360 (318 + 312 + 54 + 40 + 28 + 48 = 800; 1,120 shared entries; verified). Adopt creature-design's. Pilot family 12 says "shared tier 4" but lists three regions.

**N12. Save size.** creatures-progression caps notable entries at 64, architecture at 20. At 64, a Kindrel is ≈ 5.1 KB; 1,500 stored ≈ **7.7 MB per slot**, ≈ 46 MB with 3 slots and backups. A3's test (600 × 2.8 KB = 1.7 MB) is too small; test 1,500 maximum-size Kindrels and set a storage cap.

**N13. Sprite size.** creature-design: `xl` = 157 px on a 720 px reference (22% of height); ui-ux: XL fills a 170 dp box of 540 (31%, 227 px at 720). CD-2 ("157 ± 5 px") and UI-2 (fills the box) cannot both pass; ui-ux lacks `colossal`. creature-design owns relative heights, ui-ux the box (which caps `colossal`); one shared fixture for both tests.

Simulation budget: trainers-competition's 30 ms and 120 ms AI budgets as wall-clock cut-offs break determinism; count nodes instead. At ≈ 200 battles × 15 decisions × 30 ms a region run takes ≈ 90 s; architecture's nightly matrix (20 seeds × 4 personas × 4 difficulties × 5 positions × 8 regions = 12,800 runs) costs ≈ **320 CPU-hours**. Use Greedy proxies on pull requests and sample nightly.

## 4. Contradictions with the design document

| # | Draft | Says | Binding text | Fix |
|---|---|---|---|---|
| D1 | trainers-competition | League-term identifiers for the council stage, its index, the hall record, the hall-master role, the hall battle module and the eligibility check | `CLAUDE.md` league terms; `DECISIONS.md` hall / hall master / High Council | `council`, `councilIndex`, `'councillor'`, `'hallMaster'`, `HallDef`, `hallBattle.ts`, `isHallEligible` (applied in the drafts, 2026-12-07) |
| D2 | world-regions, creatures-progression | League-term identifiers for the hall slot and the eligibility check | same | `HallSlot`, `isHallEligible` (applied) |
| D3 | ui-ux | A league term in the championship stage label | same | "Bracket → High Council → Final" (applied) |
| D4 | combat | Two franchise move or ability names (a speed-doubling side condition and a terrain-immunity hook); also `taunted`, `Rest` | §26 no copied move databases | Renamed "Following Wind" and `airborne` (applied); original names for all catalog entries; run the rest through the hashed scan |
| D5 | trainers-competition | A franchise NPC title, plus "Scholar" | same | Original title list (story); the franchise title was renamed "Trailwalker" (applied) |
| D6 | combat | Q1 recommends full stamina between endurance battles | §5 v0.10 no between-battle recovery | Carry over (N2) |
| D7 | trainers-competition | final stage "can contain 0, 1 or 2 rivals" | §5 v0.8 mandatory rival win; v0.51 checkpoint "after the rival battle" | Guarantee ≥ 1: if no rival is top 3, the best-placed rival challenges (m7) |
| D8 | story | Nadia leaves the rivals for the anti-competition Front, Chapter 3 to Iron Capital | §6 v0.39 every rival seeks world number one and competes recurringly | She argues with the Front but keeps competing |
| D9 | trainers-competition | Casual ×0.95 NPC levels | §10 fixed bands; §20 difficulty via AI | Remove (m6) |
| D10 | creatures-progression | `EvoCondition 'stat-lean'` | R04: identical stats per form and level | Delete (vacuous) |
| D11 | creatures-progression | expertise ×2 on first meeting a **form** | §11 v0.51 removed species expertise | Key to first meeting of the type, or drop |
| D12 | story, creature-design | underground "pending" / "if approved"; risk "underground is rejected" | §4 v0.55 approved | Update; drop the fallback |
| D13 | creature-design | brief lists habitats without climates; world needs `formHabitatClimates` | §4 v0.55 six climates | Add `climates` per habitat |
| D14 | ui-ux, world, combat, story | title "placeholder until the owner picks one (§26 v0.53)"; "no glide item (v0.55)"; combat drafted against v0.54; Ashdown "post-game exhibition" | §26 v0.55 title "Kindrels: Eight Horizons"; glide is §26 v0.53 patent risk; §10/§23 defer extra post-game battles | Fix title and citation; recheck combat against v0.55; drop the exhibition or move it to P7 |

Also: creature-design puts 5 exclusive legendaries in every regional catalog, while §23 v0.45 makes legendary encounters endgame and §10 defers revisit-only elite encounters (folded into M4). First Wilds needs its own regional championship venue (§3 v0.7) besides the World Arena. Verified clean: combat's type chart (136 entries, genre-standard plus §16 v0.53 Astra; no mutual 2× pair); no riding, no IV/EV, no time-based EP; capture is a beam everywhere.

## 5. Integrated source layout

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

## 6. Integrated track plan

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
| T23 | Family batch 1 (starters, Tidewater, pilot-B) | `content/families/<batch 1>` | T1 approved, T9, T11 | All gates and validators. **Gate M2 + pilot approval** | Opus |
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

## 7. Owner questions, consolidated

### Major (5)

**M1. Core battle rules.**
- (a) Equipped slots (creatures-progression Q1): 6 + 2 / 4 + 1 / 5 + 2. **Recommend 6 + 2**: with stamina replacing per-move use counts, per-turn choice carries the build.
- (b) Combo resolution (combat Q2): one action with a visible windup, components at ×0.7 / two-turn chain / full power at very high cost. **Recommend the windup** (bounded at 1.4×, counterable).
- (c) Items in battle (combat Q3; §5 leaves in-battle healing open): capped / none in halls and championships / unrestricted. **Recommend capped**: unlimited wild, 2 per hall or championship battle, using the action.
- (d) Retrying a lost final-stage battle (trainers-competition Q1; v0.10 vs v0.51): that battle only, with full recovery / that battle, depleted (soft-lock risk) / recovery between all battles. **Recommend the first.**

**M2. Art direction, decided at the pilot review.**
- (a) Rendering (creature-design Q1): flat + automatic cel shade / flat / two-stop gradients. **Recommend flat + cel shade.**
- (b) Battle facing (creature-design Q3 + ui-ux Q4, which disagree on which side is mirrored): one side-view pose, foe mirrored / drawn back views / back views for the player only. **Recommend one pose**, authored facing right, foe mirrored.
- (c) UI look (ui-ux Q3): paper and ink / dark glass / paper and ink with per-region accent. **Recommend per-region accent.**
- (d) Non-creature art (P9) follows the approved creature style.

**M3. Story direction** (story Q1–Q4), reviewed as one bible.
- (a) Arc: Starfall / The Shapers / The Ledger. **Recommend Starfall.**
- (b) Rivals: 3 / 5 / 7. **Recommend 5.**
- (c) Endings: one with flavour / two or three. **Recommend one.**
- (d) Standard-region factions: three local plots and two without villains / one each. **Recommend the first.**

**M4. Content counts.**
- (a) Halls per region (world-regions Q1): 8 everywhere / 6 standard, 5/7/5 advanced (47) / 5 and 6. **Recommend 6 and 5/7/5.**
- (b) Legendaries (creature-design Q2): 24 / 40 / 56, and placement. **Recommend 40**, in regional catalogs but met only through the approved endgame rare expeditions, so no revisit content is added; story anchors are fought in the story and captured in the endgame.

**M5. Competition scope.**
- (a) Class roster (trainers-competition Q4): all six / four / modular perks. **Recommend all six.**
- (b) Global championship (trainers-competition Q3; needed only by T27): 32 invited, knockout with third place, then a final stage / 64 format / round robin. **Recommend 32 invited.**

### Minor (reclassified)

| # | Question | Resolution | Why minor |
|---|---|---|---|
| m1 | Starter hall eligibility (creatures-progression Q2; trainers-competition D12) | Counts as caught in the first region entered | Literal per-individual rule |
| m2 | Stamina across endurance battles (combat Q1) | Carries over | Literal v0.10 |
| m3 | Talent saturation above ≈ L650 (creatures-progression Q3) | Accept; revisit with endgame | v0.51 "rarely reached" |
| m4 | Revisit timing (world-regions Q2) | Only between expeditions | Forced by R06, v0.49 |
| m5 | Championship level normalisation (trainers-competition Q2) | None | v0.7, R12 |
| m6 | Casual level multiplier | Removed | Restores §10 |
| m7 | Empty final stage | Guarantee one rival | v0.8, v0.51 |
| m8 | Save slots (architecture Q1; ui-ux) | 3 manual + 1 autosave + export, no cloud | No scope change |
| m9 | Offline / install (architecture Q2) | After the slice | Technical |
| m10 | Preview access (architecture Q3) | Behind Cloudflare Access until IP clearance | Low cost; **owner must set up Access** |
| m11 | Foe information (ui-ux Q2) | HP and stamina bars, no numbers | Matches combat D8 |
| m12 | Effectiveness hints (ui-ux Q1) | Shown once learned; setting for always/never | UI default |
| m13 | Art review cadence (creature-design Q4) | Pilot + one sheet per region | Process |

## 8. Top risks

1. **Contract churn.** 26 open contract conflicts; if I1 freezes too little, waves 1–2 collide. *Mitigation:* freeze every §1 row before wave 1; later changes only through small `contract:` pull requests.
2. **One calibration chain.** Damage constant, stat curve, XP, EP, bands and learnsets interlock, and three are already inconsistent (N1, N4, N7). *Mitigation:* shared fixtures between T3 and T4; T25 runs on the slice early.
3. **Simulation cost and determinism.** Wall-clock AI budgets break replays; the nightly matrix is ≈ 320 CPU-hours. *Mitigation:* node budgets, Greedy proxies on pull requests, sampled nightly runs.
4. **Art gate latency.** All 800 forms and all non-creature art wait on the pilot and M2. *Mitigation:* T1 in wave 1; owner packet turned round in days.
5. **Unowned volume.** Moves (P3), items (P4), non-creature art (P9), audio (P13) and endgame (P7) had no owner; with 360 families and about 48 maps, real content exceeds the drafts' budgets.
6. **IP leakage through names and conventions.** League and move names (D1–D5), genre plate layout, near-genre type chart (§24). *Mitigation:* hashed scan over `src/` and `content/`; original-names review per batch.
7. **Save growth.** ≈ 8 MB per slot at 1,500 Kindrels (N12). *Mitigation:* storage cap, notable-entry cap, IndexedDB, the 1,500-Kindrel test.
8. **Integrator throughput.** About 40 tracks merge one pull request at a time. *Mitigation:* ≤ 6 lanes, auto-registered content, folder-confined production pull requests.
