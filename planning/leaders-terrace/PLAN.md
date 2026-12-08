# LEADERS-terrace: leader plans and counter-teaching trials

Track LEADERS-terrace, after the owner decision of 2026-12-09 ("1+2"): every hall master, faction leader and the regional champion plays a distinct plan, and each hall's trial teaches the counter. The player wins by understanding, not by bigger numbers or grinding.

Scope: the Terrace Highlands' six hall masters, the faction leader (Halvard Ness, the Continuum) and the champion (Tomas Hallin). The High Council belongs to LEADERS-CORE.

## Before: what the teams really did

Measured with this track's first harness (since replaced by `tests/sim/regions/terrace/skillGapTerrace.ts`; before any change: main 9e8795e, k = 1, 16 battles per leader). The player fields 8 random Terrace families at the leader's band position. The masher always uses its biggest damaging move and never switches or uses a Call; tier 4 and tier 3 are the game's AI.

| Leader | Today's team | What it really does | Masher | Tier 4 | Tier 3 |
|---|---|---|---:|---:|---:|
| Marta Selkirk (Stepvale) | furlcoil, fodderpip, fenstilt, drumspade | Four unevolved attackers with auto movesets. "Endurance" is a word on the sign only. | 94% | 100% | 100% |
| Sorrel Vane (Mistcloister) | dukehop, ignitad, axomere, humdrom, dashember | Fighting/psychic attackers. No reading or counter-play: big numbers. | 6% | 50% | 69% |
| Ruta Kell (Icefall) | denrime, loamsnout, hoarsprig, dunlurk, frostbur | Ice and rock attackers. No terrain or weather: big numbers. | 0% | 81% | 56% |
| Wil Harrow (Ropehang) | dreylift, firnfinch, flitglow, foliscythe, nettlepuff, draftkite | Six air attackers in doubles; the "wind" is flavour. | 0% | 81% | 69% |
| Hesper Coale (Cinder) | torchkin, dazfume, chartusk, roastork, fumarax, ignaugur | Six fire attackers; "heats slowly" has no mechanic. | 6% | 75% | 69% |
| Corin Vasque (Saltstair) | clacknova and six others, stepped down | Seven mixed attackers; "adaptive" is the AI profile only. | 0% | 75% | 50% |
| Halvard Ness (Continuum) | lampip, oldbrowse, delfkid, jinxnip, fellstride, cuspecter | Six fully evolved Kindrels (faction leader stage bonus) with an attrition profile: big numbers. | 0% | 19% | 0% |
| Tomas Hallin (champion) | dukehop, dingwhelk, dartmite, furlspring, flitglow, impugil (+2 added) | Mixed attackers; the ace carries the fight. | 31% | 100% | 100% |

Honest reading: every team was "big numbers". None carried a move it used on purpose; the auto moveset picks attacks and one status move, and the AI ignores most utility (stat drops on the foe, hazards and terrain it rarely values).

## Constraints found

- **Levels.** A standard region is met at any k from 0 to 4, so one master spans level 7 to 156 (Stepvale). Utility moves come late in the learnsets: stat raises and drops at 1–13, Hold Fast and priority at 18–35, healing, sleep and status at 50–88, hazards at 50–67, weather and side conditions at 50–275 (Sun Call and Thread Trap are never learned by k = 4). A static move list is either illegal at k = 0 or too weak at k = 4.
  - **Fix:** LEADERS-CORE's plan kits. Each leader's `plan.keyMoves` is slotted into a member's kit once it has learned the move by its level (up to two per member, keeping two attacks). This track first wrote its own level-aware priority list in `npcMoves`, then dropped it when LEADERS-CORE landed, so there is one mechanism.
  - **Consequence:** the plans grow with k. At k = 0 and 1 most masters have only their low-tier pieces (set-up moves, stat drops, priority). At k ≥ 2 healing, sleep, status and hazards arrive, and at k ≥ 3 the speed moves.
- **Level-independent rules:** the hall's standing weather (a climate zone over the hall floor; the game's trainer battles read it), held items and the class. These carry three plans at every k.
- **Today's AI:** it uses healing, raises of its stronger attack stat, inflicted status, screens, weather that boosts its own type and Rally. It barely uses foe stat drops, and it overuses Hold Fast. Plans lean on what it uses; the rest waits for the TrainerPlan contract.

## The plans

No two halls share a plan. The juniors of each hall each show one piece of the master's plan, in the order the master uses it.

