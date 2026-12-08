# LEADERS-fjord: the Fjord Isles' leaders play a plan

Owner decision 2026-12-09 ("1+2"): every hall master, faction leader and the regional champion has a distinct game plan, and each hall's trial teaches the counter to that plan. The player should win by understanding, not by bigger numbers or grinding.

Branch `claude/leaders-fjord`, base `main` 9e8795e. Region: Fjord Isles. Scope: `content/regions/fjord/trainers/`, the six hall area files, `content/regions/fjord/world/hall-trials.ts` (new), one registration line in `world/scripts.ts`, and tests under `tests/sim/regions/fjord/`.

## What the leaders did before this track (main 9e8795e)

Every leader below listed families only. No member had authored moves or a held item, so the team builder filled each Kindrel with the four strongest moves of its level moveset (usually three attacks and Steady Breath). The `archetype` strings ("weather core", "status then wait", "fast sweep", ...) were labels: nothing in the data made the team play them. For example, Sigrun Vale ("weather core") had no weather move on her team at all, and Halvard Mott ("status then wait") had one confusion move. Honest summary: **every leader was "big numbers"**: a typed team with its best attacks, winning or losing on level, stage and team size.

Skill-gap baseline on main (own harness, `tests/sim/regions/fjord/skillGap.ts`, 20 battles per cell, k = 3, the player's eight at the leader's band position; masher = AI tier 1, expert = tier 3, smart = tier 4):

| Leader | Masher | Expert | Smart |
|---|---:|---:|---:|
| Sigrun Vale (Harrowhaven) | 100% | 100% | 100% |
| Halvard Mott (Pinecrest) | 55% | 95% | 90% |
| Brynja Fell (Windroost) | 35% | 75% | 80% |
| Torvald Rask (Beaconholm) | 85% | 95% | 100% |
| Ottilie Brann (Steamholt) | 60% | 100% | 90% |
| Jens and Maren Arvik (Northsound) | 50% | 85% | 70% |
| Tamsin Hale (Liberation Front) | 5% | 30% | 35% |
| Ragna Solberg (champion) | 30% | 75% | 75% |

The masher won more than 25% against every hall master, and the expert/smart edge over the masher was small (0–40 points): the battles were decided by numbers, not by play.

## The plans

Eight leaders, eight different plans. No archetype repeats inside the region. Weather here is rain only; the council's Eskil keeps snow and Tyra keeps her rain-and-lightning core (council teams are not in this track's list).

