# v0.84 campaign progression audit

12 December 2026, IST. This audit covers all four difficulties and every region in the standard catalog order. The XP follow-up adjusts Hard and Master trainer teams in four regions.

## Findings

The existing no-grind test seed meets every arrival target. The wider sample initially found 19 content-only arrivals one level below the required floor. Small additions to existing trainer teams cleared all 15 Hard and Master shortfalls. Four Casual and Normal shortfalls remain at Starstone. Every arrival with two incidental wild battles per trainer stayed within the approved band. In the post-fairness combat sample, the three-Kindrel beginner simulation defeated the first hall within two attempts in 26 of 30 Hard runs and 21 of 30 Master runs. Every win on those difficulties used deliberate grinding. The opening sample measures a deliberately limited play style.

Confidence is high for the recorded test outcomes and modeled level ranges, and low for player win-rate estimates. The battle samples are small and the agents use specific team and recovery policies.

## Level and XP pacing

The audit ran seeds 20261209–20261217 in two versions of the established XP model. Content-only awards XP for placed trainers, hall juniors and masters, and keeps the model's first catch in each walking habitat. The natural scenario also awards XP for two wild wins per trainer. The model starts a separate eligible team in each region. It assumes every modeled battle is won and uses the game's levels, foe XP yields, XP sharing and hall-master XP cap. The band is four levels below the ace through the Solid-grade limit. Only the lower boundary applies to content-only play.

| Difficulty | Hall arrivals per scenario | Content-only below floor, before → after | Natural outside band, before → after | Rootgather arrival, content-only / natural after tuning |
| --- | ---: | ---: | ---: | --- |
| Casual | 423 | 2 → 2 | 0 → 0 | 366 / 379 |
| Normal | 423 | 2 → 2 | 0 → 0 | 366 / 379 |
| Hard | 423 | 12 → 0 | 0 → 0 | 383 / 395 |
| Master | 423 | 3 → 0 | 0 → 0 | 401 / 410 |

The extra seeds initially found shortfalls at Starstone (two seeds on each difficulty), Canyonmouth (one seed each on Hard and Master), and on Hard at Updraft (five), Highbough (three) and Stonecircle (one). The XP follow-up added 12 difficulty-gated team members across seven existing route trainers and hall juniors in Canopy, Sky Shelf, Starwell and First Wilds. This supplies the shortfalls through trained opponents already on the route, keeping the XP formula and encounter count fixed. Casual and Normal preserve their original teams and all 846 modeled arrival rows. Their only remaining misses are Starstone on seeds 20261212 and 20261217, at level 202 against the level 203 floor. Those difficulties were outside the tuning scope. The full rerun covered all 1,692 hall arrivals in each scenario. The canonical no-grind, trainer repetition, Casual/Normal snapshot and affected regional checks passed within a 210-test run. The combat figures below are from before the XP follow-up.

These counts use the same content order each time. The natural model uses the stored habitat slot weights and does not reproduce the game's separate fixed-odds encounter roll.

## Starter choices and the first hall

The game granted and reloaded each of the 24 offered starters on every difficulty. In all 96 selections the saved starter was level 5, stage 1, recorded in the selected region, and its first evolution required 100 evolution points. All three advanced-region choices were checked for acquisition and save compatibility.

For combat, the five regions eligible as a first destination each had three starter choices and two deterministic seeds per choice. The first-leg harness used real battles and XP, took at most two catches for a three-member party, and faced the area's trainers in order. Its simple player policy attacks without voluntary switching or trainer Calls. It assumes a capture after a wild win, sticks with the equipped moves, and never evolves a party member. It caps deliberate grinding at 17 wild battles and may skip a route trainer after reaching the cap.

