# LEADERS-iron-capital: status

Branch `claude/leaders-iron-capital`, from `main` at 9e8795e, with `claude/integ-w35` merged (8062b1c5; core files taken from integ-w35, LEADERS-CORE's afcb5c35 Iron Capital edits kept). Plan: [PLAN.md](PLAN.md).

## Done

- **Nine distinct plans** with LEADERS-CORE's `TrainerPlan` on every leader (`trainers/plans.ts`): entry hazards (Kessel), speed control (Voss), stall and status (Fenk), set-up sweeper (Pflug), pivoting (Graue), doubles synergy (the Marrows), sun weather (Brand), Call-driven (Kael), combo-driven (Stahl). Moves, held items, order, profile and ladder are authored on the hall masters' and Kael's teams; Stahl's kit comes from her plan's key moves (below). There are no species, stat or learnset changes. Only catalog species are used, at the stage the story position gives, and only moves each form learns by its level at k = 6. Each plan's lead is already the team's first member, so the builder's `leadFirst` changes nothing.
- **Hall juniors preview the plan.** All 21 multi-Kindrel juniors carry a light plan tag; 20 were re-cast as three-Kindrel teams (Ruprecht keeps his two kilns). The tag's key move is one piece of the master's plan (for example Numbing Pulse, Quicksand Trap and Quick Step at the electric hall; Venom Dose, Hold Fast and Goad at the poison hall). Each team has at least one Kindrel of the hall's type, and the families were picked to cut repetition (below). Joska, a single Kindrel, is unchanged.
- **Route trainers** (SKILL-AUDIT problem 1): 38 route trainers carry light plan tags (`trainers/route-tags.ts`). They cover six archetypes, 6–7 trainers each, never the same one twice in a row along the walk. Each key move is one the trainer's first Kindrel knows. The rest have only one Kindrel, or a first Kindrel without any of the key moves.
- **Repetition** (SKILL-AUDIT problem 9): Iron Capital's overlapping teams went from 83 to 68, and the baseline in `tests/sim/trainers/repetitionBaseline.ts` was lowered to 68. No family goes over the 12-trainer cap.
- **Hall trials** (`world/hall-trials.ts`): a trial steward by each hall's door gives a lesson on the master's plan, asks a three-way question on the counter, and for the right answer gives a held item that is itself a counter tool. It uses no loaned teams, per the owner's decision. Registered with one `export` line in `world/scripts.ts`.
- **Tests**: `leader-plans.test.ts` (authored moves are legal at the bottom of the band window across six saves; real held items; nine different plans) and `hall-trials.test.ts`. LEADERS-CORE's `plan-content.test.ts` covers every plan and tag in the region.

## Sim results: LEADERS-CORE harness, integrator's convention

`tests/sim/balance/skillGap.ts`, k = 6, Normal, party 8, seed 20261209, 30 battles per row (one standard deviation is about 8 points). The masher is measured with a random team, tier 4 with a counter-picked team. For hall masters, the player's families come from Iron Capital.

| Leader | Plan | masher (random) | tier 4 (counter) | Target | Met |
|---|---|---|---|---|---|
| Kessel (hall 1) | entry hazards | 27% | 77% | ≤ 50 / ≥ 80 | **no**: tier 4 is 3 points short, within noise (80% with a flat ladder, reverted per the ruling below) |
| Voss | speed control | 23% | 93% | ≤ 25 / ≥ 70 | yes |
| Fenk | stall and status | 10% | 67% | ≤ 25 / ≥ 70 | **no**: tier 4 3 points short, within noise |
| Pflug | set-up sweeper | 23% | 100% | ≤ 25 / ≥ 70 | yes |
| Graue | pivoting | 23% | 100% | ≤ 25 / ≥ 70 | yes |
| Marrows | doubles synergy | 13% | 100% | ≤ 25 / ≥ 70 | yes |
| Brand | sun weather | 17% | 87% | ≤ 25 / ≥ 70 | yes |
| Kael | Call-driven | 20% | 100% | ≤ 25 / ≥ 70 | yes |
| Stahl (champion) | combo-driven | 7% | 23% | ≤ 25 / ≥ 70 | **no** (champion8 takes precedence) |

Other rows: tier 4 with a random team is 63–80% for the halls and Kael, and 37% for Stahl.

`tests/sim/balance/champion8.test.ts`: the mean is 0.667, the same as integ-w35 without this branch (see below).

### The two gaps

- **Fenk**: the stall plan's balance turns on the type counter-pick. With a grass/terra staller on the team the counter-pick drifts away from psychic and tier 4 drops to 37–47%. Without one the masher rises to 40%. The current team (a fighting-typed staller) keeps the counter on psychic. Between ladders 1 and 30, tier 4 on the counter team measured 63–73%. No further change was made.
- **Stahl**: tier 4 with a counter team stays at 10–33% whatever I tried: with or without her plan (identical rates), with her combo kits or her default moves, ladder 30 or 60, a plan core of 2 or 3. So the gap comes from the champion's band position and team, not from the plan. Under the ruling, champion8 wins this conflict. Lowering her level or team is a champion-balance decision for the integrator. SKILL-AUDIT also measured Iron Capital's champion as a wall (problem 8).

### History

- First pass, my own harness (tier 1 masher with Calls; random team for both): 2 of 9 met both targets. Notes in git history.
- The integrator's convention (tier 4 counter-picks; a masher without Calls or items) moved most leaders inside the targets once they were made stronger.

## Hard and Master content-only shortfall closed (integ-w38 @ 14715202)

planning/difficulty/STATUS.md's table put Iron Capital's whole shortfall before the first hall: on Master 28 three-Kindrel battles, on Hard 16. Nine Hard and Master trainers with six Kindrels each now stand on the four roads that lead to Foundry Hall (`trainers/hard.ts`). Bigger teams halve the count: 4 are on Hard and Master, and 5 more on Master only. They sit at band position 200–230, just under the hall-1 master; on Hard (×1.05) and Master (×1.10) that is near each hall's floor. Fewer were measured and fell short: 4 + 4 leaves Master's first hall 9 levels short, and 5 + 3 leaves it 1 level short.

| Trainer | Road (story position) | Difficulties | Team |
|---|---|---|---|
| Branka, furnace veteran | smelter-road (50) | Hard, Master | eavehang, lodestride, nivisnout, thatchgeck, thrasaur, turrivet |
| Ctibor, shift boss | harvest-lane (80) | Hard, Master | eavehang, lodestride, tombcarp, trellshade, fenstilt, fieldbore |
| Dagmar, tram inspector | depot-row (100) | Hard, Master | lodestride, nivisnout, spurbrawl, tapermoth, trellshade, eeriefoal |
| Emmerich, rail welder | slagfield (150) | Hard, Master | nivisnout, spurbrawl, thatchgeck, fenstilt, fieldbore, illumite |
| Frida, scrap dealer | smelter-road (50) | Master | spurbrawl, tapermoth, thatchgeck, thrasaur, lithgaze, lunspur |
| Gustl, ironmonger | harvest-lane (80) | Master | spurbrawl, tapermoth, zoltpillar, fenstilt, orbwade, scaldwade |
| Hanka, slag raker | depot-row (100) | Master | spurbrawl, tapermoth, fieldbore, ryefawn, slinkpaw, sunpray |
| Ignaz, bellows hand | slagfield (150) | Master | tapermoth, thatchgeck, eeriefoal, illumite, scaldwade, seedgaze |
| Jarka, rivet foreman | smelter-road (50) | Master | tapermoth, thatchgeck, fenstilt, ryefawn, silkchime, tanglewisp |

- **Arrivals** (`tools/balance/xpflow.ts`, seed 2026-12-09). Content-only, Hard: every hall from 282 against Metal's ace 284 up to 324 against Fire's 319, all at or above ace − 4. Master: 294 against 297, up to 338 against 334. The natural runs stay within the Solid limit at every hall. Casual and Normal are untouched.
- **Tiles.** Each stands beside a wall at the road's edge, reachable, blocking nothing, at least five steps from any other trainer (the region's placement test).
- **Teams.** Built from the region's least-used families, excluding any family a two-Kindrel Iron Capital team fields. No team overlaps another by half on any difficulty. Every family stays at or under 12 counted as every check counts it: all members of every trainer in the packs, plus Terrace's and Sky Shelf's Hard routes kept outside them. Iron Capital's overlap count stays under its baseline on every difficulty.
- **no-grind.** Iron Capital's four `MISSES` (hard natural, hard content, master natural, master content) are removed; all four cases pass.
- One failure on the merged tree is not Iron Capital's: `tests/sim/regions/starwell/difficulty.test.ts` (outcrag 15 > 14). integ-w38 @ 14715202 fails it without this change.

