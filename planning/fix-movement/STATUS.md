# FIX-MOVEMENT status

Branch `claude/fix-movement`, from `main` c9126585. Source: the blind speedrun reports on `claude/speedrun-canopy`, `claude/speedrun-iron-capital` and `claude/speedrun-starwell` (`planning/playtest/speedrun-*/REPORT.md`), plus the later reports on `claude/speedrun-first-wilds`, `-fjord` and `-tidewater` (no report on `-terrace` yet).

## 1. Taps and holds: FIXED

**Cause (reproduced in Chromium on `?scene=world-fixture`).** The overworld only polled held keys once per frame (`WorldScene.intent`). A tap whose key-down and key-up both landed between two frames was never seen: no step and no turn. A tap held for 30 ms or longer already stepped. There was no turn-in-place delay to tune. The "Left presses only turned the character" in the Starwell report was a blocked step (the exit was one row off), which turns the player by design.

**Fix.** `src/game/world/moveIntent.ts` (pure, unit-tested) now decides the step at each boundary:
- Every direction press (an `onPress` edge in the overworld context) is remembered until the next step boundary (the next frame when the player stands still). If no direction is held there, the press takes one step (or turns the player when the tile is blocked) and is then used up. One press made during a step is kept for the boundary that ends it, however long that step takes in real time. Taps are not queued, so they cannot overshoot. A busy world (a dialogue, a battle, a script) clears the buffer on every frame.
- **Follow-up (integrator, integ-w34 CI).** The first version gave a tap a 250 ms real-time limit. At a low frame rate, a 290 ms step stretches past that limit because each frame's advance is capped, so about 1 tap in 20 pressed during a step was dropped. This was reproduced with CDP CPU throttling at 8× (1 of 20 lost). Now no tap is lost: 0 of 40 at 6× and 0 of 40 at 8×. The new e2e check "under CPU throttling, a tap during a step always takes the next step" runs 80 trials at 6× on desktop (a 1-in-20 drop escapes it with odds below 2%). It fails against the old limit.
- **Holds absorbed by walls.** The first held direction keeps priority (unchanged). The other held directions are now passed to the sim as `alt`, newest first. When the first direction is blocked and an alternative is open, the sim takes the alternative (`WorldSim.pickDir`, a probe with no side effects). Holding Right + Up against a wall now slides up instead of standing still. A new two-key hold is led by the newer press, not by the fixed up/down/left/right order.
- The battle, dialogue and script guard (`systems.busy()`) resets the buffer, so a press made during a dialogue never walks afterwards.

**Later reports, same cause.** First Wilds: "stepping left into the elder from his right side did not interact until I approached from below. The sprite does not visibly turn". A one-frame tap toward a blocked tile was lost, so the player never turned to face the elder and Enter talked to nothing. Such a tap now turns the player in place (e2e test). Fjord: "walking by held keys was unreliable in my driver (timing)".

- **Follow-up 2 (integrator, integ-w35 CI, `canopy-grapple.spec.ts` at the Highbough ladder head).**
  - **The report.** The player ended at (22, 14) instead of (18, 13), twice, on one slow 1-worker run with 486b1a64. Two other runs passed. The artifact screenshot could not be fetched here (the network policy blocks the artifact host).
  - **Hypothesis "busy flickers there": not confirmed.** A frame-by-frame trace of `busy()` through the climb and the plaza walk, at 1×, 6× and 20× CPU throttling, showed no busy frame. Highbough has no tile or area script at the ladder head, and the same trace at the Cradlewater → Stiltmoor seam showed none either.
  - **What the CI log does show.** The test took 1.1 min, so `goTo`'s 24 rounds of 12 taps did not all go unanswered (that would take over 2 min). The player was moving. Ending on (22, 14), next to the target row, fits a back-and-forth (14 → 12 → 14) of two tiles per tap, the overshoot the spec's own comment reports from CI.
  - **A race that produces two tiles per tap, which my fix made more likely.** A tap whose key-down and key-up fall between two frames is buffered. Until the next frame, `moving` read false, so a check waiting for `moving === false` could pass, read the old tile and tap again. The second tap then lands during the first step. It is now always kept, whereas the old 250 ms limit often dropped it on a slow runner.
  - **Fixes.** The world test state's `moving` is now also true while a buffered tap waits for its step (at most one frame). The new check "right after a tap the world already reads as moving, before any frame has run" sends key-down and key-up in one task and reads at once. It fails against the old definition and passes on all three viewports.
  - **Busy handling (question 2).** The per-frame reset no longer fires on any busy frame. A press made while the world is busy is dropped. A tap survives a busy spell of up to `BUSY_GRACE_MS` = 250 ms (a one-frame script or an autosave). A longer spell clears it (`MoveIntent.frame`, unit-tested).
  - **New checks "a tap right after arriving somewhere is not eaten"** (three viewports): the first tap in Stiltmoor straight after the seam from Cradlewater, and the first tap at the Highbough ladder head straight after the climb (22, 14 → 22, 13).
  - **Results.** Both existing movement specs are unchanged. `canopy-grapple.spec.ts` passes on all three viewports. The CI failure itself was not reproduced here, so whether this fixes it will only show on CI.

