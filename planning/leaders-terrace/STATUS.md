# LEADERS-terrace status

Branch `claude/leaders-terrace`, on main 9e8795e with `claude/leaders-core` (565ecd78) merged in (it carries the `TrainerPlan` contract this track needs). The plan per leader is in [`PLAN.md`](PLAN.md).

## Done

- **Plans on every leader** (`content/regions/terrace/trainers/`): six hall masters, Halvard Ness and Tomas Hallin each carry a `TrainerPlan` with a distinct archetype: stall, set-up sweeper, hazards, speed control (doubles), weather, pivot, Call-driven, combo. Teams use only catalog species; no stats or learnsets changed. Key moves reach the kits through LEADERS-CORE's plan kits, so they arrive as the level allows at every k (tested at k 0 to 4: no move above a Kindrel's level).
- **Juniors build up to the plan:** all 18 hall juniors carry small plans of their master's archetype or key moves, one piece each (PLAN.md).
- **Held items** on leaders. Levels as authored before this track.
- **Standing hall weather** (environmental rule): Icefall snow, Ropehang wind, Cinder heat, each a climate zone over the hall's whole floor; the game's trainer battles read it.
- **Trials** (`content/regions/terrace/world/hall-trials.ts`): a trial keeper by each hall's door explains the plan and asks what to do; the right answer gives a held item that supports the counter and sets `terrace-trial-<hall>-passed`. Registered with one re-export line in `world/scripts.ts`. Hall signs name each hall's rule.
- **Harness** (`tests/sim/regions/terrace/skillGapTerrace.ts`, run with `node tools/leaders-terrace/ssr.mjs /tests/sim/regions/terrace/skillGapTerrace.ts 24 1`): LEADERS-CORE's skill-gap harness (same personas, teams, seeds), plus the hall's standing weather.
- **Tests**:
  - `tests/sim/regions/terrace/leaders.test.ts`: kits, plans, weather zones, trials (lint, box sizes, rewards, flag), and a CI skill-gap sample.
  - `tests/e2e/world/terrace-halls.spec.ts`: each hall's trial in the browser, on all three projects.

## Masters 3, 3, 6, 6, 8, 8 (GDD v0.72, owner decision; replaces v0.71's eight)

Sizes in hall order: Stepvale 3, Mistcloister 3, Icefall 6, Ropehang 6, Cinder 8, Saltstair 8. Faction boss and champion unchanged. Levels are on the approved ladder: no offsets added or removed; Saltstair keeps the ones it had on main.

| Hall | Team | Notes |
|---|---|---|
| Stepvale (3) | furlcoil, fodderpip, dawnsprig | The plan's core: the lead and win condition, the Attack-lowerer, the healer. The same three the eased first leg already kept at k = 0. |
| Mistcloister (3) | dukehop, axomere, ignitad | The win condition (dukehop) and the two Calm Focus users. Stare Down added as a key move: at k = 0 none of the three knows a set-up move yet. |
| Icefall (6) | tuskpup, denrime, hoarsprig, loamsnout, chillcurl, delfkid | delfkid added: a second Shard Scatter setter. |
| Ropehang (6) | dreylift, firnfinch, flitglow, folihop, nettlepuff, draftkite | The six it had before v0.71. |
| Cinder (8) | torchkin, dazfume, charlug, roastork, fumarax, ignitad, dashember, aurapuff | dashember: fire, Searing Brand. aurapuff: a light special attacker the heat does not halve. |
| Saltstair (8) | its seven, plus ferrumble | Metal, Quick Step. |

- **Repetition:** every added family is under the 12-trainer cap, and Terrace's overlap count stays at 67, the baseline. Two picks were swapped while filling to eight: fanemoth for dimnook, and fifecada for ferrumble. Both had made route trainer Anouk overlap.
- **Shared size check:** `tests/sim/trainers/hall-masters-eight.test.ts` on integ-w37 (690699d0) still checks v0.71's eight per master, so Terrace stays in its `PINNED` list.
  - **Not on integ-w37 yet:** the v0.72 version of that check, and a lower hall-leader minimum. `src/engine/halls/halls.ts` still has `HALL_LEADER_TEAM_MIN = 4`, so `validateRegionHalls` rejects the two 3-member masters.
  - The Terrace validators case "pass the engine's hall rules" fails for that reason. Both pieces belong to LEADERS-CORE, and I asked them for the change.

