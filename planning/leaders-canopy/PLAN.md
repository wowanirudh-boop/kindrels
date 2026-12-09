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

GDD v0.71 (owner, 2026-12-09): every hall master fields eight; the additions per hall are listed in STATUS.md.

Archetypes are the contract's (`PlanArchetype`); no two repeat in the region. Across the regions: Canopy uses pivot, setupSweeper, speedControl, stall, hazards, terrain, callDriven and combo; it leaves weather and doublesSynergy to other regions.

| # | Leader | Archetype | Plan | Win condition | Counter the player must find | Trial that teaches it |
|---|---|---|---|---|---|---|
| 1 | Briony Marrow, Rootfall Hall (bug/grass) | **Pivot** | Five bodies that cover each other's weaknesses (Oakshoot grass/metal, Noxfuzz poison/bug, Mulchip bug, Mudlid terra/bug, Oxsickle bug/metal); the pivot rule and Withdraw swap in whichever resists the incoming move. Default moves. | The player's strongest move keeps landing on a resist while the swarm chips back. | Find the type the whole swarm fears (Fire, Air, Rock) instead of the move that was best a turn ago; switch yourself when the matchup turns. | **Quiz.** The hive tender asks which attack type hurts nearly the whole swarm (Fire). Prize: Thrift Knot. Juniors: Tobin's lone puncher (switch out of him), Wren and Kesi pivot between two. |
| 2 | Osric Teal, Pyramid Hall (dragon) | **Set-up sweeper** | Marblenip leads (Silk Snare, Granite Set, walls); Nacrab, Moxidart and Mossnip hold; Threnwhelp at the back uses Regal Poise twice, then sweeps. | One boosted dragon cleans the team. | Strike the sweeper on its set-up turns; Light takes no Dragon damage; Ice, Astra and Dragon hit 2×; Disrupt (Call). | **Quiz.** The glyph reader: "a dragon bows to you; what do you do?" (strike now). Prize: Calm Pendant. Juniors: Hobb's Moxidart roars once (Battle Cry), Anouk's Threnwhelp bows, Dario's stone holds the door for a bowing Jaspling. |
| 3 | Vesna Calloway, Highbough Hall (electric) | **Speed control** | Micaflit leads with Following Wind; Thrumbit and Riftspin paralyse (Numbing Pulse) and strike first (Jolt Dash); Mesmit closes. Four members. | Moving first every turn. | Terra ignores Electric; Recover (Call) or Clearwater Drops cure paralysis; guard or Brace while the four-turn wind runs out; your own priority. | **Quiz.** The lineman asks which type Electric cannot touch (Terra). Prize: Clearwater Drops ×2. Juniors: Rafferty paralyses, Seren sets the wind, Mags strikes first. |
| 4 | Sabine Moor, Reefmouth Hall (stealth and status) | **Stall** | Icequill leads with Venom Dose; Mizzlet puts to sleep (Drowsy Pollen); Mortwig Goads; Eeriefoal and Chasmseer heal (Steady Breath) and drain. | The player's HP and stamina run out while hers come back. | Cure (Recover Call, Clearwater Drops); switch the sleeper out; a Bell Earring; hit between her guards rather than into them. | **Quiz.** The shade apprentice asks which Call clears a status (Recover). Prize: Bell Earring. Juniors: Corin guards (Hold Fast), Imelda venoms, Pascal puts to sleep. |
| 5 | Garrick Dunn, Sinkward Hall (terra) | **Hazards** | Oozeskip leads and scatters shards (Shard Scatter: every Kindrel that comes in is cut, more if Rock hurts it); five bulky terra bodies grind. Caltrops (Jagged Ground) are learned above the hall's level at k = 4, so they are left out. | Chip on every entry, plus walls that outlast careless attacks. | Switch less; knock the setter out first; Water, Grass and Ice wash terra out; flying Kindrels and a Kite Feather ignore Terra moves; the Warden's perk ignores the shards. | **Quiz.** The shoring hand asks which Kindrel the ground's traps and Terra moves miss (one that flies). Prize: Kite Feather. Juniors: Bettina scatters shards, Yusuf sinks you (Quicksand Trap), Orla walls. |
| 6 | Mireille Okon, Caldera Hall (doubles) | **Terrain** | Mesmit paints a mind field (psychic ×1.3) beside a striker (Mindstomp, Chasmseer); Mittenfold answers with Silver Mist; five members. | Field-boosted psychic hits from two sides. | Knock out the painter first (focus fire); Dark takes no psychic damage; Bug, Ghost and Dark hit psychic 2×; a field lasts five turns. | **Quiz.** The rain caller asks which type psychic blows cannot touch (Dark). Prize: Sight Lens. Juniors are pairs: Teodor paints and strikes, Lys lays the mist (three members), Brann guards a mist-layer. |
| — | Chief Surveyor Hask (Dominion, doubles) | **Call-driven** | Disruptor weights; key Calls Coordinate, Brace, Disrupt and Rally; a Thrift Knot on the lead; five members. | He spends CP where it matters; you waste turns. | Watch his CP; bait the Brace with a cheap move; Disrupt his striker; spend your own Calls. | Story battle; each survey guard before him leans on one Call (Coordinate, Brace, Disrupt, Rally). |
| — | Solenne Aro, champion | **Combo** | Her kit (6 + k) pairs each member's strongest moves into combos; openers (Drowsy Pollen, Numbing Pulse, Venom Dose, Swarm Signal) set up the conditional combos she gains from kit 7. Six authored, two added by the championship's eight rule. | Two moves' worth of damage in one turn. | Combos cost both moves' stamina: Disrupt (+20) and stamina pressure starve them; cure the status the conditional combo needs; Brace or guard the combo turn. | The championship; every hall's lesson applies. |

## Hall trials

Each hall gets one trial steward (new `world/hall-trials.ts`, registered from `world/scripts.ts` with one `export { CANOPY_TRIAL_TRIGGERS }` line), standing beside the hall's sign at tile (11, 11): a short lesson, a quiz with one right answer, and a prize that supports the counter (never raw power). The flag `canopy-trial-<hall>` records the answer. The trial does not gate the master. The three hall trainers are the mini-battles that build up to the master's plan, each showing one piece of it.

## Steps

1. This plan, baseline included.
2. Teams: `trainers/halls.ts`, `faction.ts` (Hask only), `championship.ts` (Aro only): pinned moves, order, plan, profile, offsets; juniors each show one piece.
3. Trials: `world/hall-trials.ts`, the hall areas' stewards, one hook line in `world/scripts.ts`.
4. Sims at k = 4 with LEADERS-CORE's harness: masher ≤ 25%, master ≥ 70%; curve1 halls (expert) and the naive first hall; `champion8.test.ts` and the region tests green. Conflicts are reported, not loosened.
5. e2e: the Canopy hall and walkthrough specs on all three projects.
