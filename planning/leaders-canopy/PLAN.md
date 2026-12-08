# LEADERS-canopy: plan

Owner decision 2026-12-09 ("1+2"): every hall master, faction leader and the regional champion plays a distinct game plan, and each hall's trial teaches the counter. The player wins by understanding the plan, not by bigger numbers or grinding.

Scope: `content/regions/canopy/trainers/` (halls, the survey chief, the champion), the six hall areas, the new `world/hall-trials.ts`, and this folder. The High Council and the rivals are LEADERS-CORE's and are left as they are. The Canopy Ruins have no faction leader (Marshal Kael is not met here); the Dominion's site chief, Hask, is the faction boss and gets a plan.

## How a plan is expressed

The team builder honours authored members from these kit tiers (hall masters are kit 2 + k, the chief 2 + k, the champion 6 + k; the curve plays Canopy at k = 4, kit 6 for halls):

| Kit tier | Unlocks |
|---|---|
| 2 | pinned moves (`TeamMemberTemplate.moves`), the basic Calls |
| 3 | held items, authored talents |
| 4–7 | every Call, recipe combos from the equipped moves, a custom combo, a signature combo |

A plan is written as the LEADERS-CORE `TrainerPlan` (`archetype`, `lead`, `winCondition`, `keyMoves`, `switchRule`, `keyCalls`, `counter`), plus pinned moves, team order, the AI profile and, where it helps, per-member level offsets that move strength from the filler to the plan pieces. No species, stats or learnsets change.

Rules this track holds itself to (recorded in `planning/DECISIONS.md`):
- Only species of the Canopy catalog, at the stage the story position gives.
- A pinned move must be in the form's learnset at or below the member's level at k = 4, the k the balance curve plays Canopy at (checked by `tests/sim/regions/canopy/leader-plans.test.ts`). At lower k a leader may therefore field a move a little ahead of its level, as every kit-2 NPC already does with its authored set.
- No two leaders in the region share an archetype.
- Each hall's three trainers show one piece of the master's plan each, before the master shows all of it.

## Measurement

LEADERS-CORE's harness (`tests/sim/balance/skillGap.ts`): the player's team is six random families of the regions played so far, at the leader's top band position; the **masher** uses its strongest expected hit every turn (type-aware), never switches, no Calls, items or combos; **master** is AI tier 4 with Calls, one heal item and combos. Targets: masher ≤ 25%, master ≥ 70%, and over-levelling by 5 helps the masher less with the plan than without. Canopy is measured at k = 4; the champion with the party of eight at the band top, as `champion8.test.ts` does.

## Honest read of today's teams (baseline, main 9e8795e)

Measured with LEADERS-CORE's harness, k = 4, 16 battles each (±20 points at 95%):

| Leader | Today's team | What it really does | Masher | Smart (t2) | Master (t4) |
|---|---|---|---:|---:|---:|
| 1 Briony Marrow, Rootfall (bug/grass) | oakshoot, nookfern, noxfuzz, mulchip | Four first-stage bugs with their strongest level-up moves; the "swarm" is a sign, not a plan | 94% | 100% | 100% |
| 2 Osric Teal, Pyramid (dragon) | marblenip, threnwhelp, jaspling, mossnip, moxidart | Big dragon attacks and recipe combos; no set-up ("read the opponent" is dialogue only) | 31% | 69% | 69% |
| 3 Vesna Calloway, Highbough (electric) | tinsbill, riftspin, thrumbit, noctkit, mesmit | Fast special attackers; speed is a stat, not a plan. Hard for everyone | 6% | 31% | 25% |
| 4 Sabine Moor, Reefmouth (status) | icequill, eeriefoal, cowlwhip, mortwig, chasmseer | Status only from side effects; mostly strongest hits | 19% | 63% | 69% |
| 5 Garrick Dunn, Sinkward (terra) | fieldbore, oozeskip, jotquoll, loamhulk, clodcrater, mudlid | Six bulky terra bodies: numbers and bulk | 19% | 44% | 100% |
| 6 Mireille Okon, Caldera (doubles) | hailcub, nimbstorm, mittenfold, oastcrown, oakshoot, rheostorm | Six strong attackers two at a time; the "terrain control" is the sign | 6% | 31% | 50% |
| Chief Surveyor Hask (Dominion, doubles) | riftspin, onyxcoil, micaflit, lodestride | Four average Kindrels; Coordinate is doctrine, not play | 69% | 94% | 94% |
| Solenne Aro, champion (eight) | moxidart, oakshoot, rheostorm, mudlid, langrampart, noxdread + 2 added | A "balanced" spread of strong attackers | 6% | 38% | 69% |

Reading: where the masher loses (Highbough, Caldera, the champion) the tier-4 player loses too: those are levels, stats and team size, not plans. Where the masher wins (Rootfall, the chief) everyone wins. Only Sinkward already separates the two.

