# Ability balance across eight regions, 13 December 2026

Normal became easier for teams built to counter each opponent, especially in Starwell. Teams kept together across a region had fewer Normal wins. Master did not become easier overall. A blanket increase would put more pressure on teams already struggling in the advanced regions.

## What changed

The owner requested a balance pass under the existing difficulty and fair-play rules in §20. Three trainers changed. All use the existing move legality checks, level bands and trainer plans. The battle engine, AI, available information, items, party sizes, random rolls and test thresholds are unchanged.

- Celestine puts Lampip second and Jemscope fifth. The healer can absorb pressure earlier. Adding Hold Fast instead dropped the existing prepared-player test to 3 wins out of 8, below its 70% target, so that change was discarded.
- Soraya prioritises Thought Lance where learned, giving special attackers coverage against Fighting types.
- Ragna replaces Blight Pulse with Breaker Slam on Kerafrill’s line. Keraplume has 101 Attack and 55 Special Attack. It keeps Corroding Claw and Venom Dose for its Poison role.

## How to read the results

Each cell gives player wins before the family update → after the update → after tuning. The first comparison includes the three trainer edits shipped with the ability update. It measures the release as played. The pre-update battle code and trainers came from 1490e29c, the family update from 5801083b. The local-team comparison uses 52f1d175 starter choices in all three runs. The prepared comparison retains unchanged encounters and reruns all changed opponents on each mode.

The simulation used the balance team's battle builder, campaign trainer definitions and actual difficulty settings. It sampled the first, lower-middle and last hall plus an isolated champion fight in each region, using the order below. Each fight starts fresh. The player uses story-role moves and levels at the hall’s upper position or the championship player position. The script alternates sides, uses the same seed for each matched comparison and applies Terrace trial weather where defined. It assumes clear weather elsewhere.

### Prepared teams

32 fights per region per mode, 256 per mode. Seeds 20261212 through 20261219 split evenly between tier 4 and tier 2 player decision-making. Teams favour type matchups against the Normal roster and stay fixed across modes. Standard regions use 4, 6, 8 and 8 members. Advanced regions use 8 at every checkpoint. Four of the final 1,024 fights reached the turn limit and used the engine’s decision.

| Region | Casual | Normal | Hard | Master |
| --- | --- | --- | --- | --- |
| Tidewater | 32 → 32 → 32 | 32 → 32 → 32 | 20 → 19 → 19 | 15 → 16 → 16 |
| Terrace | 32 → 32 → 32 | 32 → 32 → 32 | 13 → 11 → 11 | 1 → 4 → 4 |
| Starwell | 31 → 29 → 30 | 18 → 26 → 25 | 6 → 6 → 5 | 1 → 4 → 2 |
| Fjord | 23 → 26 → 24 | 19 → 22 → 19 | 5 → 4 → 4 | 1 → 1 → 1 |
| Canopy | 22 → 26 → 26 | 20 → 24 → 24 | 10 → 8 → 8 | 3 → 2 → 2 |
| Sky Shelf | 28 → 28 → 28 | 23 → 22 → 22 | 7 → 5 → 5 | 6 → 4 → 4 |
| Iron Capital | 24 → 24 → 24 | 20 → 24 → 24 | 17 → 18 → 18 | 3 → 1 → 1 |
| First Wilds | 20 → 22 → 22 | 20 → 23 → 23 | 9 → 14 → 14 | 9 → 6 → 6 |
| Total | 212 → 219 → 218 | 184 → 205 → 201 | 87 → 85 → 84 | 39 → 38 → 36 |

### Teams kept together

8 fights per region per mode, 64 per mode. The tier 2 player chooses a starter and adds local nonlegendary families without consulting the opposing team. Seeds 20261212 and 20261213 keep recruits and evolution paths across checkpoints. Habitat level bands approximate availability. Evolution is limited by stage and level, with conditional branches excluded. This smaller sample uses 4, 6, 8 and 8 members even against full advanced teams. That puts the early advanced player at a disadvantage. These simulations cannot estimate a human campaign completion rate.

| Region | Casual | Normal | Hard | Master |
| --- | --- | --- | --- | --- |
| Tidewater | 4 → 4 → 4 | 5 → 4 → 4 | 2 → 3 → 3 | 2 → 2 → 2 |
| Terrace | 7 → 7 → 7 | 6 → 5 → 5 | 2 → 1 → 1 | 1 → 1 → 1 |
| Starwell | 7 → 7 → 7 | 6 → 6 → 7 | 1 → 1 → 3 | 1 → 0 → 0 |
| Fjord | 4 → 5 → 5 | 4 → 4 → 4 | 0 → 1 → 1 | 0 → 0 → 0 |
| Canopy | 6 → 7 → 7 | 6 → 4 → 4 | 1 → 1 → 1 | 1 → 1 → 1 |
| Sky Shelf | 0 → 1 → 1 | 1 → 0 → 0 | 0 → 1 → 1 | 1 → 0 → 0 |
| Iron Capital | 2 → 1 → 1 | 2 → 1 → 1 | 2 → 0 → 0 | 0 → 0 → 0 |
| First Wilds | 0 → 0 → 0 | 1 → 0 → 0 | 0 → 1 → 1 | 0 → 0 → 0 |
| Total | 30 → 32 → 32 | 31 → 24 → 25 | 8 → 9 → 11 | 6 → 4 → 4 |

### Additional checks on the largest Normal and Master changes

Each row combines the original eight prepared trials with 24 more seeds, 20261300 through 20261323. These trials helped select the changes and are not independent predictions.

| Encounter | Mode | Before | Family update | Tuned |
| --- | --- | ---: | ---: | ---: |
| Starwell last hall | Normal | 9 | 20 | 17 |
| Starwell champion | Master | 3 | 14 | 7 |
| Fjord champion | Normal | 11 | 19 | 15 |
| Canopy Highbough | Normal | 11 | 20 | 20 |

At Highbough the tier 2 player won 6 of 16 and tier 4 won 14 of 16 after the update. The tested move changes held or increased player wins. Keeping the existing plan preserves the payoff for preparation. Normal remains easier for prepared players overall, while the smaller local-team sample gives no basis for increasing difficulty across the board.