### Measured (k = 1, 24 paired runs, party of 8, hall weather; curve expert from the difficulty curve, k = 1, 24 runs, no hall weather)

| Leader | Masher (random) | Tier 4 (counter) | Curve expert | Masher, no plan | Tier 4 counter, no plan |
|---|---:|---:|---:|---:|---:|
| Marta Selkirk (hall 1: ≤50% / ≥80%) | 100% ✗ | 100% | 100% | 100% | 100% |
| Sorrel Vane | 71% ✗ | 100% | 96% | 88% | 100% |
| Ruta Kell | 4% | 100% | 46% | 4% | 100% |
| Wil Harrow | 13% | 100% | 67% | 0% | 100% |
| Hesper Coale | 0% | 75% | 42% | 0% | 63% |
| Corin Vasque | 58% ✗ | 100% | 75% | 54% | 100% |
| Halvard Ness | 21% | 100% | — | 13% | 96% |
| Tomas Hallin (champion) | 79% ✗ | 100% | — | 88% | 96% |

- **Tier 4 with a counter team:** meets its target against all eight.
- **Masher, met:** Ruta, Wil, Hesper and Ness.
- **Masher, open:**
  - **Marta and Sorrel:** three Kindrels each, and a random party of eight beats three by numbers. Both plans still cut the masher's wins against no plan (Sorrel 88% to 71%).
  - **Corin:** unchanged.
  - **The champion:** the spread floor.
- **CI rows:** Stepvale and Mistcloister are pinned again with `it.fails`; Icefall, Ropehang, Cinder and Ness are plain tests. Nothing was tuned.
- **The 3-member plans still work:** Stepvale keeps its lead, its Attack-lowerer and its healer; Mistcloister keeps its sweeper and two Calm Focus users. They are thinner, not broken.

### no-grind (`tests/sim/no-grind/no-grind.test.ts`)

It still fails, by one level. The player reaches Saltstair at 73 against an ace of 60, one over the Solid limit (12 over). The causes are Cinder's two added members (6 to 8) and Saltstair's eighth. On main the arrival is 72, exactly at the limit.

Cinder is back to Masterful (61), so the Masterful count is back to 42 of 47. The test was not touched. Fixing it needs fewer levels or less XP from the halls, which v0.72 rules out for this track. This is the owner's v0.72 sizes against v0.70's arrival band, for NO-GRIND or the integrator.

## Measured before v0.71 and v0.72 (masters of 5–7)

LEADERS-CORE's harness convention (integrator ruling, 2026-12-09), with each hall's standing weather (`tests/sim/regions/terrace/skillGapTerrace.ts`):
- the player fields a party of 8;
- the masher plays a random team; tier 4 plays a counter-picked team;
- for hall 1 the targets are masher ≤ 50% and tier 4 ≥ 80%.

Run at k = 1 (the band the balance harness plays the Terrace at), 24 paired battles per row, seed 20261209, about ±10 points. Levels are those authored before this track: the offsets of the first pass were removed, as the integrator asked for plans, not levels.

| Leader | Plan | Masher (random) | Masher +5 | Tier 4 (random) | Masher (counter) | Tier 4 (counter) | Masher, no plan | Tier 4 counter, no plan |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| Marta Selkirk (hall 1) | stall | 67% | 100% | 88% | 100% | **100%** | 67% | 100% |
| Sorrel Vane | set-up sweeper | 33% | 88% | 75% | 75% | **100%** | 42% | 100% |
| Ruta Kell | hazards | **4%** | 83% | 71% | 100% | **100%** | 13% | 100% |
| Wil Harrow | speed control (doubles) | **13%** | 21% | 67% | 79% | **100%** | 0% | 100% |
| Hesper Coale | weather (sun) | **21%** | 79% | 71% | 83% | **100%** | 21% | 100% |
| Corin Vasque | pivot | 58% | 92% | 96% | 100% | **100%** | 58% | 100% |
| Halvard Ness | Call-driven | **21%** | 75% | 75% | 67% | **100%** | 13% | 96% |
| Tomas Hallin (champion) | combo | 79% | 96% | 96% | 100% | **100%** | 88% | 96% |

**Results against the targets:**
- **Tier 4 (counter team):** at least 96% against every leader, so the target is met for all eight.
- **Masher, met (5 of 8):** Ruta, Wil, Hesper and Ness. Sorrel sits at 33% in this run and at or below 25% in the CI sample, so it is borderline.
- **Masher, not met:**
  - **Marta:** 67%, against hall 1's ≤ 50%.
  - **Corin:** 58%.
  - **Tomas:** 79%.