## DIFFICULTY's engine merged (integ-w38 @ c072c45e)

The builder now reads `difficulties`. Changes for its checks:

- **Alternates moved off plan members** (`v076.test.ts`: a plan member is the lead, a win condition, or any member whose authored moves carry a plan key move; it must be fielded on every difficulty):
  - Kessel: the key moves are now Jagged Ground, Bulwark Plating and Quicksand Trap. Plate Up was on nearly every member, and the plan's real pieces are the hazards and Barrier. Furlcoil's slot is now non-plan.
  - Fenk: the key moves are now Venom Dose, Hold Fast and Purge Draught. The alternate (eonfern) moved from sumpcrawl's slot to tongpinch's.
  - Kael: the alternate (jamkit, jamlodge) moved from sablepinch's slot (Goad, Quicksand Trap) to lodestride's.
  - The Marrows: the orbwade-slot alternate was dropped. Every non-plan slot there is already at least as strong as the cap-safe support option, so one alternate remains (tuskfloe → twigwader).
  - No alternate carries a plan key move: zoltpillar without Jagged Ground, eonfern without Hold Fast, twigwader without Rain Chant, spurbrawl and shockbarb without Iron Stance (Battle Cry still sets them up).
- **Tests on each difficulty's team.** `leader-plans.test.ts` checks move legality on Normal and Hard, and equipped moves on Normal: on Hard the builder may evolve a non-plan member, as DIFFICULTY's STATUS says. The stage test builds Normal's team. Both use `fieldedOn`, the content-side twin of `teamOnDifficulty`.
- **`hall-master-ladder.test.ts`** compared built teams with `team.members.length` and sliced authored members. Two cases now use `teamOnDifficulty(master, ctx.difficulty)`, which DIFFICULTY's STATUS asks region tests to use. Same strictness; it only stops counting an alternate and its twin twice. Iron Capital is unpinned there.
- `npx vitest run tests/sim` passes on the merged tree (253 files, 4495 tests).

