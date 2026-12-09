# LEADERS-sky-shelf: plan

Track LEADERS-sky-shelf, branch `claude/leaders-sky-shelf`, base `main` 9e8795e.
Owner decision 2026-12-09 ("1+2"): the game is skill-based. Every hall master, faction leader and
the regional champion has a distinct game plan, and each hall's trial teaches the counter to that
plan. The player should win by understanding, not by bigger numbers or grinding.

Scope: `content/regions/sky-shelf/trainers/` (halls, factions, championship), the five hall areas,
new files (`world/hall-trials.ts`, the region's skill-gap harness and test) and this folder.

## How it is measured

Two harnesses, both run at k = 5 (Sky Shelf is the first advanced region; the curve plays it
at k = 5), Normal difficulty, the player at the leader's top band position:

1. **LEADERS-CORE's skill-gap harness** (`tests/sim/balance/skillGap.ts`, the owner targets).
   Player team: 6 random families of the regions played so far. Personas: `masher` (strongest
   expected hit, never switches, no items, Calls or combos), `masherOver` (the masher +5 levels),
   `smart` (tier 2) and `master` (tier 4). Targets: masher ≤ 25%, master ≥ 70%, and over-levelling
   helps the masher no more with the plan than without it.
2. **The curve's expert** (curve1's hall target, expert 87–100%): this region's
   `tests/sim/regions/sky-shelf/skillGap.ts`, which builds the player as
   `tools/balance/difficulty.ts` does (8 families, AI tier 3, Calls, one heal item, combos) and
   passes the leader's plan to its agent.

Before LEADERS-CORE landed, the first measurements used harness 2 with a tier-1 Basic "masher"
(type-aware, combos allowed). Those numbers are kept in STATUS.md as history; the final ones are
harness 1's.

### Baseline (LEADERS-CORE harness, 12 battles each, seed 20261209, before this track's teams)

| Leader | masher | master (tier 4) |
|---|---:|---:|
| Orla (Starstone) | 33% | 75% |
| Ilka (Updraft) | 8% | 58% |
| Aldo (Mindforge) | 0% | 25% |
| Marit (Twinstep) | 0% | 17% |
| Wyn (Wyrmrest) | 42% | 83% |
| Liesl (provost) | 0% | 83% |
| Strand (Ascendancy head) | 0% | 33% |
| Brask (Dominion captain) | 83% | 92% |
| Aurel (champion) | 0% | 33% |

(Orla's row already used this track's first Starstone team.)

**Honest reading.** Today's teams are type-themed piles of attacks with whatever the level-up
moveset hands them. Three of them (Wyn, Brask, the first Orla) lose to a player who only mashes
its strongest attack; five others (Aldo, Marit, Strand, Aurel, Ilka) also beat the careful tier-4
player more often than not, because their numbers are simply higher. Neither tells the player
anything about a plan.

## The plans