**Plan versus no plan:** against the masher, the plans help Sorrel (−9 points) and the champion (−9), and make no difference for Marta and Corin. They hurt Ruta (+9), Wil (+13) and Ness (+8). Ropehang's wind and Icefall's hazards reach the masher with or without the AI playing them, because the hall weather is in both rows.

**Earlier passes:**
- With 6-member teams and level offsets (the previous DONE, 2b996941), tier 4 stayed below 70% for most leaders.
- The party-of-8 convention made the offsets unnecessary.

**Integrator ruling (2026-12-09): the hall masher target is structural.** A random party of 8 beats masters of 4–6 at the same level, and hall party size is now an owner question. Until it is answered:
- this track does not chase the masher target with levels, held items or extra members (the three held items a re-measure pass added to Saltstair were taken out again);
- the tier-4 target is met with the counter team;
- the masher figures above are reported as they are.

## Other checks

- `npm run check`: see the final line of this file.
- `tests/sim/balance/first-halls.test.ts` (curve1's naive first-hall check) and `tests/sim/balance/champion8.test.ts` pass.
  - At k = 0, Stepvale's first-leg cut keeps furlcoil, fodderpip and dawnsprig; the ghosts sit later in the order so the naive player is not walled.
  - The Terrace champion at the band top (expert): 0.92 → about 0.9 in this track's measurement; the eight-region mean stays inside 0.70–0.80.
- Browser: `terrace-halls`, `terrace` and `terrace-entry` specs pass on desktop, phone-portrait and phone-landscape (the last two skip on phones by design).

## Conflicts and open items (for the integrator)

1. **The masher target is open for Marta, Corin and the champion** (Sorrel is borderline). The CI sample pins the misses as expected failures (`it.fails`), not loosened. When a change meets one, its case turns red until it moves to `MEETS`.
   - **Marta and Corin:** their key status and heal moves arrive only at level 50 and up, so at k = 1 the plan has little to work with.
   - **Corin's pivot:** it cannot fool a masher that re-reads type matchups every turn.
2. **First hall vs masher.** At k = 0, curve1 requires the naive player (a masher) to win Stepvale within two tries 87–100% of the time. That rules out masher ≤ 25% for hall 1 at k = 0 by construction.
3. **Champion.** The engine's champion spread (CHAMP v4) puts seven of eight members at the spread floor, about 30 levels under a band-level party. The masher's wins there come from levels this track cannot change without moving champion8.
4. **Weather and hazard moves arrive late.** Sun Call, Thread Trap and Hollowing Gaze are not learned by k = 4. The Cinder and Icefall plans rely on the hall weather and Shard Scatter instead.
5. **Hold Fast.** Both the NPC and the tier-4 player overuse Hold Fast (hundreds of uses per few battles in traces). Plans here avoid it as a key move except for Ropehang. That is for the AI owner.
6. **The council** was left to LEADERS-CORE (its plans apply to the Terrace council unchanged).


## Resolved on integ-w37 (integrator, 2026-12-09)

The three failures reported above are resolved on `claude/integ-w37` (e47c032f), now merged here:
- **Engine minimum:** the hall-leader minimum is now 3 (LEADERS-CORE). The Terrace validators case passes.
- **Team-size check:** the shared size check is now `tests/sim/trainers/hall-master-ladder.test.ts` (3, 3, 6, 6, 8, 8), and Terrace is unpinned there. The old eight check is gone.
- **No-grind:** NO-GRIND capped hall-master XP at six members. Saltstair is back within the Solid limit, and Masterful is 42 of 47.

The art budget timeout did not recur.

`npm run check` on the final commit: 356 files, 5797 tests passed, 46 expected failures (4 of them this track's open masher cases: Stepvale, Mistcloister, Saltstair, champion), 0 failed.


## Hard and Master content (GDD v0.76, §20), live with DIFFICULTY milestone 1

Merged `claude/integ-w38` at c072c45e, which carries DIFFICULTY's engine: level factors 1050 and 1100, `difficulties` filtering, and the Hard and Master master sizes. Casual and Normal do not change.

The content is in `content/regions/terrace/trainers/difficulty.ts`. The masters, Ness and the champion are built through `withDifficultyMembers`:
- alternates sit directly after the slot they replace (that member becomes `['casual', 'normal']`);
- extras come after every member all difficulties field;
- no plan member (lead, win condition) is ever replaced.

### Stronger alternates (Casual/Normal member → Hard/Master member)

| Trainer | Alternate |
|---|---|
| Marta Selkirk | fodderpip → fellstride |
| Sorrel Vane | ignitad → oldbrowse (Battle Cry) |
| Ruta Kell | delfkid → rockpika |
| Wil Harrow | firnfinch → fenstilt as fengale (air; v0.77 raised draftwyrm past fengale) |
| Hesper Coale | **none**: every Terrace fire family is already on her eight, and the other fire form (impkin as impcinder) belongs to a family over the 12-trainer cap |
| Corin Vasque | tuskpup → rockpika; irnscute → oldbrowse (same offsets) |
| Halvard Ness | fellstride → oldbrowse |
| Tomas Hallin | tombcarp → oldbrowse |

Each alternate is a stronger form (higher base total) at the trainer's story stage than the member it replaces.

### Extra members (Hard 6, 6, 6, 6, 8, 8; Master 8 everywhere)

| Hall | Hard and Master | Master only |
|---|---|---|
| Stepvale | cloakit, dingwhelk, jinxnip | fossipinch, drumspade |
| Mistcloister | dashember, humdrom, dimnook | ferrumble, dartmite |
| Icefall | | frostbur, drippoda |
| Ropehang | | dunlurk, dynaflit |
| Cinder, Saltstair | already 8 | |

Terrace is unpinned from `PINNED_BY_DIFFICULTY` in `tests/sim/trainers/hall-master-ladder.test.ts`; Hard and Master pass there.

### Hard- and Master-only route trainers: none

DIFFICULTY's content-only table finds the Terrace short on neither Hard nor Master. The six I had drafted before that table landed were removed: on Hard they would only add XP before a hall that is already over the limit (below).

### Hard natural arrival at Saltstair: fixed with Hard-only content

On Hard the natural run reached Saltstair at 76 against an ace of 63 (Solid limit 75). The ×1.05 levels pay more XP across the Saltstair leg.

Two Glacier Lake route trainers, Elin and Orrin, are now absent on Hard only: `difficulties: ['casual', 'normal', 'master']`. Neither is a returning championship entrant.

| Measure | Before | After | Bound |
|---|---:|---:|---:|
| Hard natural arrival | 76 | 75 | Solid limit 75 |
| Hard content-only arrival | 69 | 68 | floor 59 |
| Master natural arrival | 78 | 78 (unchanged) | limit 78 |
| Master content-only arrival | 72 | 72 (unchanged) | floor 62 |

One trainer alone (Orrin) was not enough. `hard natural terrace` is removed from `MISSES` in `tests/sim/no-grind/no-grind.test.ts`. No XP or limit change.

### Shared tests adjusted for tagged members

- `tests/sim/trainers/hall-master-ladder.test.ts` (v0.72 ladder) counted authored members. It now counts `teamOnDifficulty(master, 'normal')`, as DIFFICULTY's authoring notes prescribe.
  - That also made Iron Capital's v0.72 case pass. Its `PINNED` entry there failed only because of its tagged members, so it was removed (an `it.fails` that passes would turn red).
- `tests/sim/regions/terrace/sim.test.ts` and `validators.test.ts` compare sizes with `teamOnDifficulty(t, 'normal')`.

- `tests/sim/competition/championTeam.test.ts` ("eight members") counts `teamOnDifficulty(champion, 'normal')`: the Terrace champion's Hard alternate is a ninth authored member.

### Repetition

The integrator's note put the asterfist cap failure (13) on Iron Capital, but on this base asterfist sat at 12. It was this track's Mistcloister alternate that made 13. Fixed here:
- the Mistcloister alternate is now oldbrowse (ridgetusk also reached 13 on Hard, and dauntfang is unevolved at that story position);
- the Master-only extra is ferrumble;
- the champion's alternate is oldbrowse.

Tuffcub and lockantler, tried first, reach 13 once other regions' staged Hard content counts.

The repetition check passes on all four difficulties.

`tests/sim/difficulty/v076.test.ts` (plan members on every difficulty) and the Iron Capital and Tidewater difficulty cases fail on the integ-w38 base without this track's changes: not Terrace's.

`npm run check` on this head: lint, layers, purity and name scan pass. Tests: 5923 passed, 76 expected failures, 5 failed. All five also fail on the integ-w38 base (c072c45e) without this track's changes, and none involves a Terrace trainer:
- `tests/sim/difficulty/v076.test.ts`: plan members, Iron Capital trainers only;
- three Iron Capital cases;
- Tidewater's difficulty repetition case.

Terrace's own and the shared ladder, repetition and champion tests pass on all four difficulties.

`npm run check` after the Hard Saltstair fix: lint, layers, purity and name scan pass. Tests: 5940 passed, 54 expected failures, 4 failed. All four fail the same way on the integ-w38 base without this change, so none is Terrace's:
- repetition on Master: outcrag at 15;
- Fjord, Sky Shelf and Tidewater difficulty repetition: nettlepuff at 18 with their staged content, against its baseline of 17.

## GDD v0.77 (final forms 500–549; no never-evolving final before the third hall)

Merged `claude/integ-w39` (f6bdb6f3).

### Never-evolving finals before hall 3 (Stepvale and Mistcloister legs)

**Trainers, on every difficulty** (same type, not final):
- Wen: aurapuff → illumite.
- Kasha: fellstride → fodderpip.
- Oden: tombcarp → inkwisp.
- Anouk: fanemoth and fifecada → leamling and lycespin.
- Gert: ridgetusk → drumspade.
- Teodor: lockantler → dingwhelk.
- Dena (Continuum): aurapuff → hauntmite.
- Junior Ama: asterfist → dimnook, which also becomes her plan's win condition.
- Stepvale's Hard alternate: now ryefawn, not fellstride (it must stay unevolved at hall 1).
- Mistcloister's Master extra: now dynaflit, not ferrumble.

**Wild:**
- fifecada, lockantler and ridgetusk moved from the cloudwood ferns to the monastery cellar galleries (forest, after hall 2).
- fellstride left the prayer-flag ridge; it stays at the glacier lake shore.

**Not moved (blocked; needs a ruling or area work):** fanemoth (barley grass), aurapuff (aqueduct shingle), tombcarp and cuspecter (prayer-flag ridge).
- **Why:** their briefs allow only plains (fanemoth, tombcarp, cuspecter) or coast (aurapuff), and the Terrace has no plains or coast habitat after hall 2. Ropehang is a plains town with no walking habitat.
- **Why not replace them:** each is caught wild (`obtain: wild`) and has no other slot, so removing it would fail the catalog's obtainability check.
- **Options:**
  - add a plains habitat zone to a later area (an area-file change, TOWNLIFE-terrace's files);
  - or change those forms' climates or obtain in the catalog (integrator).

### Alternates after v0.77's raises

| Trainer | New alternate | Why |
|---|---|---|
| Wil (Ropehang) | firnfinch → fengale | draftwyrm rose to 532, past fengale's 512 |
| Corin (Saltstair) | tuskpup → rockpika | tuskboulder rose to 528, past fissurefang |

Every alternate is still stronger than the member it replaces, at the same story stage.

### Cinder's skill gap after v0.77: open (pinned)

| Measure (k = 1, 24 runs) | Masher (random) | Tier 4 (counter) |
|---|---:|---:|
| In the hall's standing sun | 0% | 38% |
| Clear weather (LEADERS-CORE's harness as it is) | 0% | 88% |

- **Why:** v0.77 raised roastork, fumarax and aurapuff into 513–533, so all eight of Cinder's members are now 513–538. Under a permanent sun that wins against the harness's counter team. That team is picked by the type chart alone, so it brings water, which the sun halves; the hall's trial teaches the opposite (lead with rock and terra).
- **Tried, no fix:**
  - dropping Kindle from the plan: 38%;
  - the adaptive, defensive or opportunist profile instead of aggressor: 31–50%;
  - leaving weather-weakened families out of the counter pick: 63%, and it would change the measurement, so it was reverted.
- **Not used:** levels, held items or members, which are all off-limits.
- **CI:** Cinder's case is now an expected failure.
- **Levers outside this track:**
  - a weather-aware counter pick in LEADERS-CORE's harness;
  - a softer hall weather (sun on most days rather than every day), which is an owner question since it changes the hall's rule.

`npx vitest run tests/sim` on this head: every Terrace test passes, with Cinder's case pinned as above. The six failures are other regions' leader and difficulty cases: Canopy, Sky Shelf, Starwell ×3, Iron Capital.
