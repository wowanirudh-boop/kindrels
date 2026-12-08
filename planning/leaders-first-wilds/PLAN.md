# LEADERS-first-wilds: plan

Track LEADERS-first-wilds, on the owner's decision of 2026-12-09 ("1+2"): the game is skill-based. Every hall leader, faction leader and the regional champion has a distinct game plan, each hall's trial teaches the counter, and the player wins by understanding, not by bigger numbers or grinding. First Wilds is the eighth and last region (k = 7), so its faction boss is the global finale and tests everything.

Branch `claude/leaders-first-wilds`, from `main` at 9e8795e.

## Sources

- The codebase itself (primary, high confidence): the battle rules (`src/engine/battle/field/*`, `effects/statuses.ts`), the AI tiers and profiles (`src/engine/ai`), NPC team building (`src/engine/trainers/buildTeam.ts`, `src/engine/scaling`), and each form's learnset in the content registry.
- `planning/research/leader-archetypes.md` (claude/genre-research) and `planning/skill-audit/REPORT.md` (claude/skill-audit): **not on the remote** when this track started (checked with `git ls-remote`). The plans below come from the genre's general structure (weather, hazards, set-up, stall, speed control, pivoting) as the owner's decision lists it, not from any franchise team. To revisit when the research lands.
- LEADERS-CORE's `TrainerPlan` contract and skill-gap harness (claude/leaders-core): **not on the remote** yet. Until they land: each plan is named on `TeamTemplate.archetype`, the teams are built so that today's AI plays them sensibly, and the sims use this track's own harness (`tests/sim/regions/first-wilds/skillGap.ts`).

## What the leaders field today (main at 9e8795e), honestly

Every leader names families only. At k = 7 a hall master builds at AI tier 4 and kit tier 9, so `buildNpcTeam` gives each member the level-up moveset: **the strongest attack of each type plus at most one status move**, no held items, two auto-built combos. No leader has a plan. The halls differ by element and by AI profile weights, not by what they try to do.

| Leader | Today's team (as built at k = 7) | What it really does |
|---|---|---|
| Elder Imre (fire, singles, 5) | oasthatch, logcub, hexember, rakulit, wickwing, all **first stage** (story position 150) | Big attacks from weak bodies. Every persona won 100% (8 runs): too easy, and no lesson. |
| Elder Halma (terra, singles, 6) | rubspring, wallowmud, jotstalk, voidhatch, eonsprint, wakefoal | Big numbers: tectonic crush, all-in rush; one random utility each. |
| Elder Ylva (ice, doubles, 6) | firnhawk, eiderglide, zircopine, zastrino, nivisnout, algiloth | Big numbers in doubles: jetstream burst, glacier drop, cold snap. |
| Elder Oswin (water, singles, 6) | wobmaw, wetlancer, ebbcleaver, zestplate, oozebarrow, whirbolt | Big water attacks and three heals; the "weather" in its philosophy is one storm move on its last member. |
| Elder Maelis (grass, doubles, 8) | yewtower, elmbastion, oakglaive, nookhart, ryeloft, eoncomet, zircopine, hopleaf | Big numbers: eight grass attackers with ironbark ram and all-in rush. |
| Marshal Kael (faction leader, singles, 6) | wardmace, vanaguard, rivlantern, oakglaive, cymbastorm, zincrampart | Big numbers: metal attacks. Masher won 63%. |
| Champion Seren (singles, 6 + 2 added) | wardmace, rheostorm, oakglaive, firnlammer, wickflare, oozebarrow + 2 | Big numbers, a "whole region" spread. |

