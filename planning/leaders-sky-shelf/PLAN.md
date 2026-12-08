# LEADERS-sky-shelf: plan

Track LEADERS-sky-shelf, branch `claude/leaders-sky-shelf`, base `main` 9e8795e.
Owner decision 2026-12-09 ("1+2"): the game is skill-based. Every hall master, faction leader and
the regional champion has a distinct game plan, and each hall's trial teaches the counter to that
plan. The player should win by understanding, not by bigger numbers or grinding.

Scope: `content/regions/sky-shelf/trainers/` (halls, factions, championship), the five hall areas,
new files (`world/hall-trials.ts`, the region's skill-gap harness and test) and this folder.

## How "today" was measured

The region's own skill-gap harness (`tests/sim/regions/sky-shelf/skillGap.ts`) plays each leader at
k = 5 (the curve plays Sky Shelf at k = 5), Normal, against the balance harness's player: eight
families from the regions played so far, at the leader's top band position, built like a story
trainer (kit and talents by k), one heal item, every Call of the format. Only the player's AI tier
changes:

| Player | AI tier | What it does |
|---|---|---|
| masher | 1, Basic | The best expected damage every turn; never switches by choice; no setup, no status, no cure; Rally only. "Bigger numbers" play. |
| expert | 3, Expert | The curve's expert persona (curve1's hall target: 87–100%). |
| smart | 4, Master | Reads and adapts. |

Baseline (10 battles each, seed 20261209, before this track):

| Leader | masher | expert | smart |
|---|---:|---:|---:|
| Orla (Starstone) | 100% | 100% | 100% |
| Ilka (Updraft) | 90% | 100% | 100% |
| Aldo (Mindforge) | 20% | 70% | 80% |
| Marit (Twinstep) | 20% | 40% | 40% |
| Wyn (Wyrmrest) | 90% | 100% | 100% |
| Liesl (provost) | 80% | 100% | 100% |
| Strand (Ascendancy head) | 40% | 90% | 100% |
| Brask (Dominion captain) | 100% | 100% | 100% |
| Aurel (champion) | 10% | 60% | 80% |

**Honest reading.** Five of nine leaders lose to a player who only mashes its strongest attack:
their teams are type-themed piles of attacks with one random status move each (the engine's
level-up moveset), so the only thing they test is raw numbers. Marit and Aurel beat everyone,
including the smart player, for the same reason in reverse: their numbers are simply higher.
Nothing in today's data asks the player to understand a plan.

What the logs show about how battles are won (see STATUS.md for the battles read):
- A battle is a KO race: two-move combos hit for half a bar or more, so slow plans that spend
  turns (hazards, status, setup) lose tempo against an attacker unless something protects them.
- The masher loses to a strong lead it cannot switch away from, and to anything that keeps
  working while it attacks (statuses it never cures, stat drops it never sheds, a heal it cannot
  out-damage).
- The expert wins by guarding (Hold Fast, Brace) to make a leader burn stamina, switching to a
  resist, curing statuses with Recover, and saving its combo for the opening.

So each plan below has a win condition that beats non-adaptive play, and a counter that the
expert's and smart player's real tools (guard, Brace, switching, Recover, Disrupt, Focus,
Withdraw, priority) can find.

## The plans

One row per leader. Archetypes are distinct across the region's five halls; the three faction
bosses and the champion use the four remaining archetypes.