| # | Leader | Today | New plan (archetype) | Win condition | Counter the player must find | Trial that teaches it |
|---|---|---|---|---|---|---|
| 1 | **Sigrun Vale**, Harrowhaven Hall (Water; story 100) | Kelpcalf, Eiderpuff, Langlet, Kryokit with level-moveset attacks; no weather move. Big numbers. | **Weather: rain.** Every member can call Rain Chant; under rain Water moves hit ×1.5 and Fire ×0.5. Kelpcalf leads and calls the squall; Kvalfin (Regal Poise) and Kipscut (Iron Stance) set up inside it. | Water hits at ×1.5 for the five turns of rain, re-called whenever it lapses. | Rain lasts **five turns** (`WEATHER_OVERRIDE_TURNS`): spend them on Kindrels that resist Water (Water, Grass, Dragon) and hit back with Grass or Electric; knock out the caller first; or call your own weather, which replaces hers. | **The Tide Clock.** The hall's warden explains the squall and asks how long it lasts and what to do in it (a three-way choice). The three hall trainers each show one part: Ivar the rain itself, Elin how long it lasts, Aksel that a new weather replaces the old one. |
| 2 | **Halvard Mott**, Pinecrest Hall (Ghost; story 250) | Kirkskate, Lurewisp, Newtflick, Threnwhelp; one confusion move. Big numbers. | **Stall and status.** Sleep (Drowsy Pollen) and confusion (Lingering Dread) take turns away; Soul Siphon drains back what it deals; Steady Breath and Hold Fast buy time. | The foe loses turns to sleep and confusion while the ghosts heal through slow damage. | Statuses are temporary and curable: the **Recover** Call cures, a switch shakes off confusion, a Bell Earring stops sleep. Hit **harder than they heal**: Dark and Ghost moves are super-effective on ghosts. Normal and Fighting moves do nothing. | **The Quiet Bell.** The sexton's lesson and choice: "My Kindrel is asleep and theirs keeps healing. What now?" Brita shows healing, Osvald confusion and sleep, Tora draining. |
| 3 | **Brynja Fell**, Windroost Hall (Air; story 400) | Leewing, Lomgale, Firnhawk, Nettlesail, Typhillow; big attacks. Fast but no plan. | **Speed control.** Favouring Wind (her side's Speed ×2 for four turns) and Biting Chill (the foe's Speed −1), with priority (Glacier Glide) to finish. | She always moves first for four turns and her fliers outrun the foe's answers. | The wind lasts **four turns**: guard (Hold Fast), Brace or switch to sturdy Rock, Electric or Ice Kindrels and let it die down; priority moves still go first; slow her down in turn. | **The Updraft.** A gull keeper's lesson and choice about the four-turn wind. Aud shows the first strike and priority, Kjell the wind, Randi the speed drop. |
| 4 | **Torvald Rask**, Beaconholm Hall (Metal; story 500) | Lockantler, Lindhelm, Leadwart, Zincoil, Lodestride with heavy attacks. Big numbers. | **Entry hazards and walls.** Jagbastion opens with Shard Scatter (every switch-in loses up to 1/8 of its HP, more if weak to Rock); plated walls (Plate Up) and a venom wall make every switch cost. | The foe bleeds on every entry while metal walls absorb hits. | **Switch less**: pick the right Kindrel and stay in; special moves ignore Plate Up; Fire and Fighting break metal; knock out the shard-layer before it sets. There is no way to clear the shards, so the plan is decided by matchup choice, not by item. | **The Rigger's Rule.** The foundry hand asks what to do on a floor of shards. Hjalmar shows walls and venom, Sunniva Plate Up, Bendik the shards. |
| 5 | **Ottilie Brann**, Steamholt Hall (Fire; story 720) | Six Fire and Terra Kindrels with their best attacks. Big numbers. | **Set-up sweeper.** Kindle (Special Attack +1 per use) on special Fire attackers; Kandlewing and Chartusk burn physical attackers first (Searing Brand) so the sweepers can set up safely. | A Kindled Furnace Breath sweeps the foe's team. | **Don't give free turns**: hit the Kindler hard the moment it sets up (priority, Water, Rock, Terra), stop it with paralysis or sleep, lower its Special Attack, or send a special wall; Damp Moss stops the burn. | **The Bath House.** The spa hand's lesson and choice: "It is Kindling. Do you wait or strike?" Hanne shows Kindle, Eilif the burn, Marit Kindle and Furnace Breath together. |
| 6 | **Jens and Maren Arvik**, Northsound Hall (doubles; story 840) | Six Kindrels with their best attacks; doubles format only. | **Doubles synergy.** Kipclinch's Fault Line hits everyone but its partner Lomstack flies (Terra does nothing to Air); Rheostorm paralyses for its partner; Hold Fast guards whichever pilot is targeted. | Spread damage every turn with no cost to their own side. | **Break the pair**: knock out the Fault Line user first (it is slow), hit the flier with Electric, Ice or Rock, use spread moves of your own, Brace or guard the Kindrel they focus. | **The Crossing.** The deck officer's lesson and choice about which foe to target first. The three pairs show one synergy each. |
| 7 | **Tamsin Hale**, Liberation Front (faction leader; story 650) | Six strong Kindrels; adaptive. Big numbers (masher 5%, smart 35% on main). | **Pivoting.** Counter-specialist play: Lindhelm, Kvaldrake, Leamstorm, Lithmurk and Lampcrown cover each other's weaknesses, and she switches into the resist with Withdraw. Five members, not six. | Every attack lands on a Kindrel that resists it. | **Don't chase**: use neutral, strong moves; set up or lay hazards while she switches; Analyse to see her moves. | Her lieutenant Edda Krag and her own lines tell it; no hall. |
| 8 | **Ragna Solberg**, champion (story 900) | Six isles-born Kindrels with level-moveset attacks. Big numbers. | **Status, then combos.** Kizzbristle paralyses, Keraplume envenoms, Kettlemaw burns, Knotscythe puts to sleep; the champion's kit adds conditional combos that hit harder on a statused foe. | Status first, then the combo on the statused Kindrel. | **Stop the status**: cure it (Recover), hold the right item (Damp Moss, Bell Earring), bring status-immune types (Electric for paralysis, Fire for burn, Poison and Metal for venom), and knock out the spreaders first. | The six halls before her taught each piece: weather, cure, speed, matchups, free turns and the pair. |

Copperhold's mine captain Gunnar Slag and the Front lieutenant Edda Krag are faction admins, not leaders; their teams stay as they are (a follow-up if the owner wants every named faction trainer on a plan).

### How the hall trainers build up to the master

Each hall's three trainers show one piece of the master's plan, in the order the player meets them, and the last one's after-battle line names the counter. A test checks that each hall's trainers author at least one of the master's key moves.

### Trials

`content/regions/fjord/world/hall-trials.ts` places one teacher NPC in each hall (an object added to the hall's area file) with a script: the lesson, then a choice of three answers. The right answer sets a flag (`fjord-trial-<hall>`) and praises; a wrong one explains why and lets the player ask again. Trials do not gate the master (no change to player-facing progression); they are the lesson. They are registered in `world/scripts.ts` with one spread line, so TOWNLIFE-fjord's edits there do not conflict.

## Constraints kept

- Only species from the region's catalog, at the stage the story position picks (branch forms pinned with `formOverride`, as the validators require). No new creatures, no stat or learnset changes.
- Every authored move is in the form's learnset at or below the member's level at the region's curve slot (k = 3) and one band higher (k = 4). Test: `tests/sim/regions/fjord/leaders.test.ts`.
- Levels (`relLevel`) unchanged; team sizes unchanged except Hale and Northsound (6 → 5 each). No bigger numbers.
- Each leader carries a LEADERS-CORE `TrainerPlan` (archetype, lead, win condition, key moves, switch rule, the counter); a test checks the lead is first and every key move is on the team.
- Held items only from the existing held-item list, one of each per team.

## Known limit for LEADERS-CORE

Authored moves are used from NPC kit tier 2 regardless of the member's level (`src/engine/trainers/buildTeam.ts`, `npcMoves`). When the Fjord Isles are the first region (k = 0), a level-8 Kelpcalf would be handed Rain Chant (learned at 50). The first-leg ease caps first-hall teams at AI tier 1, which never uses status moves, so the first hall stays easy; later halls at k = 0 still get moves above their level. Proposal for LEADERS-CORE (owner of `src/engine`): filter authored moves by the member's level and fill the gap from the level moveset.