**Open: Hard and Master trainer counts.** DIFFICULTY's content-only table asks Iron Capital for **16 new Hard trainers** and **28 new Master trainers**, all before hall 1 (metal): its ace rises 270 → 284 on Hard and → 297 on Master, and the content-only arrival is 268 and 270. The five Hard/Master trainers placed before halls 4–7 cover the later halls, not hall 1. Placing 16 to 28 trainers before the first hall is a larger content and design question (Cinder Gate to Foundry Ward is a short walk), so it is not done here. Iron Capital's Hard and Master content-only cases stay in no-grind's `MISSES`.

## Hard and Master (GDD v0.76, integ-w38 @ 4a7f31c5)

Casual and Normal keep their teams; Hard and Master get stronger Kindrels and more trainers. Authored with the v0.76 contract (`difficulties` on members and trainers). Iron Capital is advanced, so its masters already field eight (item 2 skipped).

**How an alternate is written** (`common.ts`): `alt(spec)` follows the member it replaces. The twin is fielded on `['casual','normal']`, the alternate on `['hard','master']`, and both take the same ladder position, so each difficulty's team has the same size and levels. `fieldedOn(def, difficulty)` gives the team a difficulty fields. Assumption for DIFFICULTY: its builder drops the members of other difficulties **before** it places levels, so the Normal team's indices and levels stay exactly as before v0.76.

### Alternates (Hard and Master)

| Trainer | Replaces (Casual, Normal) | With (Hard, Master) | Why it fits |
|---|---|---|---|
| Kessel (hazards) | furlcoil (297) | zoltpillar (483) | a second Jagged Ground setter with Hold Fast and Steady Breath |
| Fenk (stall) | sumpcrawl (354) | eonfern (eonsprint, 445) | Drowsy Pollen, Hold Fast, Steady Breath |
| Pflug (set-up sweeper) | sedgejab (scythejab, 427) | spurbrawl (478) | Iron Stance, Battle Cry; fighting (ridgetusk went over the game-wide cap after the integ-w38 merge) |
| Pflug | tuffcub (tuffdigger, 436) | shockbarb (shockveil, 522) | Iron Stance, Battle Cry; fighting (asterfist went over the game-wide cap on Hard after the merge) |
| Marrows (doubles) | tuskpup (tuskfloe, 492) | twigjab (twigwader, 542) | Rain Chant, Tide Pull; water |
| Marrows | orbwade (orbcrescent, 518) | speckshell (sphereback, 520) | Star Alignment, Hold Fast (aurapuff went over the cap on Hard after the merge) |
| Kael (Call-driven) | sablepinch (sabletrap, 493) | jamkit (jamlodge, 528) | keeps his key pieces Goad and Quicksand Trap |

Plan members (lead, win condition, key pieces) are unchanged. Every alternate is non-legendary, in the region's catalog at its stage (branching forms pinned), and under the 12-trainer family cap. Its moves are learned by its level at k = 6 (`leader-plans.test.ts`).