| Difficulty | First hall wins within two attempts | First try | Wins with no skipped route trainers | Wins without deliberate grinding | Mean grinding battles |
| --- | ---: | ---: | ---: | ---: | ---: |
| Casual | 29 / 30 | 28 | 29 | 2 | 7.5 |
| Normal | 29 / 30 | 28 | 26 | 1 | 10.9 |
| Hard | 26 / 30 | 24 | 20 | 0 | 14.8 |
| Master | 21 / 30 | 16 | 8 | 0 | 16.2 |

Defeating the hall means winning every junior battle and the master within the attempt limit. A failed field trainer can be skipped after the grinding allowance runs out. That happened in 1 Casual, 4 Normal, 8 Hard and 17 Master runs. Every party reached the hall at or above the four-level floor. The only starter choice that lost a Casual or Normal opening sample was Fjord's Kolskink (one of two seeds per difficulty). Tidewater accounted for three of the four Hard misses and five of the nine Master misses.

The first pre-fix report displayed 0 of 30 on both Hard and Master because the first-leg harness treated a thrown battle simulation as an ordinary loss. An error-aware control reran the current game, including its trainer rosters, NPC kits and battle rules, while substituting only the earlier AI search from revision `995aff98`. All 30 Hard and all 30 Master runs in that control were invalid. Hard produced 368 battle errors and Master produced 412, all NPC attempts to use an illegal Mending Salve action. The current search completed all 120 first-leg cases across the four difficulties with zero battle errors. The audit writes `hallTry: null` plus the exception details for an invalid run. Only completed, error-free runs contribute to the table.

## Regional halls and championships

The difficulty curve harness played two independent battles per matchup with a tier-3 player. Each difficulty ran against the 47 authored hall masters, six simulated bracket opponents per region, the 32 authored councillors, eight authored champions and eight generated final rivals. The bracket opponents came from the game's draw. The harness rebuilt the player party for every battle from families of visited regions, at the Normal level for the hall's position or at position 900 for the championship. It did not use the actual earned levels above, enforce live hall capture eligibility, carry roster damage into the next battle, or use a prepared player's team choices. Its seeds are difficulty-specific.

| Difficulty | Halls | Bracket battles | Council battles | Champion and final rival battles |
| --- | ---: | ---: | ---: | ---: |
| Casual | 64 / 94 | 64 / 96 | 41 / 64 | 18 / 32 |
| Normal | 52 / 94 | 59 / 96 | 37 / 64 | 19 / 32 |
| Hard | 14 / 94 | 28 / 96 | 19 / 64 | 9 / 32 |
| Master | 1 / 94 | 20 / 96 | 11 / 64 | 3 / 32 |

The engine ran all 1,144 battles without reported errors. This sweep was repeated after the final trainer and AI fairness changes, and the totals matched the earlier sweep. Updraft, Twinstep, Wyrmrest, Iron Capital Electric, Poison, Fighting and Doubles, plus Northsound, Stonecircle and Reedmouth, went 0 for 2 on both Casual and Normal. In First Wilds, the expert's benchmark ace was 382 at the champion. The sampled champion ace was 384 on Casual and Normal, 403 on Hard, and 422 on Master. The Hard and Master columns are a stress test of taking a Normal-level roster into harder battles. They do not measure win rates after the difficulty's extra trainers and XP.

A separate post-fix hall sweep used the natural model's party size and earned top level, and used its mean to set the range for the remaining levels. It included one of the region's starters and filled the other places with a seeded selection of families based in that region. The NPC kit builder chose forms and moves for the story position. This compared local teams at plausible arrival levels. It still built every party afresh and used one battle per hall.

| Difficulty | Wins at modeled arrival levels | Trials | Errors |
| --- | ---: | ---: | ---: |
| Casual | 31 | 47 | 0 |
| Normal | 29 | 47 | 0 |
| Hard | 17 | 47 | 0 |
| Master | 13 | 47 | 0 |

The earned-level sweep lost at all five Sky Shelf halls on Normal, Hard and Master. Updraft, Twinstep, Iron Capital Electric and Doubles, and First Wilds Stonecircle and Reedmouth all lost on every difficulty in this sweep. This identifies matchups for a larger sample and prepared-team route, especially on Sky Shelf. One matchup per hall cannot establish its win rate.