Baseline (this track's harness, 8 runs per cell, band level; masher = AI tier 1, expert = tier 3, smart = tier 4): Imre 100/100/100, Halma 38/75/88, Ylva 25/50/75, Oswin 0/75/88, Maelis 75/88/100, Kael 63/100/100, Seren 0/88/75.

## The plans

Archetypes in First Wilds: status stall, entry hazards, speed control, weather, set-up sweeper (the halls), layered doctrine (the faction boss) and pivot-and-Calls (the champion). No two halls share a plan. Across the eight regions, the other LEADERS tracks pick their own; this region covers five of the owner's list for halls, and the finale and the champion add pivoting, Calls and doubles synergy. Each plan is written so today's AI plays it: four authored moves per member (only moves the form learns by its level), an AI profile that values the plan's moves, and lower levels than before where the plan carries the threat.

### Elder Imre Vaskel, Emberroot (fire, singles): status stall

- **Team:** roastork (lead: Searing Brand, Magma Surge, Furnace Breath, Steady Breath), tombcarp (Hold Fast, Soul Siphon, Lingering Dread, Phantom Surge), oasthatch (Searing Brand, Magma Surge, Blaze Rush, Crushing Hug), crinoplume (Steady Breath, Nebula Ray, Bolide Crash, Star Alignment), tektibun (Searing Brand, Nebula Ray, Magma Surge, Pulsar Burst). Members after the lead sit 80 per mille lower. Profile: attrition.
- **Win condition:** burn the player's team (burn halves physical damage and chips 1/16 a turn; fire types are immune), then outlast it behind a guard, drains and heals.
- **Counter-play:** cure the burn (the Recover Call), lead with special attackers or Fire types, use Silver Mist (terrain that blocks new statuses), and spend the guard turns setting up rather than hitting a guard. Disrupt makes the guard loop cost more stamina.
- **Trial:** the kiln keeper explains burn and the guard loop and asks what to do when the ace is burned (answer: Recover, or switch to a special attacker). Sabine burns; Lukas guards and heals.

### Elder Halma Grist, Stonecircle (terra, singles): entry hazards

- **Team:** voidhatch (lead: Shard Scatter, Goad, Tremor Stomp, Eclipse Rend), oozewade (Jagged Ground, Purge Draught, Riptide Rush, Tremor Stomp), eonsprint (Jagged Ground, Steady Breath, Timber Fall, Tremor Stomp), rubspring (Jagged Ground, Tremor Stomp, Crag Crash, Quicksand Trap), onyxwhorl (Shard Scatter, Steady Breath, Crag Crash, Landslip Barrage), jotstalk (Star Alignment, Bedrock Pulse, Nebula Ray, Bolide Crash). Members after the lead sit 60 per mille lower. Profile: defensive.
- **Win condition:** shards (1/8 of max HP × rock effectiveness on entry) and up to three layers of caltrops (up to 1/4 on entry, grounded only) tax every Kindrel the player sends in; bulky terra walls force the switches.
- **Counter-play:** switch less (each switch pays the toll), knock out the stone-layer before it lays more, bring Air types or a Kite Feather against caltrops, rock-resistant types against shards; a Warden's class perk guards against hazards. Goad stops the player's status moves, so plan around it.
- **Trial:** the circle scribe shows a board of stones: count the toll of three switches against one well-chosen lead. Joris and Anneke each lay a hazard.

### Elder Ylva Morrow, Mirror Lake (ice, doubles): speed control

- **Team:** firnhawk (lead: Favouring Wind, Cold Snap, Vortex Lance, Glacier Glide), eiderglide (Favouring Wind, Biting Chill, Cold Snap, Jetstream Burst), algiloth (Permafrost Maul, Glacier Drop, Whiteout, Piston Drive), zastrino (Glacier Drop, Mountain Breaker, Biting Chill, Timber Fall), hexfrost (Quicksand Trap, Cold Snap, Core Eruption, Steady Breath), zircopine (Biting Chill, Cold Snap, Forest Fury, Hold Fast). Members after the lead sit 60 per mille lower. Profile: opportunist.
- **Win condition:** Favouring Wind doubles her side's Speed for four turns while Biting Chill and Quicksand Trap slow the player's; her slow, heavy ice hitters then move first and focus one target.
- **Counter-play:** Brace or guard the targeted Kindrel through the wind's four turns, then strike while it is down; knock out the fragile wind-callers first; use priority moves and your own speed control.
- **Trial:** the frost reader's lesson: count four turns of wind; a puzzle on which of two foes to hit first. The twins show wind and slows.

### Elder Oswin Tarrant, Reedmouth (water, singles): weather (rain)

- **Team:** wobmaw (lead: Rain Chant, Maelstrom Crush, Riptide Rush, Tidal Mend), wetlancer (Rain Chant, Tidal Mend, Riptide Rush, Tide Pull), ebbcleaver (Maelstrom Crush, Fin Blade, Drone Wave, Bedrock Pulse), zestplate (Rain Chant, Riptide Rush, Anvil Drop, Magnetic Lance), oozebarrow (Rain Chant, Maelstrom Crush, Tremor Stomp, Corroding Claw), whirbolt (Storm Call, Tempest Arc, Vortex Lance, Jolt Dash). Lower levels as authored before, 40 per mille more. Profile: strategist.
- **Win condition:** rain makes Water moves 1.5× and Fire 0.5× for five turns; four members can renew it, and the storm caller adds Electric 1.2× that never misses.
- **Counter-play:** water-resistant Kindrels (Grass, Water, Dragon), replace the weather with your own (Sun Call, Sand Call), outlast the five turns with guards, and knock out the callers.
- **Trial:** the tide watcher counts the five turns with the player; a puzzle on the weather-replacing answer. Clem and Ines set rain; Rasmus calls the storm.

### Elder Maelis Thorne, Rootgather (grass, doubles): set-up sweeper

- **Team:** nookhart (lead: Bulwark Plating, Drowsy Pollen, Wildwood Rite, Timber Fall), yewtower (Iron Stance, Timber Fall, Ironbark Ram, Mountain Breaker), ryeloft (Crystal Ward, Drowsy Pollen, Timber Fall, Steady Breath), exopummel (Swarm Signal, Iron Stance, Hive Onslaught, Mountain Breaker), hopleaf (Swarm Signal, Timber Fall, Hive Onslaught, Drowsy Pollen), elmbastion (Plate Up, Wildwood Rite, Ironbark Ram, Steady Breath), oakglaive (Bulwark Plating, Drowsy Pollen, Anvil Drop, Ironbark Ram), eonterran (Hold Fast, Steady Breath, Ironbark Ram, Tremor Stomp). Profile: combo specialist.
- **Win condition:** screens (physical and special) and sleep buy turns; the grower stacks Iron Stance or Swarm Signal under Overgrowth (grass 1.3×, a heal each turn), then sweeps.
- **Counter-play:** in doubles, both slots hit the grower the turn it starts growing; ignore the screen setter; a Bell Earring or Recover answers sleep; Disrupt raises its stamina costs.
- **Trial:** the seed keeper's lesson "strike the grower together"; Ada screens and sleeps, Bastian and Kit grow.

### Marshal Idris Kael, the First Nest (faction leader, singles): layered doctrine (the global finale)

- **Team:** wardmace (Shard Scatter, Anvil Drop, Monolith Drop, Second Wind), vanaguard (Bulwark Plating, Goad, Anvil Drop, Crag Crash), rivlantern (Lumen Ward, Calm Focus, Coilgun Blast, Radiant Mend), oakglaive (Drowsy Pollen, Ironbark Ram, Anvil Drop, Steady Breath), cymbastorm (Storm Call, Regal Poise, Overload Crash, Skyrend Dive), zincrampart (Swarm Signal, Jagged Ground, Anvil Drop, Locust Storm). Profile: strategist.
- **Win condition:** each member runs one hall's plan: hazards, two screens, sleep, a storm with a set-up sweeper, and speed with caltrops.
- **Counter-play:** everything the five halls taught, in the order he lays it down: don't over-switch into the shards, wait out the screens, cure the sleep, out-weather or outlast the storm and strike the sweeper before it is ready.
- **Trial:** none (a faction battle); the commanders before him (Marr, Holt and Ferrow) keep their teams for now.

### Champion Seren Ashgrove (singles, 6 authored + 2 added): pivot and Calls

- **Team:** oozebarrow (Hold Fast, Purge Draught, Maelstrom Crush, Tremor Stomp), rheostorm (Regal Poise, Overload Crash, Skyrend Dive, Jolt Dash), oakglaive (Bulwark Plating, Steady Breath, Ironbark Ram, Anvil Drop), firnlammer (Favouring Wind, Cold Snap, Jetstream Burst, Glacier Glide), wickflare (Searing Brand, Blaze Rush, Skyfall Strike, Magma Surge), wardmace (Shard Scatter, Anvil Drop, Monolith Drop, Second Wind), plus the two the region pack adds. Profile: counter specialist (switching 1.5).
- **Win condition:** switches to a resist on Withdraw, takes big hits on Brace, cures with Recover, and closes with the fast sweeper; a Warden's perk guards her side against hazards.
- **Counter-play:** don't chase her switches; hit the slot, not the Kindrel; lay hazards (the Stonecircle lesson) so every pivot pays; Disrupt her Calls' stamina; answer the sweeper's set-up turn.

## Trials

New file `content/regions/first-wilds/world/hall-trials.ts`: one trial keeper per hall (an NPC by the door, added to the hall's own area file), a lesson in three short boxes and a two- or three-choice puzzle (`choose`). The right answer sets `first-wilds-<hall>-trial-read`; a wrong one explains why and lets the player ask again. The keeper never blocks the master: gating the master needs an engine change and is not this track's to make. The hall trainers each play one part of the master's plan. Registered with a one-line re-export in `world/scripts.ts`.

## Balance targets (step 5)

- Masher (tier 1) wins at most 25% against each leader and the champion at band level.
- Smart (tier 4) wins at least 70%.
- Halls: curve1's measure is "won within 2 tries in 87–100%"; per battle that is at least 64% (1 − (1 − p)² ≥ 0.87). Applied to the expert persona (tier 3). See DECISIONS.
- `tests/sim/balance/champion8.test.ts` and the region tests keep passing; no test is loosened.
