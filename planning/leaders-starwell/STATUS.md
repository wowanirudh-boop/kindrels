# LEADERS-starwell status

Branch `claude/leaders-starwell`, with `claude/integ-w35` merged in (integrator's request, 2026-12-09). Every file outside this track's paths is exactly as on `integ-w35`, LEADERS-CORE's included. (`claude/leaders-starwell-w33` was an earlier rebuild on `integ-w33`; this branch supersedes it.)

## Done

- **Plans on every leader** (`TrainerDef.plan`, LEADERS-CORE's contract), one archetype each:

  | Leader | Archetype | Team (lead first) | Lead's held item |
  |---|---|---|---|
  | Canyonmouth (hall 1, rock) | `hazards`: shards behind healing walls | Hailcub, Fossipinch, Halnip, Lockantler | Rock Charm |
  | Grassreach (precision) | `speedControl`: paralyse, slow, outpace | Gelmoth, Ferrumble, Jetwisp, Lockantler, Gristkit | Sight Lens |
  | Nightwatch (night) | `stall`: sleep, confusion, healing | Hurlbur, Gloamray, Gravebat, Cloakit, Hopleaf | Sight Lens |
  | Fogwharf (water, doubles) | `doublesSynergy`: rain and thunder pairs | Halnip, Gelmoth, Cymbolt, Galafin, Ebbpinch, Gristkit | Water Charm |
  | Ember (fire) | `combo`: burn, venom and Brand and Lash | Charlug, Jadebud, Gnawchick, Gusherpup, Oasthatch, Lampip | Sight Lens |
  | Starwell Dome (astra) | `setupSweeper`: paralysis buys the set-up turn | Gelmoth, Galafin, Lampip, Jemscope, Jotquoll, Chasmole | Sight Lens |
  | Dez Moreno (Claim Boss) | `pivot`: claim stakes and switching | Hailcub, Gritfluff, Outcrag, Irnscute, Hearthorn | Rock Charm |
  | Soraya Vantis (champion) | `callDriven`: Calls, combos and healing | Jemscope, Rusefist, Galafin, Glimbush, Heedkit, Lampip | six, as before |

  Team sizes, levels, band positions and the number of held items are as authored on `main` (integrator ruling: no number levers). Elemental halls keep at least half their element (the halls validator).
- **Moves:** no team pins `moves`. Key moves reach the kit through LEADERS-CORE's plan kit once the member has learned them, so each plan works from k = 0 (levels 5–20) to k = 4 (about 200).
- **Juniors:** all 18 carry a light plan tag (LEADERS-CORE milestone 5: archetype, lead, key moves only) that shares their master's archetype or key moves, and their "after" lines teach the counter.
- **Every starter can win the first hall** (integrator, after the blind speedrun). Naive first-time player at k = 0, Normal, 40 runs per starter, within two tries (target at least 87%): Gusherpup 85% before → **100%**; Cogwhorl 100% → **100%**; Hailcub 92.5% → **100%**. Before, Outcrag (Fighting/Rock, master and Wall Guard) resisted every move Gusherpup knows at levels 5–9, and Jagscale (Metal/Rock, Climber) every move Hailcub knows. Now no first-hall Kindrel resists all of a starter's moves at levels 5–9 (master trio Hailcub, Fossipinch, Halnip; Wall Guard Halnip and Hailcub; Climber Gritfluff and Nacrab).
- **Repetition:** the five families this track had pushed over LEADERS-CORE's repetition ceilings (Jetwisp, Lampip, Nettlepuff, Oasthatch, Twillow; then Crysflit and Zincoil) are back within them. Starwell's near-identical-team count is 72 against the baseline of 74; the baseline is lowered to 72.
- **Hall trials** (`content/regions/starwell/world/hall-trials.ts`; one re-export line in `world/scripts.ts`; a trial keeper NPC and a rule sign in each hall): a lesson, a three-answer question about the counter, and a counter item given once (Focus Prism, 2 Clearwater Drops, Bell Earring, Grass Charm, Damp Moss, Weighted Band). Optional; they never gate the master.
- **Tests:**
  - `tests/sim/regions/starwell/plans.test.ts`: plans, distinct archetypes, learnable key moves, juniors build up, trials.
  - `tests/sim/regions/starwell/trials.test.ts`: keepers placed, one right answer, a real item, box sizes, tone lint, and a play-through on the script engine (a wrong answer explains, the right one rewards once, a repeat visit only advises).
  - `tests/sim/regions/starwell/skillGap.test.ts`: a CI sample on the shared harness.

## Measured

LEADERS-CORE's harness and convention (`tests/sim/balance/skillGap.ts`, milestone 5 merged: party of 8, hall teams from the region only, the masher on a random team, tier 4 on a counter-picked team, hall 1's own targets). k = 2, the band the balance harness plays Starwell at. 24 paired battles per row, seed 20261209, so about ±10 points.

| Leader | Masher | Masher +5 | Tier 4 (random) | Masher (counter) | **Tier 4 (counter)** | Masher, no plan | Masher +5, no plan | Tier 4 counter, no plan | Targets |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Canyonmouth (hall 1) | **58** | 88 | 79 | 83 | **96** | 46 | 75 | 96 | tier 4 met; masher open (hall 1: ≤ 50) |
| Grassreach | **0** | 17 | 13 | 0 | **88** | 4 | 4 | 88 | met |
| Nightwatch | **0** | 4 | 54 | 0 | **96** | 8 | 38 | 100 | met |
| Fogwharf | **50** | 67 | 92 | 21 | **79** | 46 | 67 | 46 | tier 4 met; masher open |
| Ember | **38** | 71 | 100 | 71 | **100** | 58 | 75 | 100 | tier 4 met; masher open |
| Starwell Dome | **29** | 50 | 79 | 0 | **79** | 17 | 50 | 63 | tier 4 met; masher open (25 or less in the CI sample) |
| Moreno | **17** | 33 | 71 | 54 | **100** | 17 | 46 | 100 | met |
| Champion | **46** | 71 | 63 | 29 | **100** | 38 | 54 | 100 | tier 4 met; masher open |

Targets: masher ≤ 25%, tier 4 on a counter team ≥ 70% (hall 1: ≤ 50% and ≥ 80%).

**Tier 4 on a counter team meets its target against all eight leaders. The masher target is open for five: Canyonmouth, Fogwharf, Ember, the Dome and the champion.** Per the integrator's ruling this is structural (a random party of 8 against a team of 4–6 at the same level) and is reported, not chased with levels, items or members. Specifics:

- **Canyonmouth:** 46% with Outcrag in the first-leg trio, 58% without. The starter fix above was worth more than this masher figure.
- **Ember:** every team found that keeps Fire at half the team (the approved identity, M4a, and the halls validator) leaves the masher above 25%. The best team found with only two Fire members was 42% on my stand-in probe. Dropping the identity is the owner's call.
- **Fogwharf:** its rain caller leads. The genre research (`planning/research/leader-archetypes.md`, A1) names this as the weather plan's known weakness: knocking the setter out first undoes it. That is also what its trial teaches, so a masher who happens to hit the lead first wins.
- **Champion:** measured as the harness builds it. champion8 (tier 3 at the band top, mean 0.70–0.80) passes.

**Over-levelling** (masher +5 minus masher; with plan, without): Canyonmouth 30, 29; Grassreach 17, 0; Nightwatch 4, 30; Fogwharf 17, 21; Ember 33, 17; Dome 21, 33; Moreno 16, 29; champion 25, 16. The plan makes levels matter less for Nightwatch, Fogwharf, the Dome and Moreno, and more for Grassreach, Ember and the champion.

**What the plans change** (masher with plan against masher without): lower for Ember (58 → 38), Grassreach and Nightwatch; within the noise or higher for the rest. A key move can also backfire: Plate Up on Canyonmouth's Lockantler dropped tier 4's counter rate from 96% to 33%, so it is not a key move. The plan AI's tuning (`PLAN_VALUE`) is LEADERS-CORE's.

**Other k.** Only k = 2 (and the k = 0 first leg) was measured on the shared harness. On my stand-in probe at k = 4, before the plan contract, the k = 2 teams lost much of their edge.

**Before this track** (stand-in probe with stage parity, k = 2, 120 battles per tier, masher then smart): Canyonmouth 100/100, Grassreach 48/81, Nightwatch 40/83, Fogwharf 60/94, Ember 98/100, Dome 33/83, Moreno 65/95, champion 36/78. `main`'s teams were stat checks: Canyonmouth and Ember were won by any player, masher or not.

## Not done (scope additions from the integrator)

- **Near-identical teams:** only the families this track touched were fixed (72 against 74). Most of Starwell's 70-odd route and faction teams still share a family with another team; a real pass is a content job of its own.
- **Light plan tags for route trainers:** the hall juniors have them; the route trainers in `field.ts` do not yet.
- **Starter-scrub wild levels** (speedrun: level-6 wilds against a level-4 party): world files, not this track's; not checked or changed.

## Hall master sizes 3, 3, 6, 6, 8, 8 (GDD v0.72, 2026-12-09)

v0.72 replaces v0.71's "every master fields eight": in hall order the masters field three, three, six, six, eight, eight. Base: `claude/integ-w37` (00d327fb). Plans keep their lead, win condition and key pieces; levels, held items and the k = 0 first leg are unchanged.

| Hall | Size | Team (lead first) | Element |
|---|---:|---|---|
| Canyonmouth | 3 | Hailcub, Fossipinch, Halnip (the first-leg trio) | Rock 3 of 3 |
| Grassreach | 3 | Gelmoth (paralysis), Jetwisp (finisher), Gristkit (Gravity Tug) | — |
| Nightwatch | 6 | Hurlbur, Gloamray, Gravebat, Cloakit, Hopleaf, + Leerpine (Goad, Drowsy Pollen) | — |
| Fogwharf | 6 | unchanged (Halnip, Gelmoth, Cymbolt, Galafin, Ebbpinch, Gristkit) | Water 3 of 6 |
| Ember | 8 | + Gulpuff (Venom Dose), Hearthorn (Searing Brand) | Fire 5 of 8 |
| Starwell Dome | 8 | + Heedkit, Glimbush (Star Alignment) | Astra 5 of 8 |

All three plans at three-member halls still work in three: Canyonmouth keeps its guard, heal and shard pieces; Grassreach keeps paralysis, a Speed drop and the finisher (its Metal anchors are gone). Every starter still wins the first hall (its team is the first-leg trio; both first-hall tests pass). Repetition: no Starwell family over its ceiling, overlap within baseline.

**Measured** (party-8 harness, k = 2, 24 paired battles per row, seed 20261209; curve expert = `difficultyCurve` expert persona, 24 runs):

| Hall | Size | Masher | Masher +5 | Tier 4 (random) | Masher (counter) | **Tier 4 (counter)** | Masher, no plan | Tier 4 counter, no plan | Curve expert | Targets |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|
| Canyonmouth (hall 1) | 3 | **100** | 100 | 100 | 100 | **100** | 100 | 100 | 100 | tier 4 met; masher open (≤ 50) |
| Grassreach | 3 | **100** | 100 | 100 | 100 | **100** | 100 | 100 | 100 | tier 4 met; masher open |
| Nightwatch | 6 | **0** | 0 | 17 | 0 | **58** | 4 | 88 | 13 | masher met; **tier 4 open** |
| Fogwharf | 6 | **50** | 67 | 92 | 21 | **79** | 46 | 46 | 92 | tier 4 met; masher open |
| Ember | 8 | **13** | 38 | 88 | 38 | **100** | 38 | 100 | 92 | met |
| Starwell Dome | 8 | **8** | 13 | 50 | 13 | **75** | 0 | 67 | 67 | met |

Moreno (17 / 100) and the champion (46 / 100) are unchanged (not hall masters).

- Three-member halls at the band's level are won by anyone: the masher wins 100% at Canyonmouth and Grassreach. A plan cannot stop a party of eight with three Kindrels; that is the size rule, reported, not chased.
- Nightwatch with six is the opposite: the sleep plan wins against tier 4 too (58% counter; 88% without the plan), and the curve's expert wins 13%. Pinned, not tuned (v0.72: tune nothing).
- Pins in `tests/sim/regions/starwell/skillGap.test.ts` follow this table.

**Open, outside this track's files:**

- **Hall engine validator** (`src/engine/halls/halls.ts`, LEADERS-CORE): `HALL_LEADER_TEAM_MIN` is still 4, so `tests/sim/regions/starwell/trainers.test.ts` ("passes the hall engine's checks") fails for the two three-member halls until it allows 3.
- **Shared size check** (`tests/sim/trainers/hall-masters-eight.test.ts`): still checks eight for every master on `integ-w37`; the v0.72 version is not there yet. Starwell stays in its `PINNED` (its `it.fails` holds); unpin it when the check uses v0.72's sizes.
- **NO-GRIND fails, Masterful 41 of 47 (needs 42).** The Starwell Dome at k = 2 is reached at 111 against its ace of 100 (Masterful limit ace + 10). Ember's two added members pay more XP just before it. Lower-yield options were tried: Hexember for Hearthorn still leaves the arrival about 120 XP into 111; every other fitting family's form at that story position yields 1.25, and pinning an earlier, weaker stage would be the kind of compensating change v0.72 rules out. Needs a ruling (NO-GRIND's limits with the v0.72 sizes, or the ladder).

## Hard and Master (GDD v0.76): live

Base: `claude/integ-w38` c072c45e (DIFFICULTY's milestone 1 merged: the engine filters by `difficulties`). The content is in `content/regions/starwell/trainers/difficulty.ts`, with `STARWELL_DIFFICULTY_CONTENT_LIVE` true:
- The hall masters, the Claim Boss and the champion are built through `applyDifficultyContent` where they are defined.
- The Master-only trainers and placements are part of `STARWELL_TRAINERS` and `STARWELL_PLACEMENTS`.
- Casual and Normal are unchanged: Hard- and Master-only members come after the Normal team, and alternates sit next to the slot they replace, never on a plan member. DIFFICULTY's digest and plan-member checks hold for Starwell.

**Stronger alternates** (`['casual','normal']` member, then its `['hard','master']` alternate; same type, higher base stat total at that story position):

| Leader | Alternates |
|---|---|
| Canyonmouth, Grassreach | none: all three members are plan core |
| Nightwatch | Gravebat → Jinxnip (Ghost); Leerpine → Gnawchick@gnawcondor (Normal/Poison, 532 over Leersable's 528 after v0.77) |
| Fogwharf | none: no stronger Water or Electric form at this story position fits under the family caps |
| Ember | none: Fire must stay half, and its Fire members are already the strongest non-legendary Fire forms |
| Starwell Dome | Glimbush → Heedkit@heedwatch (Normal/Astra); Clackpip@clacknova took Heedkit's Normal slot (v0.77) |
| Moreno | Irnscute → Zincoil (Bug/Metal) |
| Champion | none: the champion's expansion to eight (`championTeam`) counts the authored six, so a seventh authored member left it fielding seven and was read as an added member (`tests/sim/competition/championTeam.test.ts`). The engine's Hard and Master changes (levels, stages, moves) still apply. |

Changed by the merged repetition counts: Jaspling (Nightwatch) would have been fielded by 15 trainers against 14 on Hard and Master, so it became Twillow. Lockantler (two extras) would have been 14 against 12, so it was replaced. After the integrator merged more regions, Outcrag (a Canyonmouth extra) would have been 15 against 14 on Master, so it was replaced too.

**Extra members** (Hard 6, 6, 6, 6, 8, 8; Master 8; DIFFICULTY's per-difficulty ladder check passes, and Starwell is removed from `PINNED_BY_DIFFICULTY`):

| Hall | `['hard','master']` | `['master']` |
|---|---|---|
| Canyonmouth | Nacrab, Gritfluff, Glintnip | Jagscale, Irnscute |
| Grassreach | Glintnip, Twillow, Cogwhorl | Clackpip, Gnashnip |
| Nightwatch | — | Usnipede, Hauntmite |
| Fogwharf | — | Gourdsprout, Gillsprig |

**Difficulty-only trainers**, per DIFFICULTY's content-only table: Starwell is short only on Master, at Canyonmouth (one level, two trainer battles at about level 79). The two trainers are Master-only (`['master']`), stand in Canyonmouth town, and field three Kindrels each; their families are in no other small Starwell team:

| Trainer | Tile | Team |
|---|---|---|
| Hadley, Scree Scout | Canyonmouth (36, 25) | Tizzfly, Lurewisp, Hoarsprig |
| Ondrej, Wall Runner | Canyonmouth (32, 4) | Jawdash, Hazepod, Zirbud |

NO-GRIND's "master content starwell" passes and is removed from `MISSES`. The five Hard trainers of the earlier draft (before halls 3–6) are dropped: the table shows Hard is not short anywhere in Starwell, and extra XP there could push a later hall over its limit.

**Shared tests touched:**
- `tests/sim/trainers/hall-master-ladder.test.ts`: Starwell removed from `PINNED_BY_DIFFICULTY`.
- The same file's v0.72 case counts the authored list, so Starwell is pinned there with the same note as Iron Capital.
- Its level-spread case now counts the Normal team (`teamOnDifficulty`), as DIFFICULTY's notes say region tests must.
- `tests/sim/no-grind/no-grind.test.ts`: "master content starwell" unpinned.

## GDD v0.77: final forms 500–549 and the "Early" rule

Base: `claude/integ-w39` f6bdb6f3, merged. Stats are the integrator's; no stat, target, cap or baseline is changed here.

**No never-evolving final before hall 3** (Canyonmouth and Grassreach legs, every difficulty). Each listed form is replaced by a form of the same type that is not final:

| Where (story) | Was | Now |
|---|---|---|
| Grassreach Timekeeper (hall 2 junior) | Ferrumble (Metal) | Glintnip (Water/Metal) |
| Canyonmouth master, Hard/Master extra | Ferrumble | Glintnip |
| Grassreach master, Hard/Master extra | Ferrumble | Glintnip |
| Grassreach master, Master extra | Hopleaf (Grass/Bug) | Gnashnip (Bug) |
| Scree Scout, Master only (140) | Fifecada (Bug), Cuspecter (Metal/Ghost) | Tizzfly (Air/Bug), Lurewisp (Grass/Ghost) |
| Lamp Apprentice (200) | Aurapuff (Light) | Jadebud (Light/Grass) |
| Canyon Hermit (300) | Hearthorn (Fire) | Hexember (Fire) |
| Claim Surveyor Brin (370) | Cuspecter (Metal/Ghost) | Hazepod (Ghost) |

The first picks (Rivglim, Threnwhelp, Jagscale, Usnipede) would have taken those families over their repetition ceilings on some difficulty, so they were swapped as above.

**Wild** (`habitats/wild.ts`): Hearthorn's Slot Canyon rim slot is removed (it stays in the Ember Fields). Lockantler (from the west Gallery Forest) and Fifecada (from the Steppe Road) move to the Observatory Range drifts, a Cold habitat after hall 4 that both briefs allow. Aurapuff (Fog Coast) and Lodestride (Ember Fields, Observatory Range) were already later. **Still early, blocked:** Ferrumble (Salt Lake crust; briefs Arid and Plains), and Hopleaf, Tombcarp, Hourshell and Cuspecter (Steppe Road; briefs Plains only). Starwell has no Arid or Plains habitat after hall 2, and `wild.test.ts` requires every one of the 82 wild catalog forms to be placed in a climate its brief lists. Moving them needs one of two integrator or owner changes: drop them from Starwell's catalog plan (`content/catalog/plan.json`), or widen their family briefs' climates.

**Failing tests fixed with content:**
- Nightwatch alternate: see the alternates table.
- The Dome's tier-4 counter row (0.625 on the CI sample after v0.77) is fixed by Clackpip@clacknova (Metal/Astra, pinned to the catalog branch) replacing Heedkit in the Normal team, which changes the counter team the harness picks. The CI sample now reads 0.75 (masher 0); a 32-run check on another seed reads 0.94 (masher 0.125). Astra stays five of eight.
- The champion's masher now loses in the CI sample (v0.77 raised its finals). Its case moves from an expected failure to `MASHER_MEETS`.

## Checks

- `tests/sim/balance/starwell-first-hall.test.ts` (curve1, naive first hall ≥ 87%) and `tests/sim/balance/first-halls.test.ts`: pass.
- `tests/sim/balance/champion8.test.ts`: pass.
- `tests/sim/ai/plan-content.test.ts` (LEADERS-CORE's plan validator): pass for every Starwell plan.
- Starwell region and world tests: pass.
- Browser checks (`tests/e2e/world/starwell.spec.ts`, `starwell-entry.spec.ts`, `campaign/regions.spec.ts`) on desktop, phone-portrait and phone-landscape: see the last line of this file.
- `npm run check`: see the last line of this file.

## Notes for the integrator

- This branch contains `claude/leaders-core`; merge that first.
- `world/scripts.ts` (TOWNLIFE-starwell's) gains only one re-export line at its end.
- `planning/DECISIONS.md` gains four LEADERS-starwell rows.




Last run (2026-12-09, on `integ-w38` 6038c562, head before this commit): `npm run check` exit 1. 364 test files: 5,940 passed, 55 expected failures, 14 skipped, 3 failed. The three are Fjord's, Sky Shelf's and Tidewater's repetition checks, on Nettlepuff (18 > 17) and Fifecada (13 > 12), which First Wilds is fixing (integrator). Starwell fields one of each: Fifecada in the Master-only Scree Scout, and Nettlepuff in a route trainer from T23b, left as they are per the integrator. Starwell's own tests, the ladder and NO-GRIND pass. Browser checks: the "placed trainer" case fails for Starwell and Fjord from `trainerSpot` picking difficulty-only trainers on Normal (shared game code).

Last run (2026-12-09, on `integ-w39` f6bdb6f3 merged): `npm run check` exit 1. 364 test files: 5,949 passed, 43 expected failures, 14 skipped, 5 failed, all outside Starwell and all failing on `integ-w39` itself: Terrace (cinder master skill gap; difficulty alternates), Canopy (Sinkward tier 4), Iron Capital (Fire Brand tier 4), Sky Shelf (champion masher). `npx vitest run tests/sim/regions/starwell`: 87 passed, 4 expected failures. Repetition, the hall ladder, NO-GRIND and balance: pass.