**Not changed.** Single-key holds into a prop still stop. The sign and tree corridor near the Rootfall ranger post (canopy report J) is region layout, owned by TOWNLIFE.

## 2. Run: FIXED

- **Persistent toggle.** A new Options setting, **Always run** (Off by default, stored with the other play preferences in `kindrels.prefs.v1`). With it on, the player runs without Shift, and holding Shift (or pad B, or the touch Run toggle) walks. The world reads it live, so changing it in the menu applies at once.
- **Exit brake.** In the campaign, a run carried over from earlier steps stops on the last tile before the player would leave the area (a seam, a region gate, or a warp on the map edge) for `EXIT_PAUSE_MS` = 350 ms. The player faces the exit during the stop. Still holding, the player crosses and keeps running. A fresh press, a walk, a scripted walk, and doors inside a map are never braked.
- The brake is a `WorldSim` option (`exitPauseMs`) that `src/game/slice/play.ts` sets. The engine default and the world fixture stay unbraked, so the T6 acceptance test ("a held Run carries across a seam, a door and a gate", unit and e2e) is unchanged and passes. The fixture takes `&exitPause=<ms>` and `&alwaysRun=1` for the new e2e checks. The reasoning is in `planning/DECISIONS.md`.

## 2b. The Reed Skiff prompt (integrator request, from speedrun-tidewater): FIXED

1. **Asked only when stepping toward the water deliberately.** A walk or run carried to the water's edge (out of Stiltmoor's healer, along the boardwalk) now stops there without a prompt. It asks only if the player keeps pushing toward the water for `BOARD_PUSH_MS` = 450 ms. A fresh press or tap toward the water from standing still asks at once (`WorldSim`, unit and e2e tests). Walking parallel to the water never asks. The new wall slide never takes a boarding step as an alternative.
2. **Esc means No.** `choose(..., cancel = 1)`.
3. **The focus starts on Yes** (`initial: 0`), and the prompt is guarded (`guard: true`), so Confirm presses from just before it do not answer it. Arrow keys pressed while the box is open still move the focus, as in every dialogue box: that is the kit's dialogue behaviour (FIX-DIALOGUE), not changed here.
4. **A skiff is drawn. ART PLACEHOLDER** (`src/game/world/render/skiff.ts`): a small reed hull painted on a canvas. It shows on the offered water tile while "Board the skiff?" is open, and under the player while afloat. Final art belongs to the art tracks. The world test state exposes `skiff: 'offered' | 'afloat' | null`.

**FIX-PROGRESS's "Right here" at Stiltmoor (860a7aa9, checked on a build of that commit).** The rack at (10, 18) cannot be stepped on. From (10, 17), facing down, Enter gives "Found Reed Skiff", and the goal line moves on to the hall. Remaining nit for FIX-PROGRESS: the line already says "Right here" at (10, 16), two tiles from the rack.

## 3. Whiteout recovery: NOT CHANGED (owner rule), reported

`design/GDD.md` §4, **OWNER DIRECTION (v0.62), ruling 2**, says: "The respawn is the last care house. Healing in a care house, or first entering one, makes it the respawn point; a beaten player wakes inside the last care house reached, and the healer says so." This is an owner rule, so per the brief neither change was made:
- respawning at a hall's entrance after a loss inside the hall, and
- respawning at the nearest visited mending house by walking distance instead of the last one reached.

The code implements the rule as written: `campaignAreaEntered` sets the respawn when the player enters a mending house or a region's arrival town, and `campaignWake` wakes the player there. The loss fee (v0.62 ruling 3: the prize, at most 10% of the wallet and at most 200 marks) is untouched.

**What the reports show (for the owner):**
- **Starwell.** The tester lost at Canyonmouth Hall and woke at Wayspring (about 100 tiles away), but **Canyonmouth has its own mending house** (`canyonmouth-mending-house`). They had never stepped inside it, so it was never their respawn.
- **Iron Capital.** The tester woke at Cinder Gate or Old Quarter, 2–5 minutes from Foundry Hall, but **Foundry Ward has its own mending house** (`foundry-ward-mending-house`). Same cause.
- **Tidewater.** The tester lost to the first hall trainer and woke at Cradlewater, "27+ steps back, because I had never used Stiltmoor's healer". Later they lost at Upriver Mill Hall and walked back from Stiltmoor (about 6 minutes).
- **First Wilds.** About 70 steps (about 2 minutes) back after each of 4 losses at Emberroot Hall.
- **Canopy.** Pyramid Hall is in Lianaway, a route node with no mending house. The nearest is Rootfall (about 100–110 steps). A layout question for TOWNLIFE-canopy or LEADERS, not a respawn rule.