**No alternate**, with the reason:
- **Voss**: every electric family in the catalog is already on his team. A non-electric Hard swap (an air family) would also re-hide terra, his trial's counter, from the counter-pick. rushpip, the strongest fit, is at the 12-trainer cap.
- **Graue**: the stronger dark families (cowlwhip, jaspling) and threnwhelp are over the cap; the rest are on his team.
- **Brand**: every catalog fire family is on his team or weaker than its members.
- **Stahl**: blocked. A champion is padded to eight by `championOfEight` (`src/engine/competition/championTeam.ts`, LEADERS-CORE's), which counts authored members and the types they cover. An authored alternate takes a padding slot, so her Normal team changed: her pinned tier-4 miss started passing, which I checked. Her alternate waits until the padding counts per difficulty. Then the first pick is twigjab (twigmaul, 542) for sablepinch.
- The first picks (strataclaw, slushtusk, squallow, sheafwyrm) are legendary. The catalog test caught it, and I replaced them.

After integ-w38 @ 38e3c75f merged every region's Hard and Master content, asterfist, aurapuff and ridgetusk went over the game-wide cap of 12 (the Tidewater and Terrace difficulty checks failed). Pflug's alternates are now shockbarb and spurbrawl, and the Marrows' is speckshell. All on plan and type, no cap raised. The full suite passes on the merged tree.

### Hard- and Master-only route trainers

Three Kindrels each, placed off the path (beside a wall, reachable, blocking nothing; checked by the placement test):

| Trainer | Area (story position) | Before | Team |
|---|---|---|---|
| Vaclava, log scaler | sawmill-trail (420) | hall 4 | fenstilt, eeriefoal, thrasaur |
| Rudolf, shaft foreman | deep-mines (520) | hall 5 | eeriefoal, orbwade, ryefawn |
| Ottilie, pass warden | frostline-pass (600) | hall 6 | thrasaur, orbwade, tombcarp |
| Kurt, old sentry | bunker-complex (650) | hall 7 | eeriefoal, tombcarp, tickeen |
| Mathilde, bunker cartographer | bunker-complex (650) | hall 7 | thrasaur, ryefawn, tickeen |

This is the integrator's estimate: one per hall from mid-region, two before the last. The teams use the region's least-used families, and any two share at most one family. Overlap is 80 against a baseline of 83, no family is over the cap, and the counts are adjusted to DIFFICULTY's table when it lands.

### Until DIFFICULTY's milestone 1

- The engine ignores `difficulties`, so today every difficulty fields both twins (nine or ten Kindrels) and every trainer. The region's checks see each difficulty through `fieldedOn`. The trainer test checks team size, hall type and `leaderTeamSize` per difficulty, and counts three route trainers per area on Casual and Normal. The walk test walks the Normal roster, and the skill-gap pins are measured on the Normal team; neither moved.
- `tests/sim/trainers/hall-master-ladder.test.ts` counts authored members, so Iron Capital is pinned there until milestone 1 lands; then unpin it.
- DIFFICULTY's Casual and Normal digest test (on `claude/difficulty`, not on integ-w38) skips trainers whose definitions changed, so it does not cover the edited ones. Their Normal teams match only once the builder filters per difficulty.
- `npm run check` passes (356 files, 5805 tests).

## Eight at every hall (GDD v0.74, integ-w37 @ d07c6c4a)

v0.74 has the three advanced regions field eight at every hall, replacing v0.72's 3, 3, 6, 6, 8, 8, 8 for Iron Capital. The masters are back to their v0.71 eights (edb4a367). The members added then still fit each plan and hall type (table under v0.71 below). No level changed and nothing was tuned.

- **Repetition** on current integ-w37: Iron Capital overlap is 77, under its baseline of 83. No family is over the cap.
- **Shared size check**: `hall-master-ladder.test.ts` on integ-w37 still encodes v0.72 (no advanced-region rule yet), so Iron Capital stays in its `PINNED` (an `it.fails` that fails, as expected). Unpin it when LEADERS-CORE's v0.74 change lands.
- **no-grind arrival grades**: all seven Iron Capital halls are Masterful (grade 3). The region total is 41 of 47, the separate regression NO-GRIND is fixing; the non-Masterful halls are in Tidewater, Terrace and Starwell.

Re-measured on current integ-w37 (30 battles per row, party 8; curve expert from `difficultyCurve`, k = 6, 20 battles):

| Master | masher (random) | tier 4 (counter) | curve expert | Met |
|---|---|---|---|---|
| Kessel (hall 1: ≤ 50 / ≥ 80) | 7% | 43% | 5% | masher only |
| Voss | 0% | 0% | 0% | masher only |
| Fenk | 0% | 47% | 25% | masher only |
| Pflug | 3% | 43% | 10% | masher only |
| Graue | 3% | 97% | 20% | both |
| Marrows | 0% | 47% | 0% | masher only |
| Brand | 17% | 87% | 65% | both |
| Kael (faction leader) | 20% | 100% | n/a | both |
| Stahl (champion) | 10% | 33% | n/a | masher only |

These match the v0.71 measurement (the same teams). In `skill-gap.test.ts` every masher row is a plain `it`. The tier-4 misses are pinned with `it.fails`: Kessel 0.17, Voss 0.00, Fenk 0.67, Pflug 0.33, the Marrows 0.33 and Stahl 0.50 (6-battle sample).

Why they miss, without tuning:
- **Eight at unchanged levels** raises the masters' total strength. The masher never wins, and tier 4 needs a real counter.
- **Voss**: the type counter-pick finds no terra (see the v0.71 notes).
- **Stahl**: unchanged; see the analysis under v0.71.

## Halls 1–2 at three (integ-w37 @ e5e004e2; owner decision v0.73; superseded by v0.74)

LEADERS-CORE lowered `HALL_LEADER_TEAM_MIN` to 3, so Iron Capital's masters now match the v0.72 ladder (3, 3, 6, 6, 8, 8, 8). The region is out of `PINNED` in `tests/sim/trainers/hall-master-ladder.test.ts`.

- Kessel: ridgetusk (lead, Jagged Ground and Quicksand), turrivet, lodestride (the win condition). Scrapmutt went, and with it Barrier: the plan's key moves are now Jagged Ground, Plate Up, Quicksand Trap and Steady Breath.
- Voss: tinsbill (lead, paralysis), thrumbit (Swarm Signal, Jolt Dash), conduray (win condition, Quicksand Trap). Ohmbarb went.

Re-measured (30 battles per row, party 8):

| Master | masher (random) | tier 4 (counter) | Target |
|---|---|---|---|
| Kessel (hall 1) | 30% | **47%** | tier 4 ≥ 80: **miss** |
| Voss (hall 2) | 57% | 97% | tier 4 met; masher exempt under v0.73 |

- **v0.73** (halls 1–2 are easy openers; no masher target for three-member masters) is not yet in the shared targets on integ-w37. So Voss's masher row stays pinned with `it.fails` (0.33 in the 6-battle sample). Unpin it when LEADERS-CORE encodes v0.73.
- **Kessel tier 4 at three: a new miss**, pinned with `it.fails` (0.33 in the 6-battle sample). The counter-pick at story position 150 gives stage-1 fighting families (sedgejab, twigjab, tongpinch, about 310–330 base-stat total). Kessel's plan core is three single-stage forms (ridgetusk 475, turrivet 515, lodestride 494). With five members the stage-1 metals diluted that; at three, only the high-stat core remains. Not tuned. A design question for the owner or the integrator: should a hall-1 core of three use stage-1 forms, or should the counter-pick measure at the stage the player has?
- **Checks.** `npm run check`: everything passes except `no-grind`'s arrival check, at Masterful 41 of 47 against the required 42. integ-w37 @ e5e004e2 fails it the same way without this branch's changes (41, measured with my edits stashed). The six non-Masterful halls are Tidewater's Saltreach, Headwater and Cinderfen, Terrace's Icefall and Saltstair, and Starwell's hall. All seven Iron Capital halls stay Masterful.

## Master sizes by hall order (GDD v0.72, integ-w37 @ 00d327fb)

v0.72 replaces "every master fields eight". In hall order, Iron Capital's masters should field 3, 3, 6, 6, 8, 8, 8.

| Hall | Master | v0.72 size | Now | Team |
|---|---|---|---|---|
| 1 | Kessel (hazards) | 3 | **4** | ridgetusk (lead, Jagged Ground), scrapmutt (Barrier), turrivet, lodestride (win condition) |
| 2 | Voss (speed control) | 3 | **4** | tinsbill (lead, paralysis), ohmbarb (Stun Coil), thrumbit (Swarm Signal), conduray (win condition) |
| 3 | Fenk (stall) | 6 | 6 | the six before v0.71 |
| 4 | Pflug (set-up sweeper) | 6 | 6 | the six before v0.71 |
| 5 | Graue (pivoting) | 8 | 8 | as in v0.71 |
| 6 | Marrows (doubles) | 8 | 8 | as in v0.71 |
| 7 | Brand (sun) | 8 | 8 | unchanged |

**Blocked: halls 1–2 at three.** The shared hall validator (`HALL_LEADER_TEAM_MIN = 4` in `src/engine/halls/halls.ts`, LEADERS-CORE's) rejects a master below four, and the region test runs that validator. It still reads 4 on integ-w37, leaders-core and leaders-core-w33. So Kessel and Voss stand at four, the smallest valid size: the plan's lead, win condition and one key piece. Both plans work with three. When LEADERS-CORE lowers the minimum, remove scrapmutt from Kessel (Plate Up still walls; Barrier goes) and ohmbarb from Voss (paralysis stays on the lead).

**Shared check.** `tests/sim/trainers/hall-masters-eight.test.ts` on integ-w37 is still the v0.71 eight-member check. LEADERS-CORE's v0.72 version has not landed, so Iron Capital stays in its `PINNED`. That file also failed `biome` on integ-w37 itself: after Fjord's unpin the list fits on one line. I applied the formatting-only fix so `npm run check` passes; no logic changed.

- Repetition: overlap 69 (baseline 83).
- no-grind: Masterful 42 of 47, unchanged; all seven Iron Capital halls Masterful.
- `npm run check` passes (355 files, 5772 tests).

### Re-measured (30 battles per row, party 8; curve expert: `difficultyCurve`, k = 6, 20 battles)

| Master | Size | masher (random) | tier 4 (counter) | curve expert |
|---|---|---|---|---|
| Kessel (hall 1: ≤ 50 / ≥ 80) | 4 | 23% | 93% | 35% |
| Voss | 4 | 47% | 100% | 85% |
| Fenk | 6 | 10% | 67% | 50% |
| Pflug | 6 | 23% | 100% | 35% |
| Graue | 8 | 3% | 97% | 20% |
| Marrows | 8 | 0% | 47% | 0% |
| Brand | 8 | 17% | 87% | 65% |
| Kael (faction leader) | 6 | 20% | 100% | n/a |
| Stahl (champion) | 8 | 10% | 33% | n/a |

Met: Kessel (hall 1), Pflug, Graue, Brand and Kael. Misses: Voss's masher (47%; a four-Kindrel team against a random party of 8, the structural gap), and tier 4 for Fenk (67%), the Marrows (47%) and Stahl (33%). Nothing was tuned. In `skill-gap.test.ts` (6 battles per row) these are pinned with `it.fails`: Voss's masher row (0.33), and tier 4 for Fenk (0.67), the Marrows (0.33) and Stahl (0.50). Kessel's and Pflug's tier-4 rows are plain `it` again.

Voss's counter-team rate is back to 100% at four: without the v0.71 additions the type counter-pick finds terra again.

Stahl: unchanged by v0.72 (champions keep their size). The analysis under v0.71 below still holds.

## Hall masters field eight (GDD v0.71, integ-w37; superseded by v0.72)

Brand already fielded eight. The other six masters got 14 members in total, each placed before the ace (the plan's lead and win condition keep their places). Each fits the plan and the hall, uses moves the form learns at its level, and carries no held item. No level changed.

| Master | Added | Why |
|---|---|---|
| Kessel (hazards) | tuffcub, fieldbore, furlcoil | a second hazard (Shard Scatter), Jagged Ground and Quicksand, a Plate Up wall; metal stays 4 of 8 |
| Voss (speed control) | shockbarb, zoltpillar, eavehang | paralysis and priority (Numbing Pulse, Jolt Dash, Quick Step); 7 of 8 electric |
| Fenk (stall) | sumpcrawl, tongpinch | Venom Dose and Purge Draught; a fighting-typed staller (Iron Stance, Second Wind) that keeps psychic as the counter |
| Pflug (set-up sweeper) | sunpray, lunspur (lunbrute) | Iron Stance, Battle Cry, Radiant Mend and Second Wind; fighting 5 of 8 |
| Graue (pivoting) | tanglewisp (tanglemurk), ulubell (ulushroud) | Sneer and Goad; a psychic/ghost pivot that fighting moves cannot touch |
| Marrows (doubles synergy) | orbwade, illumite | support: Star Alignment and Hold Fast; Lumen Ward and Radiant Mend on an ally |

- Repetition: Iron Capital's overlap count went from 68 to 77, under its baseline of 83. No family is over the cap.
- LEADERS-CORE's shared check that every master fields eight is not on integ-w37 yet, so there was no Iron Capital pin to remove.
- no-grind: Masterful 42 of 47, unchanged; all seven Iron Capital halls are Masterful. `npm run check` passes (350 files).

### Skill gap with eight (30 battles per row; masher with a random party of 8, tier 4 with a counter-picked party of 8)

| Leader | masher | tier 4 (counter) | tier 4 (random) | Before (5–6 members): masher / tier 4 counter |
|---|---|---|---|---|
| Kessel (hall 1: ≤ 50 / ≥ 80) | 7% | 43% | 33% | 27% / 77% |
| Voss | 0% | 0% | 13% | 23% / 93% |
| Fenk | 0% | 47% | 67% | 10% / 67% |
| Pflug | 3% | 43% | 3% | 23% / 100% |
| Graue | 3% | 97% | 40% | 23% / 100% |
| Marrows | 0% | 47% | 0% | 13% / 100% |
| Brand (unchanged, already 8) | 17% | 87% | 80% | 17% / 87% |
| Kael (faction leader, unchanged) | 20% | 100% | 63% | 20% / 100% |
| Stahl (champion, unchanged) | 10% | 33% | 40% | 7% / 23% |

Every masher row now meets its target. With eight members at unchanged levels, tier 4 misses for Kessel, Voss, Fenk, Pflug and the Marrows. Graue, Brand and Kael meet both targets. Per the ruling, nothing was tuned to chase these numbers. In `skill-gap.test.ts` (6 battles per row) the misses are pinned with `it.fails`: tier 4 for Kessel 0.17, Voss 0.00, Fenk 0.67, Pflug 0.33, the Marrows 0.33 and Stahl 0.50. Every masher row is a plain `it`.

**Voss at 0%.** The type-based counter-pick no longer picks terra, the counter his trial teaches. His electric members' second types (bug, light, normal, ghost) outweigh terra in the summed type score, and ghosts come out on top. Swapping the two added members (shockbarb and eavehang) for lodestride and tektibun, types terra beats, still picked no terra and measured 0%. So I kept the on-plan members. This is a limit of the heuristic as much as of the team: it ignores moves and Electric's immunity. A terra-led party is the real counter, and the harness doesn't build one.

**Stahl (owner balance question).** Her team does not change with this rule: she is a champion and already fields eight (the champion builder pads to eight). Her tier-4 counter rate is 33% at 30 battles (0.50 in the 6-battle pin, 0.17 before integ-w37 at the same 6 battles, so the change came from other integration, not her team). What makes a counter party lose:
1. Her plan core keeps her lead and ace at full level (sunsabre 297, smeltflue 320); the other six are spread down to 269.
2. Her team covers many types: fighting/light, psychic, metal/dark, psychic/water, dragon/grass, fire, normal/electric, bug/ice. So the summed type score favours one type everywhere, and the "counter" party is eight fire families (for example meltlantern, dashbrawler, gulcrater).
3. Against a mono-fire party she has two Deluge Beams (sigilink, ohmgulper), Tremor Stomp (sabletrap), a fire-resistant ace (smeltflue) and Drowsy Pollen sleep. The counter party is a one-type team her coverage was built to beat, not a prepared one.

The balance question for the owner is twofold: should the harness's counter-pick allow mono-type parties against a wide champion, and is a full-level plan core plus eight members right at k = 6?

## After the integ-w35 merge

- **Stahl's kit comes from her plan.** The team builder slots her key moves (Drowsy Pollen, Searing Brand, Iron Stance, Calm Focus); the authored combo kits and items are gone. With them, champion8's k = 6 sample fell from 1/3 (integ-w35) to 0/3, lowering the mean from 0.667 to 0.625. Without them it is 1/3 again, so this branch leaves champion8 exactly as integ-w35 has it. `leader-plans.test.ts` now asks authored moves of hall masters and Kael, and key moves in the plan of all nine.
- **champion8 fails on integ-w35 itself** (mean 0.667 < 0.70; per region: k0–2 1.00, k3 0.33, k4 0.67, k5 0.67, k6 0.33, k7 0.33). That is not caused by this branch, and Iron Capital adds nothing to it. The repetition failures for tidewater (71) and first-wilds (82) are the known LEADERS-CORE ones. Iron Capital is at 68, under its baseline.
- **CI pin**: `tests/sim/regions/iron-capital/skill-gap.test.ts` (6 battles per row, deterministic, about 2.3 min). 15 rows pass; 3 misses are pinned with `it.fails`: Kessel tier 4 (0.67), Fenk tier 4 (0.67) and Stahl tier 4 (0.17). No masher row misses.
- no-grind passes.

## Integrator ruling: the masher target is structural (2026-12-09)

The masher target depends on a hall party-size rule that is now an owner question. Until it is answered, the masher figure is not chased with numbers. Following that ruling, Kessel's flat ladder (a numbers lever) went back to the standard ladder. The other ladders are at their original values (Pflug 10, Marrows 40, Brand 10) or steeper (Voss 20, Graue 90), and Fenk's 10 is the standard. The held items on leaders are part of each plan's design (for example Breath Bead on the stall lead, Focus Prism on special closers) and were authored before this ruling. The masher figures above are reported as measured.

## Checks

- `npm run check` after the integ-w35 merge: 5498+ tests pass. The only failures are the three that integ-w35 already has: champion8's mean, and the tidewater and first-wilds overlap counts.
- e2e (desktop, phone-portrait, phone-landscape; `build:e2e`, stale `vite preview` killed first): `world/iron-capital.spec.ts`, `campaign/regions.spec.ts` and `campaign/championship.spec.ts`: 26 passed, 40 skipped by the specs' own desktop-only rules, none failed.

## Open

- The trial flag (`iron-capital-<hall>-trial-passed`) gates nothing yet.
- The High Council is LEADERS-CORE's and is unchanged.
- The remaining overlap (68 teams) is mostly the Dominion's conscript teams, which all field scrapmutt (a story motif), and route teams of two that share one family. Cutting it further means re-casting route and faction teams, which TOWNLIFE and the story may want a say in.
- `tests/sim/regions/iron-capital/skillGap.ts` (my first harness) is superseded by LEADERS-CORE's. It is kept only for `IRON_CAPITAL_K`.

## Family cap after integ-w38 (2026-12-09)

After merging integ-w38 (ad96c623), with all regions' content merged, the Sky Shelf, Fjord and Tidewater difficulty tests printed five families over the game-wide cap of 12. My Hard/Master-only trainers contributed to all five: eavehang, eeriefoal, nivisnout, fenstilt and lodestride. I changed only my Hard/Master-only trainers in `trainers/hard.ts`, six of nine teams. I made no baseline or cap changes, and other regions, routes and leaders are untouched. The replacements were chosen with a script that keeps every family under its cap (one below the cap for families that started under it) and lowers Iron Capital's overlap count.

| Trainer | Removed | Added |
|---|---|---|
| Branka | eavehang, lodestride, nivisnout | slinkpaw, asterfist, illumite |
| Ctibor | eavehang, fenstilt | tongpinch, lithgaze |
| Dagmar | nivisnout, eeriefoal | turrivet, conduray |
| Gustl | fenstilt | tanglewisp |
| Ignaz | eeriefoal | sunpray |
| Jarka | fenstilt | tongpinch |

- Counting every authored member of every pack, plus Sky Shelf's out-of-pack Hard routes, gives eavehang 12 and eeriefoal 11, and the over-cap list is empty.
- Iron Capital overlap, counted over all members: 80 (it was 87 with the first-pass swaps). The repetition test passes on all four difficulties.
- no-grind content-only shortfall on Hard and Master: every hall is ok, and natural runs are within the limit.
- `tests/sim/trainers`, `tests/sim/regions`, `tests/sim/no-grind` and `tests/sim/difficulty` all pass: 69 files, 822 tests, plus 50 expected fails.
- `npm run check`: 364 files, 5947 tests pass, plus 51 expected fails and 14 skipped. No failures.

## Master family counts after integ-w38 e4194dba (updated brief)

I merged integ-w38 up to e4194dba, which includes d25e77b7 and Sky Shelf's fix for fifecada, revclick, roastork, rungkin and usnipede. Measured with `repetitionReport` (Master, non-rival):
- fenstilt, nivisnout and eeriefoal are within the limit on all four difficulties. The 5cfc0c8e swaps above already removed 3 fenstilt, 2 nivisnout and 2 eeriefoal (the brief asked for 3, 2 and 1).
- **eavehang is 13 on Master; this is a conflict, not fixed.** I added two eavehang for v0.76 (Branka, Ctibor), and both are gone. The brief's "remove 3" counted 8 in Iron Capital, but 6 of those are Normal content on every difficulty:
  - three hall juniors whose plan-tag lead is eavehang (hall-electric-arno, hall-poison-radomir, hall-poison-bettina);
  - Voss's eavehang, which carries a key move (numbing-pulse), so it is a plan member;
  - two story trainers in `story.ts` (not this track's file).
  Plan members may not take alternates (the v0.76 test), and Casual and Normal must not change. So the 13th eavehang cannot come out of Iron Capital's v0.76 content. Possible fixes, for the integrator or owner to choose:
  - (a) one Hard/Master-only eavehang elsewhere (Sky Shelf 4, First Wilds 3);
  - (b) re-cast one junior's lead in Iron Capital, which changes Normal;
  - (c) a baseline entry for eavehang.
- **I did not apply the a–m rule to the earlier swaps.** The catalog has only four a–m families with 9 or fewer Master trainers that fit these teams: conduray, furlcoil, lithgaze and lycespin. Forcing the ten swapped slots into them puts conduray on six of my trainers and raises Iron Capital's Master overlap to 84, over the baseline of 83. The rule was there to avoid colliding with Sky Shelf, whose five families are not among my replacements and are already merged. So the 5cfc0c8e picks stay.
- `npm run check` on this merge: 5948 tests pass and 3 fail. One failure is eavehang 13 on Master (the conflict above). The other two are roastork 13 in the Fjord and Tidewater difficulty tests, which count every authored member of other regions. Iron Capital does not field roastork; it is fielded in First Wilds and Tidewater.

## GDD v0.77 (integ-w39 f6bdb6f3)

Merged. v0.77 raises every non-legendary final form to a 500–549 total. That made Brand's Normal team stronger, and tier 4 with a counter party fell to 0.67 at the CI sample (target 0.70). Fix, content only: Brand's level ladder goes from 10 to 20, the same step Voss uses. His ace stays at its level, so the hall's no-grind targets are unchanged. The members before it now climb by 20‰ each instead of 10‰, so the first sits 140‰ below the ace. At the CI sample: masher 0.17 (≤ 0.25), tier 4 counter 0.83 (≥ 0.70). No stats, targets, caps or baselines were touched. `repetitionReport` shows no family over its cap on any difficulty, and Iron Capital's overlap is 77/77/79/79, within the baseline of 83.
