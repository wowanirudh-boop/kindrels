# LEADERS-iron-capital: plan

Owner decision 2026-12-09 ("1+2"): every hall master, faction leader and the regional champion plays a distinct game plan, and each hall's trial teaches the counter. The player wins by understanding the plan, not by out-levelling it.

Scope: `content/regions/iron-capital/trainers/` (halls, the faction leader, the champion), the seven hall areas, the new `world/hall-trials.ts`, and this folder. The High Council is LEADERS-CORE's and is left as it is.

## How the plans are expressed

The NPC team builder (`src/engine/trainers/buildTeam.ts`) honours authored members from these kit tiers, and every Iron Capital leader is far above them at k = 6 (hall masters kit 8, the faction leader and the champion kit 9):

| Kit tier | What it unlocks |
|---|---|
| 2 | authored moves (`TeamMemberTemplate.moves`) |
| 3 | held items, authored talents |
| 4–7 | Calls, tier-1 recipes from the equipped moves, a custom combo, a signature combo |

So a plan is authored as **moves** (what each member can do), **held items**, **order** (who leads, who closes), the **AI profile** (the weights in `src/engine/ai/profiles.ts`) and the **class** (which Calls are enhanced). Combos follow from the equipped moves (`npcCombos`). No species, stats or learnsets change.

Rules this track holds itself to:
- Only species from the region's catalog, at the stage the story position gives.
- Only moves the form learns at or below the member's level at k = 6 (checked by `tests/sim/regions/iron-capital/leader-plans.test.ts`).
- No two halls share a plan. Each hall's juniors show one piece of the master's plan before the master shows all of it.

## Honest read of today's teams (baseline)

Today no Iron Capital trainer authors a move or an item. Every team is a type-themed list of species; the builder gives each member its four strongest level-up moves. Whatever "plan" the dialogue promises, the battle is a pile of strongest attacks at ladder levels: **"big numbers"**, and the plan lives only in the `aiProfile` weights.

Skill-gap baseline (my harness, `tests/sim/regions/iron-capital/skillGap.ts`; 16 battles each, ±12 points; masher = AI tier 1, smart = AI tier 4; the player's team is eight random families from the regions played so far, at the leader's band top):

| Leader | Today's team | What it really does | Masher wins | Smart wins |
|---|---|---|---|---|
| 1 Marta Kessel (metal) | scrapmutt, rivglim, sablepinch, lodestride, turrivet | Five metal bodies throw their strongest attacks; "defensive" profile only | 44% | 88% |
| 2 Ilian Voss (electric) | tinsbill, ohmbarb, tanglewisp, thrumbit, conduray | Electric attacks; nothing controls speed | 44% | 75% |
| 3 Dorota Fenk (poison) | nettlepuff, zestink, tenebrit, sumpcrawl, spurbrawl, tarnewtle | Poison attacks; status only from move side effects | 81% | 94% |
| 4 Hannes Pflug (fighting) | tongpinch, sunpray, twigjab, impugil, ridgetusk, sedgejab | Strongest fighting attacks at higher levels | 19% | 63% |
| 5 Sabin Graue (dark) | cowlwhip, tenebrit, taupillow, tanglemurk, impshade, slinkpaw | Dark attacks, steep ladder (40‰) | 44% | 81% |
| 6 Odile and Breck (doubles) | zestoxin, nimbstorm, tuskfloe, shockbarb, sheenink, shoalgill | Two strong attackers at once, steep ladder | 13% | 69% |
| 7 Aurel Brand (fire) | eight fire Kindrels | Fire attacks; endurance only from the juniors | 25% | 88% |
| Idris Kael (faction leader) | scrapmutt, sablepinch, jaspermaw, lodestride, threnwhelp, turrivet | Mixed strong attackers | 50% | 81% |
| Konstanze Stahl (champion) | sunpray, silkchime, sablepinch, sheenink, sloethorn, sparkflue | "Balanced": six unrelated attackers | 19% | 69% |

Reading: the halls that are hard for the masher (fighting, doubles, champion) are hard for the smart player too, because they are levels and stats, not plans; the easy ones (poison) are easy for both.

## The nine plans

Archetypes: no two in the region repeat. Across the eight regions, the other tracks pick theirs; this region takes one each of the nine named archetypes.