**Options for the owner (major decision: changes an approved rule):**
- (a) Keep the rule. Guidance (FIX-GUIDANCE) points new arrivals into each town's mending house, and a hall town's mending house becomes the respawn on the way in.
- (b) Amend ruling 2: a loss inside a hall wakes the player at the hall's entrance, healed. The steward already heals between hall trainers, so this matches the hall's own care. This is the brief's proposal.
- (c) Amend ruling 2: wake at the nearest mending house the player has entered, by walking distance from where they lost.

(b) and (c) can be combined. Either is small to build once approved: `campaignWake` takes the loss area, and `afterBattle` already knows whether the battle was a hall battle.

## 4. Early wild levels: MEASURED, reported per region (no change)

Full table: `planning/fix-movement/ENCOUNTER-LEVELS.md`, generated by `WRITE_LEVELS=1 npx vitest run tests/sim/world/early-levels.test.ts`. The test checks all eight regions and the Starwell dunes case.

**Where the numbers live.** A wild level is `levelAt(bandFor(k), relLevel)`. The band table (`src/contracts/bands.ts`) is a FROZEN contract, and every `relLevel` is set per slot in each region's `content/regions/<r>/habitats/*.ts`. There is no engine-wide offset table, so per the brief nothing was changed.

**First walking habitats at k = 0, against the Lv 5 first partners** ("above" is the chance a wild met there is above Lv 5, using slot weights and a uniform per-mille draw):

| Region | Nearest walking habitats | Levels | Above Lv 5 |
|---|---|---|---|
| Canopy Ruins | Fernroot Trail | 3–5 | 0% |
| First Wilds | Cinderfall Road | 3–6 | 6% |
| Fjord Isles | Harrow Strand | 3–6 | 6% |
| Iron Capital | Smelter Road | 3–5 | 0% |
| Sky Shelf | Meadow Steps (both) | 1–6 | 4% |
| Starwell Desert | Glass Dunes (both) | 3–6 | 6% |
| Starwell Desert | Steppe Road (both) | 3–6 | 31% |
| Starwell Desert | **Salt Lake Shore** | **6–9** | **100%** |
| Terrace Highlands | Barley Terraces | 3–6 | 6% / 31% |
| Terrace Highlands | **Broken Aqueduct** | **4–7** | **56%** |
| Tidewater Delta | Glasswater Flats | 3–6 | 6% |

**Reading.** Against the Lv 5 starter, the nearest habitats are fair in every region: a wild above Lv 5 is at most a 6% chance, except Starwell's Steppe Road and Terrace's lower meadow (31%). The Starwell report's "Lv 6 wild against a Lv 4 party" comes from Glass Dunes (Lv 3–6, where Hurlbur, Gnashnip and Heedkit live). The tester's Lv 6 Hurlbur faced *caught* partners at Lv 3–4, not the Lv 5 starter. Catches in the same habitat roll Lv 3–6 too, so a new catch is often below the wilds around it. Outliers for the region tracks: **Starwell `salt-lake-crust`** (`STARWELL_LEVELS.saltCrust` [120, 200] gives Lv 6–9, 2 hops from Wayspring like the dunes) and **Terrace `aqueduct-shingle`** (Lv 4–7). The region tracks own these numbers.

## Tests

- Unit: `src/game/world/moveIntent.test.ts` (taps, buffer expiry, held priority and alternatives, Always run), `src/game/world/sim/worldSim.test.ts` (exit brake on a carried run; no brake for walks, fresh presses or without the option; wall slide).
- Measurement: `tests/sim/world/early-levels.test.ts`.
- e2e, desktop and both phone viewports: `tests/e2e/world/fix-movement.spec.ts` (a one-frame tap steps one tile and three taps walk three tiles; a tap toward a wall turns the player in place; Always run runs and Shift walks; the exit brake stops at a seam on the fixture and then crosses; in the real campaign, a run is braked at Cradlewater's east edge before Stiltmoor; at Stiltmoor, a walk to the edge does not ask, a fresh press asks with focus on Yes and the skiff shown, Esc is No, and Yes shows the skiff afloat). Results on this branch:
  - Full sweep of `tests/e2e/{world,touch,audio,campaign,slice}` and `heldRun.spec.ts`, three viewports, before the skiff change: 202 passed, 131 skipped by design (per-viewport skips), 0 failed.
  - After the skiff change, the world, skiff, fast-travel, Tidewater, touch, fps and audio specs: 54 passed, 11 skipped. The audio scheduler budget failed once with parallel workers, then passed alone. The fps gates (`world.spec.ts` 60 fps loop and `audio/perf.spec.ts`), run 3 times each with one worker: 12 of 12 passed.
  - `npm run check`: all green. Three timeouts (art budget, champion8, endgame-facilities) occurred only while browser tests ran in parallel and pass alone; none touch this track's code.

## Owned files touched

`src/game/world/{moveIntent.ts, WorldScene.ts, fixtureEntry.ts, sim/worldSim.ts, render/skiff.ts, systems/WorldSystems.ts (askBoard only)}`, `src/game/ui/prefs.ts` (`alwaysRun`), `src/game/slice/optionsPanel.ts` (one setting row, shared with FIX-MENUS: a small additive change), `src/game/slice/play.ts` (two `WorldSceneData` fields).
