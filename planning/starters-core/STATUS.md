# STARTERS-CORE status

Owner direction v0.63 (2026-12-08): "a starter in every region". The university campus gives no Kindrel. Each of the eight regions offers its own three first partners (level 5) in a short welcome on the first arrival in its friendly first town. Branch `claude/starters-core`, based on main `b4b5da7`. It merges `claude/fix3b` (DONE), `claude/starters-data` (DONE), `claude/fix3a` (DONE), `claude/integ-w26` and `claude/integ-w27`. The rulings are in GDD §15 ("OWNER DIRECTION (v0.63)"), with a changelog row for 0.63. The minor decisions are in `planning/decisions/starters-core.md`.

## What changed

**Campus** (`content/story/hub/chapter0.ts`, `content/hub/world/scripts.ts`, `src/game/slice/story.ts`)

- Chapter 0 plays its three scenes back to back, in 14 boxes (down from about 27). The professor introduces Kindrels (with Pip on screen), the halls, the crests and the goal, and says the first partner waits in the region the player picks. Then come the five classmates, and the plan ends at the travel desk.
- There is no starter pick and no practice catch on campus. `src/game/slice/tutorial.ts` is removed.
- The professor, the rivals, Theo (now one tip), the store, the news board and the travel desk all stay. Ashdown's and Ines's lines now say the partner waits in the region. The goal line no longer has a "practice with Theo" step.
- A player with an empty party can book a trip. Every battle path still refuses an empty party (`battleBlocked`, the trainers' "No partner yet" branch). There is no grass on the walk to the desk.
- Old saves are handled. A campus partner that an old save settled into its first region (`settleFirstRegion`, kept) skips that region's welcome. Completed regions skip it too.

**Regional welcome** (`src/game/slice/welcome.ts`, with the words in `content/story/welcome.ts`)

The welcome runs on the first arrival in the region's first town (`RegionDef.hubArea`), queued after the region's own intro, so the same greeter goes on talking. The eight guides are Wren Alder, Gatewarden Pell, the Starwell gate warden, Gatekeeper Brenna, Ranger Oriel Fenn, Warden Bryn, Greeter Wren and Gate warden Odile.

1. **The offer.** The three cards come from the region pack (`regionStarters`), with the "Bring … along?" confirm. FIX3b's burst guard holds a burst of Enter at both the cards and the confirm. The partner is recorded as caught in that region (`capture.regionId`, GDD §3), so it may battle in that region's halls. A seasoned player hears that the halls take only local Kindrels. A full party sends the partner to storage, with one line saying so.
2. **The practice catch.** It is offered as a choice. Every try refills the guide's five orbs and rests the partner, and the player's own orbs are set aside and restored afterwards. A lost practice is not a whiteout. The practice Kindrel is a local stage-1 species that every starter on offer can hurt at 1× or better and that hits none of them at 2× (`fairPractice`, tested for all eight regions).
3. **Five Field Orbs**, plus one line: "The store with the blue roof sells more."
4. **The mending house** (red roof).
5. **The first goal**: the crest at the region's first hall, and its type.

The welcome is at most 10 boxes plus one per practice retry; a test caps it at 12. The game is saved at the end of chapter 0 and after each welcome step: the pick, the practice, the gift and the end. Each step sets its own flag, so a game closed part way resumes without a second partner or a second gift. Later visits skip the welcome.

The region arrivals' own old first-partner blocks are removed game-side (`withoutStarterOffer`). The arrivals' other lines still play.

**Data interface.** `src/game/campaign/regions.ts` reads `content/regions/<r>/starters.ts` (`STARTERS`, matched by shape) into `RegionPack.starters`. The temporary fallback (Brimbub, Dripseed and Puffwick) was used until `claude/starters-data` landed, and is now deleted: a region without the file is a content error. The old trio survives only as `STARTER_FORMS`, which covers old saves, the `&partner=` test start and the title art.

**Merges**

- **FIX3b** (DONE): its picker takes a list or a getter. Its burst test now reaches the cards in Cradlewater.
- **STARTERS-DATA** (DONE): the early-counter test keeps only the regional run, as their status asked.
- **FIX3a** (DONE): its campus practice and its desk orb gift give way to the welcome, which gives five orbs. Its live goal line, hall directions, map marker and desk reasons are kept.

**Smaller fixes found on the way**

- The controls panel that chapter 0 ends with covered the middle card on arrival, so it is now hidden when the cards open.
- The first practice pick (Tidewater's Boughkin, a Grass type) beat a level-5 Dripseed in the browser. This led to the `fairPractice` rule.

## Screenshots

These are in `shots/`. Desktop is 1280×720. Pixel 7 is shown at 432 px wide, downscaled from the device size.

| | Desktop | Pixel 7 |
|---|---|---|
| Before: the campus offers the old trio | ![](shots/before-campus-pick-desktop.png) | ![](shots/before-campus-pick-pixel7.png) |
| Before: the campus after the pick | ![](shots/before-campus-after-desktop.png) | ![](shots/before-campus-after-pixel7.png) |
| Before: Cradlewater arrival, no offer | ![](shots/before-region-arrival-desktop.png) | ![](shots/before-region-arrival-pixel7.png) |
| After: the campus at the end of chapter 0, empty party, goal at the gate | ![](shots/after-campus-desktop.png) | ![](shots/after-campus-pixel7.png) |
| After: Cradlewater, the guide's welcome | ![](shots/after-region-welcome-desktop.png) | ![](shots/after-region-welcome-pixel7.png) |
| After: Tidewater's own three cards | ![](shots/after-region-pick-desktop.png) | ![](shots/after-region-pick-pixel7.png) |
| After: a burst of 6 Enters on the cards | ![](shots/after-region-confirm-desktop.png) | ![](shots/after-region-confirm-pixel7.png) |

## Test results (final code, `e3e30725` plus the two spec fixes below)

- **`npm run check`: green.** Typecheck, lint, layers, purity, namescan and Vitest all pass: 252 files, 4006 tests, 1 expected fail, 14 skipped.
- **`npm run build:e2e`: builds.**
- **Playwright, full suite on all three projects (`--trace off`): 382 passed, 3 failed, 203 skipped** (skips are by project).
  - `story/region-story.spec.ts` (Terrace arrival) and `world/canopy-entry.spec.ts` (Mossgate intro) failed. Both start in a region with an empty party, so the welcome now runs there, and their dialogue helper answered the practice offer with "Let's do it!" and never fought the battle. They now answer "I know how already" (`skipWelcomePractice` in `tests/e2e/helpers.ts`). After the fix, both specs pass on all projects (6 passed).
  - `world/world.spec.ts` "runs a loop at 60 fps" failed (53.7 fps against a floor of 58). It is not a regression from this track. Re-run alone with one worker, it fails on the **base build `b4b5da7`** too (53.4 and 56.2 fps) and on this branch at about the same rate (one pass; 56.2 and 56.5 fps). The cause is this container's shared CPU. The spec itself asserts the frame rate only off CI; the main-thread budget check passes. Nothing was loosened.
- **New or changed browser checks.** All pass on desktop, phone-portrait and phone-landscape, except where a test is desktop-only.
  - `slice/play.spec.ts`:
    - chapter 0 gives no Kindrel and ends at the desk;
    - the region's three cards and a confirmed pick, recorded as caught in Tidewater;
    - the practice catch with refilled orbs (desktop) and the five-orb gift;
    - a reload right after the pick keeps the partner and resumes at the practice;
    - a real wild battle and a catch in the flats;
    - save and reload.
  - `slice/fix2.spec.ts` and `slice/fix3b.spec.ts`: the cards' keyboard, phone overflow and the Enter-burst guard now run on the regional cards.
  - `slice/fix3a.spec.ts`: the practice uses the guide's orbs and the player's own are kept; the desk gives no orbs.
- **Enter-burst check (screenshots):** six Enters on the cards stop at "Bring Boilcalf along as your partner?" with the party still empty.

## First-hall win rates (naive player, `node tools/balance/run.mjs full --only=naive`)

The run uses each region's own trio and k = 0, with 60 runs per region (20 per starter). The full table is in `naive.md`. Target (curve1): won within 2 tries in 87–100% of runs.

| Region | Level at the hall | Master ace | Won on try 1 | Within 2 tries |
|---|---:|---:|---:|---:|
| Tidewater | 7.7 | 7.7 | 45% | **83%** |
| Terrace | 9.0 | 7.0 | 100% | 100% |
| Starwell | 9.1 | 9.8 | 58% | **62%** |
| Fjord | 6.8 | 7.0 | 87% | 98% |
| Canopy | 6.7 | 5.4 | 68% | **80%** |

Per starter, within 2 tries, from a separate run of 60 runs per starter on the same seed:

| Region | Starter: within 2 tries |
|---|---|
| Tidewater | Boilcalf 98%, Elmsprig 67%, Bullfry 90% |
| Terrace | Xylonip 100%, Nookfern 100%, Dunlurk 100% |
| Starwell | Gusherpup 62%, Cogwhorl 75%, Hailcub 53% |
| Fjord | Rheokit 100%, Kelpcalf 98%, Kolskink 90% |
| Canopy | Cirrip 80%, Lunspur 97%, Tuskpup 60% |

With the old trio, the same harness gave 90 / 100 / 87 / 98 / 93% (curve1). Three regions are now below target. The causes are the new species against these halls and routes. Track STARTERS-DATA chose the species, so this track did not tune them. The harness covers only the five regions that can be a first trip; the three advanced regions are never a player's first region.

## Polish left (not done in this track)

1. **First-hall balance with the new trios**: Starwell (Hailcub, Gusherpup), Canopy (Tuskpup) and Tidewater (Elmsprig), as in the table above. This is for STARTERS-DATA or a curve pass; it is an owner call if species change.
2. **A faster opening.** Chapter 0 is down from about 27 boxes to 14 (all five rivals stay; the story bible requires them). The integrator's target is about 10 presses. Two kit changes remain: Confirm finishing a typing line at once, and holding Confirm to fast-forward. More lore could also move into optional NPCs.
3. **Weak first moves.** In the browser, a wild Lv5 Boughkin beat a Lv5 Boilcalf whose player used the first listed attack (Shoulder Bump, Normal) and threw orbs early. A first-move order that puts the starter's own type first would help naive players. The browser test player now picks its strongest move.
4. **Starter card heading.** The cards list "Strong against" for every type, while the trio's triangle (each beats the next) is not stated. A one-line hint such as "Boilcalf beats Elmsprig" could teach the triangle.
5. **Old-trio leftovers.** `HUB_REGION_INFO.suits` and the desk's "suits your partner" label still name the old campus trio. They only matter for old saves.

## Merge of `claude/integ-w28` (NEWGAME, STORY2, UX-W2, UX-W3, SWITCH-K, NPC passes)

The merge resolved 11 conflicts as the integrator asked:
- NEWGAME owns the title, new game, name and difficulty;
- the starter is still given in each region's first town (v0.63);
- STORY2's beats, its hub chapters and Pip all play;
- both GDD rows are kept, v0.63 and then v0.64.

The e2e helpers keep `dismissMoments`, `talkUntilBattle`, `fightToEnd` and `CHOICE_PAUSE_MS`. `talkUntilBattle` declines the welcome's practice, because those loops test the story.

How the two flows meet:
- **The first region's arrival comes before its welcome** in Tidewater and Canopy, where the arrival plays in the first town. There the rival beat follows STORY2's own no-partner rule: "No partner yet? Then we battle next time." With a partner (from the second region on), or where the arrival is past the first town (Terrace, Starwell and Fjord), the arrival battle plays. Both cases are tested in `tests/sim/story/story2.test.ts`.
- **Follow-up (owner's call):** a first-region arrival battle in Tidewater and Canopy would need the welcome to run before the arrival's rival slot.
- **The `&storyRegion=` test start**, when it lands past the first town, now gives that region's first starter as the welcome would have.

Results after the merge:
- `npm run check`: green, with 259 files and 4079 tests.
- `npm run build:e2e`: builds.
- Full Playwright suite (`--workers 6`): 413 passed and 8 failed. The 8 resolve as follows:
  - `story/rival-battle.spec.ts` failed because of the `storyRegion` start above. It is fixed, and the story, entry and slice specs now pass: 61 passed.
  - `world/fast-travel.spec.ts` fails on all 3 projects. It **also fails on a pure `origin/claude/integ-w28` build**, at the same assertion (`readAway`, line 92: a trainer battle starts in Cradlewater after the fast travel back). It is not caused by this merge, and it is reported to the integrator.
  - Of the frame-rate checks, `audio/perf.spec.ts` and the catalog fling on both phone projects pass when re-run with one worker. `world.spec.ts` "60 fps" still fails at 55.3 fps against a floor of 58. It failed on `main` `b4b5da7` in this container too, because the CPU is shared. Nothing was loosened.

## Verification of `claude/integ-w29` (`e90bd2ca`)

The integrator's local run reported 17 failures. Most of them were in this track's flow specs: `slice/play`, `slice/fix2` and `slice/fix3a`. None of them reproduce on a fresh build (`npm run build:e2e`) of `e90bd2ca`. **No code or test change was needed.** The likeliest cause is a stale `dist/` from before the merge, which still ran the campus starter flow.

- `npm run check`: green, with 259 files and 4089 tests.
- Slice and story specs on all three projects (`--workers 6`): **58 passed, 0 failed.**
- Full Playwright suite (`--workers 6`): **414 passed, 7 failed.**
  - Four are the frame-rate checks the integrator assigned to GAP-PERFBAL: `world.spec` 60 fps, the catalog fling on both phone projects, and audio "frame budget".
  - Three are timing checks that fail only under load: audio "scheduler", battle "motion minimal" and smoke "still screen". With one worker, those spec files pass: **18 passed**.
- `world/fast-travel.spec.ts` now passes on all three projects; the integ-w28 commit 790d4466 fixed it.

To re-run: `npm run build:e2e`, then `npx playwright test tests/e2e/slice tests/e2e/story --trace off`.