| Leader | Today's team, honestly | New archetype and plan | Win condition | Counter-play the player must find | How the trial teaches it |
|---|---|---|---|---|---|
| **Orla Venn**, Starstone (astra), hall 1 | Four stage-1 astra Kindrels with level-up moves. Big numbers only, and too few of them: the masher wins 100%. | **Weather: Starfall.** Tektibun opens with Starfall Rite (astra moves ×1.3 for five turns, dark ×0.8); astra attackers then hit through the boosted sky. | Five turns of boosted astra hits sweep a team that trades blows in the open. | **The clock.** Starfall lasts five turns. Guard or Brace through it, switch in an astra resister (metal, air, astra, dark), or KO the setter before it sets. | **The star clock** (environmental rule): the hall floor lights a five-tile starfall track; walking on lit tiles during a "fall" sends you back. A junior explains the count; the last junior is a mini-battle that opens with Starfall. |
| **Ilka Sorrel**, Updraft (air), hall 2 | Five air attackers with Gale Call as filler. Numbers; masher 90%. | **Speed control: Favouring Wind.** A support lead sets Favouring Wind (side Speed ×2 for four turns); fast air attackers move first and chain KOs. | Four turns of doubled Speed: the player never acts first while the wind blows. | **Priority and patience.** Priority moves (Quick Step, Jolt Dash, Cheap Shot, Glacier Glide) still go first; guard or Brace through four turns; a Withdraw switch into a bulky resister wastes the wind. | **The gust gates** (puzzle): gondola-wind gates open for four steps, then close; juniors' lines name priority moves; the last junior sets the wind and fields a slow wall that only a priority user beats in time. |
| **Aldo Kestrel**, Mindforge (psychic and metal), hall 3 | Already strong (masher 20%) but the expert only wins 70%: bulky forms with a heal each. | **Set-up sweeper.** A metal wall raises Bulwark Plating (physical screen); Humseer and Pondrakon boost with Calm Focus behind it and sweep. | A +2 sweeper behind a screen outlasts a player who trades hits. | **Do not let it finish.** Hit the setter before the boosts stack; Disrupt (stamina cost +20, drops a charge) or guard to make it burn stamina; switch to reset your own stat drops. | **The forge clock** (NPC lesson + mini-battle): an apprentice demonstrates a boost loop on a training dummy; the player must win the junior battle within six turns, which rewards attacking before the third boost. |
| **Marit Tallis**, Twinstep (doubles), hall 4 | Six strong Kindrels in doubles with random combos. Beats even the smart player (40%). | **Combo-driven.** Two pairs built around Coordinate combos (a prep plus an attack from both allies at once). | The coordinated pair lands one huge hit each turn on one target. | **Break the pair.** Focus both of your attacks on one half of the pair; Brace or guard the target the combo is aimed at; Disrupt the partner that sets up. | **The twin steps** (doubles mini-battles): the junior pairs each run one combo; the player sees the combo named before it lands and must answer it. |
| **Wyn Halloran**, Wyrmrest (dragon), hall 5 | Six dragons with level-up moves; the masher wins 90%. | **Pivoting.** A dragon–metal core (Lindhelm, Jaspermaw, Threndrake) switches on the predicted hit; each switch-in arrives on a resisted move and hits back. | The player's strongest move keeps landing on the wrong target. | **Read the pivot.** Analyse to see their moves; pick coverage that hurts both halves of the core; use priority or a guard to punish the switch. | **Wyn's mirror** (NPC lesson): a warden explains the dragon-metal pivot; the floor has two doors and a guard who always steps to the door you look at. |
| **Liesl Varga**, provost of the Lattice Works (faction admin) | Five forced-evolution attackers. Masher 80%. | **Stall and status.** Venom, burn and sleep from the laboratory's Kindrels, a heal on each, a wall that outlasts. | Statuses the player never cures wear a team down while she heals. | **Cure and pivot.** Recover (the Call cures), switch out of a lost matchup, keep a status-immune or bulky answer. | Not a hall: the laboratory's grunts before her each inflict one status, and a lab note explains Recover. |
| **Dr Severin Strand**, head of the academy (faction leader) | Six forced-evolution attackers. Masher 40%. | **Call-driven.** Strand's plan runs on Calls: Brace on the hit he expects, Focus on his big low-accuracy finishers, Disrupt on the player's setup. | His Calls make every exchange tilt his way. | **Spend his CP.** Bait the Brace with a weak hit, Disrupt his charged finisher, keep your own CP for the turn that matters. | Not a hall: the provost's battle and lab notes come first. |
| **Odo Brask**, Dominion engine captain (faction admin, doubles) | Four rock and electric Kindrels. Masher 100%. | **Entry hazards (doubles).** Rockpika and Hailcrater lay Shard Scatter and jagged ground while Riftloom and Rimspark hold the line; every replacement pays. | The player's whole party bleeds on entry. | **Don't feed the floor.** Fliers and Kite Feathers ignore caltrops; KO the setters first; switch less. | Not a hall: the engine crew before him lays the first shards. |
| **Aurel Vance**, champion | Six final forms; beats the expert 40% of the time on numbers alone. | **Doubles-free synergy: the full shelf.** A team that uses each hall's lesson in turn (weather, speed, setup, pivot) behind a Withdraw-driven pivot core. | Whatever the player has not learned, Aurel uses. | Everything the halls taught. | The championship itself. |

Hall trainers build up to the leader's plan: each hall's three juniors use one piece of the
master's plan each (the setter, the user, the full loop), so the player meets the plan in parts
before the dais.

## Targets (owner brief)

- Masher wins at most 25% against each leader and the champion at band level.
- Tier-4 smart player wins at least 70%.
- curve1's hall band target (expert 87–100%) holds.
- `tests/sim/balance/champion8.test.ts` and the region tests keep passing; no test is loosened.

Results and any conflict with these targets are in STATUS.md.