One row per leader. Archetypes (LEADERS-CORE's `PlanArchetype`) are distinct across all nine: weather, speedControl,
setupSweeper, combo, pivot, stall, callDriven, doublesSynergy and hazards.

| Leader | Today's team, honestly | New archetype and plan | Win condition | Counter-play the player must find | How the trial teaches it |
|---|---|---|---|---|---|
| **Orla Venn**, Starstone (astra), hall 1 | Four stage-1 astra Kindrels with level-up moves. Big numbers only, and too few of them: the masher wins 100%. | **Weather: Starfall.** Tektibun opens with Starfall Rite (astra moves ×1.3 for five turns, dark ×0.8); astra attackers then hit through the boosted sky. | Five turns of boosted astra hits sweep a team that trades blows in the open. | **The clock.** Starfall lasts five turns. Guard or Brace through it, switch in an astra resister (metal, air, astra, dark), or KO the setter before it sets. | **The star clock** (environmental rule): the hall floor lights a five-tile starfall track; walking on lit tiles during a "fall" sends you back. A junior explains the count; the last junior is a mini-battle that opens with Starfall. |
| **Ilka Sorrel**, Updraft (air), hall 2 | Five air attackers with Gale Call as filler. Numbers; masher 90%. | **Speed control: Favouring Wind.** A support lead sets Favouring Wind (side Speed ×2 for four turns); fast air attackers move first and chain KOs. | Four turns of doubled Speed: the player never acts first while the wind blows. | **Priority and patience.** Priority moves (Quick Step, Jolt Dash, Cheap Shot, Glacier Glide) still go first; guard or Brace through four turns; a Withdraw switch into a bulky resister wastes the wind. | **The gust gates** (puzzle): gondola-wind gates open for four steps, then close; juniors' lines name priority moves; the last junior sets the wind and fields a slow wall that only a priority user beats in time. |
| **Aldo Kestrel**, Mindforge (psychic and metal), hall 3 | Already strong (masher 20%) but the expert only wins 70%: bulky forms with a heal each. | **Set-up sweeper.** A metal wall raises Bulwark Plating (physical screen); Humseer and Pondrakon boost with Calm Focus behind it and sweep. | A +2 sweeper behind a screen outlasts a player who trades hits. | **Do not let it finish.** Hit the setter before the boosts stack; Disrupt (stamina cost +20, drops a charge) or guard to make it burn stamina; switch to reset your own stat drops. | **The forge clock** (NPC lesson + mini-battle): an apprentice demonstrates a boost loop on a training dummy; the player must win the junior battle within six turns, which rewards attacking before the third boost. |
| **Marit Tallis**, Twinstep (doubles), hall 4 | Six strong Kindrels in doubles with random combos. Beats even the smart player (40%). | **Combo-driven.** Two pairs built around Coordinate combos (a prep plus an attack from both allies at once). | The coordinated pair lands one huge hit each turn on one target. | **Break the pair.** Focus both of your attacks on one half of the pair; Brace or guard the target the combo is aimed at; Disrupt the partner that sets up. | **The twin steps** (doubles mini-battles): the junior pairs each run one combo; the player sees the combo named before it lands and must answer it. |
| **Wyn Halloran**, Wyrmrest (dragon), hall 5 | Six dragons with level-up moves; the masher wins 90%. | **Pivoting.** A dragon–metal core (Lindhelm, Jaspermaw, Threndrake) switches on the predicted hit; each switch-in arrives on a resisted move and hits back. | The player's strongest move keeps landing on the wrong target. | **Read the pivot.** Analyse to see their moves; pick coverage that hurts both halves of the core; use priority or a guard to punish the switch. | **Wyn's mirror** (NPC lesson): a warden explains the dragon-metal pivot; the floor has two doors and a guard who always steps to the door you look at. |
| **Liesl Varga**, provost of the Lattice Works (faction admin) | Five forced-evolution attackers; nothing to read. | **Stall and status.** Venom, burn and sleep from the laboratory's Kindrels, a heal on each, a wall that outlasts. | Statuses the player never cures wear a team down while she heals. | **Cure and pivot.** Recover (the Call cures), switch out of a lost matchup, keep a status-immune or bulky answer. | Not a hall: the laboratory's grunts before her each inflict one status, and a lab note explains Recover. |
| **Dr Severin Strand**, head of the academy (faction leader) | Six forced-evolution attackers; beat the tier-4 player two times in three. | **Call-driven.** Strand's plan runs on Calls: Brace on the hit he expects, Focus on his big low-accuracy finishers, Disrupt on the player's setup. | His Calls make every exchange tilt his way. | **Spend his CP.** Bait the Brace with a weak hit, Disrupt his charged finisher, keep your own CP for the turn that matters. | Not a hall: the provost's battle and lab notes come first. |
| **Odo Brask**, Dominion engine captain (faction admin, doubles) | Four rock and electric Kindrels; loses to the masher. | **Doubles synergy.** A Storm Call setter beside electric partners (storm: electric never misses, ×1.2) and rock walls with screens; the Dominion drills Coordinate. | Storm-sure electric hits on both foes while a wall screens. | **Break the engine:** knock out the storm setter first, or guard until the storm ends; focus one target. | Not a hall: the engine crew's doubles battle before him shows the pairing. |
| **Aurel Vance**, champion | Six final forms; beats the tier-4 player two times in three on numbers alone. | **Entry hazards.** Shard Scatter and jagged ground from the lead, then a pivoting team that forces switches: every switch-in bleeds. | The player's switching, the skill every hall taught, becomes the cost. | **Switch less and lead strong:** knock out the setter, then trade one for one; floaters ignore caltrops. | The championship itself. |

Hall trainers build up to the leader's plan: each hall's three juniors use one piece of the
master's plan each (the setter, the user, the full loop), so the player meets the plan in parts
before the dais.

## Targets (owner brief)

- Masher wins at most 25% against each leader and the champion at band level.
- Tier-4 smart player wins at least 70%.
- curve1's hall band target (expert 87–100%) holds.
- `tests/sim/balance/champion8.test.ts` and the region tests keep passing; no test is loosened.

Results and any conflict with these targets are in STATUS.md.