## Global championship and endgame

A generated late save with all eight regions complete unlocked the global championship on every difficulty. Its state machine completed after 12 scripted wins each time. At the first matchup of each stage, the audit separately played real battles from equivalent snapshots with the same Level 460 party, once with the greedy player and once with tier 3. The party was the standard generated save's eight finals, with their default moves. The snapshots had full HP rather than injury carried over from earlier endurance battles.

| Difficulty | Opponent aces, bracket / council / final | Greedy wins | Tier-3 wins |
| --- | --- | ---: | ---: |
| Casual | 444 / 457 / 456 | 0 / 3 | 1 / 3 |
| Normal | 444 / 457 / 456 | 0 / 3 | 1 / 3 |
| Hard | 466 / 480 / 479 | 0 / 3 | 1 / 3 |
| Master | 488 / 503 / 502 | 0 / 3 | 0 / 3 |

The tier-3 wins were all bracket openers. The council opponent was Fjord's champion, and the final-stage opponent was Cassia. The level and roster sample is too narrow to infer if prepared play can clear the global championship on a particular difficulty. In addition, seven repository suites passed 71 tests after the fairness changes for the canonical no-grind check, regional campaign and story wiring, the global championship, regular and legendary expedition flow, and loading an old save. Five more endgame suites passed 35 tests covering the optional facilities, Spire, tournament, trials and expedition journey. The regional campaign test strengthens the team and uses real battles, while its full story counterpart and the global flow use simulated or scripted outcomes where noted.

## Recommended follow-up

1. Keep the canonical XP guard and revisit Starstone's two remaining seeds per difficulty on Casual and Normal. Test the five valid first-region choices in a wider route-order sample. Where a shortfall is reproducible, tune the existing regional content before revisiting XP constants.
2. Run a stateful campaign with actual starter acquisition, manual move learning and evolution, six-to-eight eligible party members, healing at available stops, and retries that retain earned XP. Use the same seed and team policy across difficulties. Prioritise the first halls on Hard and Master, then the advanced hall group that went 0 for 2 on both Casual and Normal.
3. Build the Level 460 global roster from that run, including earned talents and type coverage. Compare the default save against a prepared roster in the same bracket and carry damage through the Council and final. Treat the scripted completion as a wiring check and use uninterrupted battle wins for any balance sign-off.

## Reproduce

Run these commands from the repository root. Each audit command writes JSON to standard output. The optional last argument controls the number of seeds or battles per opponent in the sampled modes.

```powershell
node tools/balance/progression-audit.mjs levels
node tools/balance/progression-audit.mjs starters
node tools/balance/progression-audit.mjs starters hard 2 --legacy-ai-search
node tools/balance/progression-audit.mjs starters master 2 --legacy-ai-search
node tools/balance/progression-audit.mjs curve casual 2
node tools/balance/progression-audit.mjs curve normal 2
node tools/balance/progression-audit.mjs curve hard 2
node tools/balance/progression-audit.mjs curve master 2
node tools/balance/progression-audit.mjs arrivals
node tools/balance/progression-audit.mjs global
npx vitest run tests/sim/no-grind/no-grind.test.ts tests/sim/campaign/campaign.test.ts tests/sim/story-runtime/story.test.ts tests/sim/story-runtime/endgame-global.test.ts tests/sim/story-runtime/endgame-expedition.test.ts tests/sim/story-runtime/legendary-expedition.test.ts tests/sim/evolution/legacySave.test.ts
npx vitest run tests/sim/story-runtime/endgame-facilities.test.ts tests/sim/story-runtime/endgame-spire.test.ts tests/sim/story-runtime/endgame-tournament.test.ts tests/sim/story-runtime/endgame-trials.test.ts tests/sim/story-runtime/expedition-journey.test.ts
```