| Leader | Archetype and plan | Win condition | Counter the player must find | How the trial teaches it |
|---|---|---|---|---|
| **Marta Selkirk**, Stepvale (hall 1, no element, singles, attrition) | **Stall and status: "outlast the season".** Bulky grass and normal Kindrels heal (Steady Breath), put the foe to sleep (Drowsy Pollen), lower its Attack and Speed (Stare Down, Gentle Glow, Sticky Sap), and keep their stamina up (Breath Bead, Rally). | The foe's damage falls below Marta's healing; a sleeping or drained foe runs out of stamina. | Hit with super-effective moves so one hit outweighs a heal; switch out a Kindrel whose Attack was lowered (stages reset); cure sleep with Recover or a status item; do not trade blows evenly. | **Trial keeper (quiz):** "Her Kindrel healed back to full. Hit harder, or switch?" Right answer: the strongest hit it is weak to. Reward: Bell Earring (no sleep). **Juniors:** Pim lowers Attack, Ysa heals, Bodo puts you to sleep. |
| **Sorrel Vane**, Mistcloister (hall 2, fighting, singles) | **Set-up sweeper: "the patient strike".** Fighting and psychic Kindrels raise Attack or Special Attack (Battle Cry, Iron Stance, Calm Focus, Burnish) and then sweep; Jolt Dash finishes. | One boosted Kindrel takes down several of yours. | Strike before the second boost (a fast super-effective hit or priority); lower the boosted stat or inflict a status; Analyse to see the set-up move; switch in a Kindrel that resists the boosted type. | **Trial keeper (quiz):** "It raised its Attack twice. Now what?" Right answer: knock it out now, or cripple it. Reward: Sight Lens. **Juniors:** Ama boosts once, Tobin boosts and strikes, Lio boosts both stats. |
| **Ruta Kell**, Icefall (hall 3, ice, singles) | **Entry hazards on bad footing.** Snow falls in the hall (ice Defence ×1.5 against physical hits). Shard Scatter and Thread Trap make every switch-in pay; Biting Chill and Quicksand Trap slow the foe. | Each switch and each fainted replacement loses health; slowed foes are hit first. | Do not switch for small gains once the hazards are down; KO the hazard setter first; use special or fire, fighting, rock and metal hits against the snow-guarded ice; a floating Kindrel (Kite Feather, air types) ignores Thread Trap. | **Environmental rule:** standing snow. **Trial keeper (quiz):** "Shards are down. Should you switch to the perfect matchup?" Right answer: only when it wins the fight; every switch costs. Reward: Kite Feather. **Juniors:** Hanne shows snow, Edo the speed drops, Kit the shards. |
| **Wil Harrow**, Ropehang (hall 4, air, doubles) | **Speed control in doubles.** The wind blows in the hall (air Speed ×1.2 and air moves ×1.3). Favouring Wind doubles his side's Speed for 4 turns; pairs guard each other (Hold Fast) and Coordinate on one target. | For 4 turns his pair moves first twice and focuses one of yours down. | Stall the 4 wind turns (Hold Fast, Brace, switching to resisting Kindrels); slow them back (Speed drops); knock out the wind setter first; electric, ice and rock hit air hard. | **Environmental rule:** standing wind. **Trial keeper (quiz):** "Their wind is up for 4 turns. What do you do?" Right answer: guard and wait it out. Reward: Breath Bead. **Juniors:** Saba (guard pair), Joss (wind setter), Mett (reads the turns). |
| **Hesper Coale**, Cinder (hall 5, fire, singles) | **Weather: sun.** The forge heat never leaves the hall (fire ×1.5, water ×0.5). Kindle raises Special Attack and Searing Brand burns; the hall's heat comes back 5 turns after a foe changes the weather (Sun Call is not learned by k = 4). | Sun-boosted fire overwhelms fire-weak and water teams alike. | Water is halved here: bring rock and terra Kindrels that resist fire and hit back; change the weather (Rain Chant) when it pays; Damp Moss stops burns; strike the Sun Call user first. | **Environmental rule:** standing sun. **Trial keeper (quiz):** "Your water Kindrel's best move is halved here. Which Kindrel do you lead with?" Right answer: rock or terra. Reward: Damp Moss. **Juniors:** Nell (sun attacker), Oskar (burns), Ines (Kindle). |
| **Corin Vasque**, Saltstair (hall 6, no element, singles, counter-specialist) | **Pivoting.** Seven Kindrels that cover each other's weaknesses (metal, water, rock, grass, dragon, ghost, dark); he switches to resist your best move, Withdraw makes it cheap, priority picks off weakened foes. | You chase his switches and waste your best moves into resistances. | Read the back line with Analyse; use neutral coverage moves rather than the one big move; set up while he switches; do not switch every turn yourself. | **Trial keeper (quiz):** "He switched to a Kindrel that resists your move. Do you switch too?" Right answer: use a move that hits both of his options. Reward: Thrift Knot. **Juniors:** Rey (switches), Fia (resists), Amos (priority). |
| **Halvard Ness**, Continuum (faction leader, glacier lake) | **Call-driven stamina denial.** Disrupt, the faction's signature Call (Ness holds every Call at every k), makes your moves cost +20 stamina; ghost Kindrels confuse (Lingering Dread) and lower Special Defence (Eerie Whisper). Hollowing Gaze (stamina drain), Hold Fast and the heals were tried and dropped: the first is learned only above level 210, and the second made Ness easier for the masher. | Your Kindrels run out of stamina and must rest while his chip away. | Use cheaper moves and Rally; bring dark and ghost moves (normal and fighting cannot touch ghosts); stamina draughts; switch out a confused Kindrel. | No hall: the acolytes before him show Disrupt and drain one at a time (attrition doctrine). |
| **Tomas Hallin**, champion | **Combo-driven.** Each Kindrel pairs a support move with an attack so its combos open with a boost or a status (Battle Cry or Iron Stance into a strike, Numbing Pulse, Swarm Signal, Favouring Wind for the team); two ghosts (jinxstilt, tombcarp) round out his eight. | Combos land a boost or a status and a full-power hit in one turn. | Disrupt or Brace on the combo turn; status the combo user (a sleeping Kindrel cannot combo); knock out the support partner first; spread damage. | The whole region: each hall taught one piece he uses. |

## Archetype spread across the region

Stall and status, set-up sweeper, entry hazards, speed control in doubles, weather, pivoting, Call-driven, combo-driven: eight leaders, eight plans. Weather appears as a standing hall rule in three halls (snow, wind, sun) but is the plan only in Cinder; in Icefall and Ropehang it supports the hazard and speed plans.

## Targets (from the brief)

- Masher wins at most 25% against each leader and the champion at band level.
- Tier-4 player wins at least 70%.
- The hall targets of curve1 still hold (first-hall naive check; `tests/sim/balance/first-halls.test.ts`), and `tests/sim/balance/champion8.test.ts` and the region tests pass.

Results and conflicts: [`STATUS.md`](STATUS.md).