| # | Leader | Archetype | Plan | Win condition | Counter the player must find | Trial that teaches it |
|---|---|---|---|---|---|---|
| 1 | Marta Kessel, Foundry Hall (metal) | **Entry hazards** | Her lead lays Jagged Ground; her metal walls raise Defence, put up Barrier and heal, so every switch and every replacement bleeds; her physical walls have soft special sides. | Hazard chip plus walls that outlast careless attacks. | Lead with your best answer and do not switch needlessly; hit the walls' soft side with special attacks; airborne Kindrels and the Warden's perk ignore caltrops. | **Environmental rule + lesson.** The forge floor is "struck first": the steward explains caltrops; the quiz asks which Kindrel takes no caltrops damage (an airborne one). The prize is a Kite Feather (the holder floats). Juniors: Pim lays caltrops, Hanne walls up, Joska hits physically into Barrier. |
| 2 | Ilian Voss, Canal Hall (electric) | **Speed control** | Paralysis (Numbing Pulse) from the lead, Quicksand Trap, Swarm Signal and priority Jolt Dash; all five electric. | Move first every turn and never let the player act. | Terra Kindrels that ignore Electric (a prepared player brings them); Recover (Call) for paralysis; priority of your own. | **Lesson + quiz.** The lamp steward asks what to bring to an all-electric hall (terra). Juniors preview paralysis, Quicksand Trap and priority. |
| 3 | Dorota Fenk, Quarry Hall (poison) | **Stall / status** | Venom Dose, Hold Fast, heals (Steady Breath, Purge Draught), Goad to stop your set-up, Foul Mist. | The player's stamina and HP run out while she heals. | Metal and poison Kindrels shrug off poison; Recover cures; set-up and big hits beat passive healing; do not attack into Hold Fast twice; save stamina. | **Lesson + puzzle.** The chemist's assistant asks which of three Kindrels poison cannot touch (metal). Prize: Remedy items. Juniors: Liesl venoms, Radomir guards and heals, Bettina goads. |
| 4 | Hannes Pflug, Grainhold Hall (fighting) | **Set-up sweeper** | Leads slow and weaken; the ace stacks Iron Stance / Battle Cry behind them and heals with Second Wind. | One boosted sweeper cleans the team. | Hit the ace on its set-up turns; lower its Attack (Stare Down, Elder Gaze, Gentle Glow); burn it; Goad it; Disrupt (Call). | **Lesson + quiz.** The foreman's hand: "a Kindrel braces twice; what now?" (hit it now, or lower its Attack). Juniors each show one set-up move. |
| 5 | Sabin Graue, Old Quarter Hall (dark) | **Pivoting** | Withdraw (Tactician, enhanced) and free switches to a Kindrel that resists the predicted attack; Cheap Shot and Goad punish. | The player's predictable strongest move always lands on a resist. | Analyse (Call) to read the team; coverage that hits most of it; do not always click the strongest move; fighting and light hit dark. | **Puzzle.** The cipher clerk shows three moves and asks which one a switch cannot dodge (a move good against the whole team). Juniors switch more each time. |
| 6 | Odile and Breck Marrow, Portwatch Hall (doubles) | **Doubles synergy** | One partner guards (Hold Fast) or sets Rain / Following Wind while the other strikes; spread attacks; Coordinate combos. | Two-on-one every turn. | Focus fire on the support first; your own spread moves; guard on their nuke turn; Brace. | **Mini-battle.** The juniors are a pair each and model one half of the plan; the harbour pilot's quiz asks which target to hit first (the one setting up). |
| 7 | Aurel Brand, Timberfall Hall (fire, endurance) | **Weather (sun)** | Sun Call boosts fire ×1.5 and halves water; Kindle stacks; burns; four kilns back to back first. | Sun-boosted fire through a team that thinks water is the answer. | Change the sky (Rain Chant, Sand Call, Snow Song); rock and terra hits that sun does not weaken; wait out five turns; ration stamina through the gauntlet. | **Environmental rule + quiz.** The ash warden asks what water does in sun (it is halved). The kilns before him are the endurance run. |
| — | Idris Kael, Citadel (faction leader) | **Call-driven** | Brace on the turn you swing, Disrupt your expensive moves, Rally his ace, Withdraw away from bad matchups; disruptor weights. | He spends CP where it matters and you waste your turns. | Watch his CP (each Call costs it); bait Brace with a cheap move, then hit; use your own Calls; Analyse. | Story battle; taught by the bunker and tower battles before it (Calls in doubles). |
| — | Konstanze Stahl, champion | **Combo-driven** | Every member's moves form a recipe (status opener + payoff, or a setup + strike), with Focus and Coordinate enhanced. | Combos land at full power, two moves in one turn. | Combos cost the sum of both moves' stamina: Disrupt (+20) and stamina pressure make them unaffordable; Hold Fast on the combo turn; status the combo holder. | The championship; every hall lesson applies. |

## Update after LEADERS-CORE milestones 1–5 (2026-12-09)

- Every leader carries LEADERS-CORE's `TrainerPlan` (`trainers/plans.ts`, `leaderPlan(id)`): archetype, lead, win condition, key moves, switch rule, key Calls and combos, counter.
- Measured with LEADERS-CORE's harness and the integrator's convention (party 8; masher on a random team; tier 4 on a counter-picked team; hall 1 at 50/80). Kessel, Voss, Fenk, Pflug, Marrow and Brand were retuned for it; see STATUS.md.
- Voss's team is all electric now: his air/bug wind-setter hid terra, the answer to Electric, from the type counter-pick.
- Hall juniors were re-cast as three-Kindrel teams with plan tags that preview one piece of their master's plan (SKILL-AUDIT problem 9); 38 route trainers carry light plan tags (problem 1).

## Implementation steps

1. `trainers/halls.ts`, `factions.ts` (Kael only), `championship.ts` (Stahl only): authored `moves`, `heldItem`, order, profile and class. Juniors each show one piece of their master's plan.
2. `tests/sim/regions/iron-capital/leader-plans.test.ts`: every authored move is learned by the member's form at its level at k = 6; the nine archetypes are distinct.
3. `world/hall-trials.ts`: one trial steward per hall (lesson, quiz, prize), registered from `world/scripts.ts` with one `export *` line; the steward object goes into each hall area.
4. Sims: masher ≤ 25%, smart ≥ 70% per leader; champion8 and the region tests stay green.
5. When LEADERS-CORE's `TrainerPlan` contract lands, add a plan to each leader from the table above.