A controlled sweep (Rootfall's species, default moves, sizes 4 to 8) shows how the harness behaves: the masher/master gap is widest where the leader is close to an even match (5 members: masher 25%, master 78%) and narrows on either side. So each leader is first given a plan whose counter the tier-4 player can find (cures, Calls, combos, switching), then tuned in strength (team size, per-member level offsets) to sit where the plan, not the numbers, decides.

## The eight plans

Archetypes are the contract's (`PlanArchetype`); no two repeat in the region. Across the regions: Canopy uses pivot, setupSweeper, speedControl, stall, hazards, terrain, callDriven and combo; it leaves weather and doublesSynergy to other regions.

| # | Leader | Archetype | Plan | Win condition | Counter the player must find | Trial that teaches it |
|---|---|---|---|---|---|---|
| 1 | Briony Marrow, Rootfall Hall (bug/grass) | **Pivot** | A swarm that switches (Withdraw, pivot rule) to whichever member resists the incoming attack; grass/metal, poison/bug, terra/bug, bug/fire and bug/metal cover each other's weaknesses. | The player's strongest move keeps landing on a resist while the swarm chips back. | Find the type the whole swarm fears (Fire, Air, Rock hit nearly all of it) instead of the move that was best a turn ago; switch yourself when the matchup turns. | **Puzzle.** The hive tender's board shows the five swarm types; the quiz asks which attack type hits the most of them (Fire). Prize: a Fire Charm. Juniors: Tobin switches once, Wren pivots between two, Kesi rotates three. |
| 2 | Osric Teal, Pyramid Hall (dragon) | **Set-up sweeper** | A rock lead slows the foe (Silk Snare) and walls; the ruin dragon behind it (Threnwhelp) uses Regal Poise twice, then sweeps. | One boosted dragon cleans the team. | Hit the sweeper on its set-up turns, or lower or slow it; Light Kindrels take no Dragon damage and hit back 2×; Ice, Astra and Dragon hit 2×; Disrupt (Call). | **Lesson + quiz.** The glyph reader explains "a dragon that bows twice will not bow a third time"; the quiz asks what to do when it bows (strike now). Prize: Light Charm. Juniors: Hobb slows, Anouk walls, Dario boosts once. |
| 3 | Vesna Calloway, Highbough Hall (electric) | **Speed control** | Paralysis (Numbing Pulse), priority (Jolt Dash) and Following Wind from the lead, so her fast attackers always act first. | Moving first every turn. | Terra Kindrels are immune to Electric; Recover (Call) cures paralysis; Brace or guard while the four-turn wind runs out; your own priority. | **Environmental rule + lesson.** The lineman explains the wind lasts four turns; the quiz asks which type Electric cannot touch (Terra). Prize: a Terra Charm. Juniors: Rafferty paralyses, Seren sets the wind, Mags uses priority. |
| 4 | Sabine Moor, Reefmouth Hall (stealth and status) | **Stall** | Venom, sleep and Goad from the shadows; Hold Fast and healing outlast the player while the status ticks. | The player's HP and stamina run out while hers come back. | Cure (Recover Call, Clearwater Drops); switch the sleeper out; bring a sleep-proof holder; hit hard between her guards rather than into them. | **Lesson + quiz.** The harbour shade's apprentice asks which Call clears a status (Recover). Prize: a Bell Earring (sleep immunity). Juniors: Corin poisons, Imelda guards and heals, Pascal puts to sleep. |
| 5 | Garrick Dunn, Sinkward Hall (terra) | **Hazards** | His lead lays Shard Scatter and Jagged Ground, then walls; every replacement and switch bleeds while bulky terra bodies grind. | Chip on every entry, plus walls that outlast careless attacks. | Air Kindrels and a Kite Feather ignore caltrops and Terra moves; Water, Grass and Ice hit terra 2×; knock the setter out first; don't switch needlessly. | **Environmental rule + puzzle.** The shoring hand explains "the ground bites on the way in"; the quiz asks which Kindrel the caltrops cannot touch (one that flies). Prize: a Kite Feather. Juniors: Bettina lays shards, Yusuf lays caltrops, Orla walls. |
| 6 | Mireille Okon, Caldera Hall (doubles) | **Terrain** | Two at a time: one partner lays the terrain (Charged Field or Silver Mist) while the other strikes with the boosted type; she changes the field when the player adapts. | Terrain-boosted hits from two sides. | Hit the setter first (focus fire); flying Kindrels ignore terrain; change the field back or wait out its five turns; pairs that cover each other. | **Mini-battle + quiz.** The rain caller asks how long a field lasts (five turns). Prize: Kite Feather if not taken, else a Thrift Knot. Juniors are pairs: Teodor sets a field, Lys pairs a striker with it, Brann guards the setter. |
| — | Chief Surveyor Hask (Dominion, doubles) | **Call-driven** | Coordinate on his strikers' turns, Brace on the turn you swing, Rally to keep the drill going; disruptor weights. | He spends CP where it matters; you waste turns. | Watch his CP; Disrupt the striker; bait Brace with a cheap move; spend your own Calls. | Story battle; the survey guards before him each use one Call. |
| — | Solenne Aro, champion | **Combo** | Every member's moves form a recipe (status opener + conditional payoff, or set-up + strike); combos land at full power. | Two moves' worth of damage in one turn. | Combos cost the sum of both moves' stamina: Disrupt (+20) and stamina pressure make them unaffordable; cure the status the conditional combo needs; Brace or guard on the combo turn. | The championship; every hall's lesson applies. |

## Hall trials

Each hall gets one trial steward (new `world/hall-trials.ts`, registered from `world/scripts.ts` with one `export *` line, the same shape as the other regions' trials), standing by the hall's sign: a short lesson, a quiz with one right answer, and a prize that supports the counter (never raw power). The flag `canopy-trial-<hall>` records the answer. The three hall trainers are the mini-battles that build up to the master's plan, each showing one piece of it.

## Steps

1. This plan, baseline included.
2. Teams: `trainers/halls.ts`, `faction.ts` (Hask only), `championship.ts` (Aro only): pinned moves, order, plan, profile, offsets; juniors each show one piece.
3. Trials: `world/hall-trials.ts`, the hall areas' stewards, one hook line in `world/scripts.ts`.
4. Sims at k = 4 with LEADERS-CORE's harness: masher ≤ 25%, master ≥ 70%; curve1 halls (expert) and the naive first hall; `champion8.test.ts` and the region tests green. Conflicts are reported, not loosened.
5. e2e: the Canopy hall and walkthrough specs on all three projects.
