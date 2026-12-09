# LEADERS-tidewater: a game plan for every Tidewater leader

Track LEADERS-tidewater, branch `claude/leaders-tidewater`, base `main` 9e8795e. Owner decision 2026-12-09 ("1+2"): the game is skill-based; every hall master, faction leader and regional champion has a distinct game plan, each hall's trial teaches the counter, and the player wins by understanding, not by bigger numbers or grinding.

## Constraints found in the code (they shape every plan below)

| Fact | Where | Consequence |
|---|---|---|
| Tidewater is played first (k = 0) in every harness; it can be entered at k = 0–4 | `REGION_BY_K`, band table | Plans are designed and measured at k = 0, levels 7–37 |
| Hall masters at k = 0 Normal are built at **kit tier 2**: authored moves and the basic Calls (Rally, Recover); **no held items** (kit 3) and no combos (kit 4) | `ROLE_SCALING`, `KIT_UNLOCK` | The plan lives in the moveset, the species and the order; held items only from Hard or k ≥ 1 |
| Hall masters play at AI tier 2, the lieutenant at 2, the champion at 3; hall 1 is capped at tier 1, three Kindrels and ×0.9 levels at k = 0 Casual/Normal (curve1, owner follow-up) | `aiTierFor`, `isFirstLeg` | Hall 1's plan must survive being cut to three |
| **Legality:** I hold leaders to the player's own rule: a move the form learns by its k = 0 level, or one a manual could teach it then (move tag in `teachable`, level ≥ the tier's first level: I 1, II 15, III 45) | `teachProblem` | At levels 7–37 the toolkit is: attack and special-attack raises (Battle Cry, Kindle), speed raises (Burnish), Guard (Hold Fast, from level 15 by manual), attack, special-attack, speed, special-defence and accuracy drops, chance statuses (poison 20–30%, burn and paralysis 10%), and one weather (Gale, the cirrip line). **Rain, snow, sun, sand, entry hazards and healing moves all arrive at level 45+**, so no Tidewater leader can use them at k = 0 without breaking the rule |
| Authored moves replace the whole loadout at every k (no level filter) | `npcMoves` | A k = 0-legal moveset stays the same at k = 1–4, where the provider would pick stronger attacks. Reported to LEADERS-CORE as a contract proposal (below) |
| The AI rarely uses terrain, hazards, defensive raises or Following Wind (< 1% of battles) | `npcStatusUse`, search payoffs | Plans lean on what today's AI does play: stat drops, Guard, set-up, status, switching |

## How "big numbers" was measured

`tests/sim/regions/tidewater/skillgap.ts` (this track's harness, until LEADERS-CORE's lands). Three players face each leader, built exactly as the game builds it, with eight Kindrels from the region's families at the leader's own band position:

- **masher:** each turn the move with the highest expected damage (power × own-type bonus × type matchup × accuracy × matching attack stat); never switches, never uses a Call or an item. It reads types, so it is a "bigger numbers" player, not a button presser.
- **expert:** AI tier 3. **smart:** AI tier 4 (Master).

## Today's leaders (k = 0 Normal, 40 runs each)

| Leader | Today's team | What it really does | masher | expert | smart |
|---|---|---|---:|---:|---:|
| Nell Garrow, Stiltmoor | bullfry, boughkin, bobspin, nookfern | Provider moves (two 40-power attacks and a filler); cut to 3 at level 5–7. No plan. | 100% | 100% | 100% |
| Vane twins, Upriver Mill (doubles) | charlug, bullfry, cirrip, bilgewig | Four random-ish attackers; doubles in name only | 50% | 60% | 65% |
| Jory Pask, Lantern Market | cymbolt, tanglevolt, tinselstilt, revspool, cablebarb | Electric mono-type, members stepped down 1–3 levels below the ace. Type identity, no plan. | 40% | 70% | 65% |
| Hesper Quayle, Saltreach | bowscythe, chimarrow, coronarch, brookripple, nettlesail | Weak bug/poison species with provider moves; "patience" in the text only | 80% | 100% | 100% |
| Tobin Kerrow, Headwater | jamlodge, firnlammer, cindrime, crystatic, chillipede, icenettle | Ice attackers; one Guard by chance | 55% | 70% | 75% |
| Sable Wickett, Cinderfen | oastcrown, ignaugur, brewstrider, ruckblaze, bonflare, boilhorn | Fire attackers; "wears you down" in the text only | 75% | 95% | 100% |
| Bram Teague (lieutenant) | tarwarden, nimbstorm, coronarch, langrampart, nacrestone, boughsage | Disruptor profile on plain attackers | 65% | 85% | 95% |
| Mariel Sallow, champion | boughsage, bowreaper, brazlantern, bullarcher, brawlhammer, bellowmaw | One of each delta type, held charms, tier 3. Pure numbers: it beats everyone. | 5% | 25% | 35% |

Verdict: every leader today is "big numbers or nothing". Halls 1, 4 and 6 lose to anyone; the champion beats everyone; no hall rewards a different way of playing.

## The plans

