# FIX-PROGRESS: status

Branch `claude/fix-progress`, from `claude/townlife-canopy` (3b272c79) with `claude/townlife-core` merged in.
Source: blind playtest speedrun-canopy (`planning/playtest/speedrun-canopy/REPORT.md` on `claude/speedrun-canopy`), bugs A, B, C and 4.

## Root cause of the hard stop after crest 2 (bug A)

Reproduced in a sim (`tests/sim/progress/harness.ts`, the game's `WorldSim` and `WorldSystems` over the campaign content) and in the browser.

- The Grapple Line at Rootfall is an item object with `via: 'npc'`. The area contract says this means "handed over by a fixed NPC", but nothing ever implemented the handover. The ranger's trigger only says its lines ("Take a grapple line from the rack…").
- The rack is a yellow dot on open, walkable ground (`rootfall` 2,12, right beside the ranger). Walking onto a `via: 'npc'` item does not pick it up, and Confirm only looked at the tile *ahead*, never the one underfoot. The goal line's route ends on or next to the dot and says "Right here". A player standing on the dot and pressing Confirm in every direction gets the sign, the ranger's lines, or nothing.
- You could only take it by standing on the tile north or south of the rack and facing it. Nothing hinted at this.
- The Highbough vine ladder (`CLIMB` tiles) rejected the step with reason `capability`, and nobody listened for that reason, so the block was silent.
- The same open-floor rack trap was on the main route in Starwell (Canyonmouth), Sky Shelf (Driftmere) and First Wilds (Stonecircle). All 22 `via: 'npc'` items in the game had the "the person gives nothing" bug.

## Fixes

1. **Hand-over** (`src/game/world/systems/WorldSystems.ts`). After talking to someone, each untaken `via: 'npc'` item within 2 tiles (`HANDOVER_REACH`) whose nearest person is that someone is given, with "You received Grapple Line." and its pickup flag set. Confirm while standing on a present, untaken item takes it, unless something is ahead.
2. **Ladder line**. `WorldSim` now passes the needed capability with a `capability` block, and `WorldSystems.onBlocked` says "You need a Grapple Line to climb this." once per approach. For water it shows a toast, so walking along a shore is not interrupted. With the line, the ladder climbs as before.
3. **Goal line (bug B)** (`src/game/story/goal.ts`, `src/game/slice/goalWay.ts`).
   - Before: the number was the steps to the current area's exit. It restarted at every area change (the report's 12 → 27 → 57 → 42).
   - Before: with no line, "First take the Grapple Line: ← N steps west" was measured to the Rootfall rack, so N rose as the player walked toward Highbough, and nothing said where the item was.
   - Now: the number is the steps left to the destination (to the exit, then the plan's way beyond it). It falls by one per step across area changes. The item line names the item's area: "First take the Grapple Line in Rootfall: ← 197 steps west, toward Broadgrass Savanna".
   - The direction was not wrong. It pointed at the rack, which was the right target, but without the area name it looked wrong. It does not measure through blocked paths: the route uses the same step rule as movement, with NPCs as blockers.
4. **Evolution EP text (bug C)**: `epText` rounds EP to one decimal everywhere the Kindrel and evolution screens show it ("101.7 − 100 = 1.7 EP carries over").
5. **Merge fix**: Canopy side quests pass the `giver` field that TOWNLIFE-CORE made required, so `townlife-canopy` plus `townlife-core` type-checks.
6. **Pre-existing lint errors**: `src/game/campaign/shop.ts` and `tools/art-review/bakehash.mjs` failed `biome check` after the merge. Applied Biome's template-literal fix; behaviour is unchanged.

## Bug 4: Calla Brook's battle "skipped"

Not reproduced. Talking to her (`canopy-rootfall-ranger`, Rootfall 6,11) says the challenge, then opens the battle screen, which waits for commands. The new e2e check covers this. The likeliest explanation is the tester's setup: `speed=8`, skip animations, and Enter on the auto-focused strongest move. A level-11 party against her two low-level Kindrels can finish the fight in about two presses, so it looked like no battle happened. No code change.

## Tests

- `tests/sim/progress/main-route.test.ts` (all 8 regions).
  - Each region's main route is entered from the campus arch with an empty bag, since any region may come first. The route is every hall master in story order, then the championship registrar.
  - Whenever the next target is out of reach, the blocker must have a source that is:
    - reachable with what the route has granted so far;
    - working with the real `WorldSystems`, both where the goal line ends ("Right here", facing the item) and when standing on the marked tile;
    - granting: the item is in the bag and its pickup flag is set.
  - Closed gates (`opensWhen`) and roadblocks (`enterTile` triggers that walk the player back) are handled the same way. A flag source is a reachable person whose trigger sets the flag, fired and checked. No region uses either yet; the TOWNLIFE town tracks may add them.
  - A second block checks that each of the 22 hand-over items is given when the player talks to the person beside it.
  - **It fails on the pre-fix systems code**: the main-route walk fails in Canopy (`rootfall 2,12 … Confirm facing up gives nothing`, the playtest's exact spot), Starwell, Sky Shelf and First Wilds, and all 22 hand-over checks fail.
- `tests/sim/progress/canopy-grapple.test.ts` covers:
  - the ranger hands the line over;
  - Confirm on the rack tile takes it;
  - the ladder says why it is shut, once, and climbs with the line;
  - walking the shortest path from Rootfall to the Highbough Hall door, the goal-line count never rises and drops at most 1 per step, across five areas;
  - with no line, the goal line names the Grapple Line and Rootfall.

  The two goal-line tests fail on the old goal code.
- `tests/sim/progress/ep-text.test.ts`: the EP text.
- `tests/sim/world/hall-way.test.ts`: the Reed Skiff line now expects "in Stiltmoor" (same strictness, new format).
- `tests/e2e/campaign/canopy-grapple.spec.ts`, keyboard only, on desktop, phone portrait and phone landscape. All pass.
  - Uses the `&region=canopy` test start with crests 1 and 2 set as won and the Rootfall and Highbough route trainers set as beaten.
  - Steps: the ladder says why it is shut → the goal line names the Grapple Line in Rootfall → talk to the ranger → the line is in the bag → climb the ladder (the count falls) → walk to the door → standing in `highbough-hall`.
  - Calla Brook starts a real battle (desktop only).
  - I did not rebuild the old code to watch this spec fail; the sim tests above prove the old failure.

What each region's main route fetched (no region needed a data edit; the engine rule covers them all):

| Region | Fetched on the way |
|---|---|
| Tidewater | Reed Skiff (Stiltmoor), Grapple Line (Upriver Mill) |
| Terrace | Grapple Line (Stepvale), Reed Skiff (Saltstair) |
| Starwell | Reed Skiff (Glass Dunes), Grapple Line (Canyonmouth) |
| Fjord Isles | Grapple Line (Pinecrest) |
| Canopy Ruins | Grapple Line (Rootfall, before Highbough Hall), Glow Lantern (Sinkward, before the registrar) |
| Sky Shelf | Grapple Line (Driftmere), Reed Skiff (Undershore) |
| Iron Capital | Reed Skiff (Canal Ward), Grapple Line (Old Quarter) |
| First Wilds | Grapple Line (Cinderfall Road), Reed Skiff (Stonecircle) |

`PRINT_ROUTE=1 npx vitest run tests/sim/progress/main-route.test.ts --silent=false` prints this.

## Seen, not fixed

- After the handover the Rootfall ranger still says "Take a grapple line from the rack". The Canopy name-scan test allows only `canopy-` and hall flags in Canopy scripts, so the script cannot read the pickup flag. A story pass could add a `canopy-` flag.
- Racks are still drawn as the generic yellow item dot on open ground, not as a rack prop.
- The goal line still sends the player away from the hall to fetch an item. The count to the item grows as they walk toward the hall; this is inherent, and the line now says where the item is.
- With the `&region=canopy` test start, the guide showed "Side goal (story): arrive in Mossgate" while the player stood in Rootfall or Highbough. That start places the player without visiting Mossgate; I did not check whether a normal game can show it.
- Other playtest items outside this track's scope:
  - item-target popup placeholder icons (2);
  - Bag "None left" in trainer battles (5);
  - region intro over the black fade (6);
  - hold-to-confirm evolve is not discoverable by keyboard (D);
  - keyboard scroll on detail pages (E);
  - Options clipped at 720p (F);
  - no healing between back-to-back route trainers (G);
  - lead slot never explained (H);
  - defeated-trainer talk re-triggers on Enter (I);
  - props narrowing corridors (J);
  - hall 2 level spike and no recommended level (K);
  - no mending house near Pyramid Hall.

## Process

- `npm run check` passes (307 files, 4537 tests, run before the final commit).
- I pushed the first interim commit before running `npm run check`. The later check found only the lint items above and the harness import order, all fixed in the next commit.

## Round 2 (integrator, 2026-12-09)

1. **Autosave (speedrun-fjord issue 12): already in the game; nothing changed.**
   - The play loop saves on every area change, after every battle, after a whiteout and at the end of every script, including a healer's.
   - It writes the slot Continue loads (`SLICE_SAVE_SLOT`, slot 1).
   - A save asked for during a scripted battle waits until the script ends, and saves hold no battle state, so a game cannot resume mid-turn.
   - Browser probe: a test start in Canopy, then a move to Highbough, then a reload and Continue brought the player back in Highbough at the same tile.
   - The tester's run ended when their worker process restarted. If that browser profile was not persistent, as the Canopy tester's harness note says of theirs, any save was lost with it.
   - **Open, for the owner:** the save menu labels slot 0 "Autosave", but the game never writes slot 0. Its autosave goes to slot 1, shown as "Slot 1". A player who checks the menu would think there is no autosave. Which slot autosaves, and which one Continue loads, is a player-facing choice with old saves in slot 1, so it was not changed here.
2. **Whiteout return point (speedrun-fjord issue 5): works as the GDD says; nothing changed.**
   - All 50 healers that set a respawn set their own mending house, and a whiteout wakes the player there (checked with `campaignWake` for each).
   - Pinecrest's "Hut mender" is that town's mending-house healer, so entering or healing there makes it the return point.
   - The tester's road defeats came before they had reached Pinecrest, so Gullwick was correctly the last care house.
   - Making every healer a return point, route medics such as the Glass Dunes dune medic included, would reverse GDD v0.62 ruling 2 ("the respawn is the last care house"). That is an owner decision.
   - The real gap is signposting Pinecrest's mending house from the road, which belongs to FIX-GUIDANCE.
3. **Practice-catch loop (speedrun-first-wilds bug 1): fixed.**
   - New engine option `spareSide`: that side's Kindrels never drop below 1 HP. The game sets it only for the region welcome's practice battle.
   - All eight regions share that welcome (`src/game/slice/welcome.ts`), so one rule covers every region. The other scripted wild battles are quest catch steps, not tutorials, and are unchanged.
   - The practice already offered "That's enough" after each failed try, so it was not strictly a soft-lock. But "Try again" is the focused default, and the practice could never be caught by an over-levelled partner.
   - Test `tests/sim/progress/practice-spare.test.ts`:
     - a level-band-top single against a band-bottom single faints without the option;
     - with it, the spared side is hit but never below 1 HP and never faints;
     - sparing the other side still lets the weak side be knocked out.