Each hall uses a different archetype from the owner's list; no two share one. Hall trainers build up to the master's plan: the first shows one piece, the second another, the third combines them.

| # | Leader | Archetype | Plan and win condition | Counter the player must find | Trial |
|---|---|---|---|---|---|
| 1 | Nell Garrow, Stiltmoor (water, grass) | **Speed control** ("the tide pulls you under") | Tide Pull and Sticky Sap lower your speed; Burnish raises hers; once she moves first she trades hits on her terms | Stat drops end when the Kindrel leaves the field: switch out a slowed Kindrel, or lead with one that wins without moving first | **Tide gauge** (NPC lesson plus a mini-battle): Osk explains that a switch washes stat drops away; Lio slows you with Tide Pull to practise it |
| 2 | Ines and Clemence Vane, Upriver Mill (doubles) | **Doubles synergy** ("one lowers, one hits") | One twin's Kindrel lowers your attack and speed (Gentle Glow, Tide Pull, Stare Down, Silk Snare) while the other's raises itself and hits | Knock out the support Kindrel first; spread your two attacks deliberately instead of both on the nearest foe | **Millrace** (choice puzzle and a doubles mini-battle): Sorrel asks which of two foes to hit first; Rook and Wick are a support-and-striker pair |
| 3 | Jory Pask, Lantern Market (electric) | **Pivoting** ("the barges move") | Counter-specialist profile: switches into the Kindrel that resists your last attack, Static Hum lowers special defence, fast electric hitters punish a slow answer | Don't chase the switch: hit with neutral coverage, use Analyse, keep a Terra Kindrel for the electric hits | **Barge board** (puzzle): Dory shows three incoming Kindrels; the player picks the answer that is good against both the lead and its switch-in |
| 4 | Hesper Quayle, Saltreach (bug, poison) | **Stall and status** ("salt takes a season") | Venom Prick and Bile Spit poison; Hold Fast guards the turn your big hit lands; Foul Mist and Silk Snare slow you; poison does the rest | Recover clears poison, Rally refills stamina wasted into a guard; vary your attacks so a guard does not eat the big one | **Salt pans** (NPC lesson with a gift): Adeline explains the Recover Call and hands over a Remedy Tonic; Cobb poisons you to practise |
| 5 | Tobin Kerrow, Headwater (ice) | **Defensive wall** ("the weir holds") | Every Kindrel guards (Hold Fast) and lowers your attack or speed (Stare Down, Biting Chill); it wins when you run out of stamina hitting a guard | Patience and stamina: never spend a powerful move into a likely guard twice, Rally, switch to reset the attack drops | **Weir sluice** (environmental rule in a mini-battle): Anselm only guards and lowers; the lesson is pacing your stamina |
| 6 | Sable Wickett, Cinderfen (fire) | **Set-up sweeper behind a screen** ("slow boil") | The first Kindrels lower your attack and accuracy (Gentle Glow, Ash Cloud, Dim Thoughts) and guard; Ruckblaze then raises its attack with Battle Cry and sweeps | Pressure the set-up Kindrel the turn it boosts; switch out of the drops; keep a fast hitter for the boosted sweeper | **Steam valve** (NPC lesson and mini-battle): Sloane explains "hit the one who is getting stronger"; Marten raises itself for you to punish |
| F | Bram Teague, Order lieutenant | **Disruption** ("the delta way") | Accuracy drops (Buffeting Wind), poison, slowing, Guard; at kit 4+ (k ≥ 2) the Disrupt Call | Switch to reset accuracy, Focus (from the Calls the player has), attack the Kindrel doing the disrupting first | Story battle; the catacomb flood run before it uses the same disruption in small doses |
| C | Mariel Sallow, champion | **Combo- and Call-driven exam** ("the whole delta") | Each member plays one hall's plan (speed, support, pivot, poison, guard, set-up); at kit 6 she has every Call, held charms and predefined combos | Everything the halls taught, recognised member by member | The championship itself |

Weather and entry hazards are not Tidewater archetypes: at k = 0 levels the only legal weather is Gale (one family) and no hazard is legal. Other regions, whose leaders sit higher in the band, are better homes for them.

## Targets and how they are checked

- masher ≤ 25% against each leader at band level; smart (tier 4) ≥ 70%; the expert's hall rate stays where curve1 put it (87–100% within two tries, i.e. ≥ 64% per try).
- `tests/sim/balance/champion8.test.ts` and the region tests keep passing.
- **Known conflict, hall 1:** curve1 (owner follow-up) makes the first hall at k = 0 Normal beatable by a naive first-time player (tier-1 AI, three Kindrels, ×0.9 levels). That rule wins: the masher target for Garrow is measured on Hard, where the ease does not apply.

## Proposal for LEADERS-CORE (TrainerPlan contract)

- **Level-legal authored moves:** keep each authored move only when the member could know it at its built level (learned, or teachable by the manual rule), and fill the rest from the provider. Then a plan can list just its plan moves, and the same data works at k = 0–4. Today a k = 0-legal moveset freezes the leader's attacks at 40–55 power when Tidewater is entered at k = 3–4.
