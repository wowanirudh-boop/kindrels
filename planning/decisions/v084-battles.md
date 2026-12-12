# v0.84 battle audit

This audit samples the working tree based on `995aff98` after the v0.84 trainer fairness edits, including removal of Master-only automatic held items, starting command points and injected Calls. It changes no gameplay.

## Scope

- The main matrix covers eight regions, four difficulties and four campaign points: the first hall, the middle hall, the last hall and the regional champion. The middle hall is the earlier of the central two in regions with an even hall count. Each matchup uses seeds `20261212` and `20261213` with player sides swapped between seeds.
- Each seed plays three fights. **Attack** picks its best affordable damaging move and rests when it cannot attack. **Strategy** uses the tier-4 AI on the identical roster. **Prepared** uses that AI on a team chosen by type matchup against the opponent. All three face the same opponent and start at full HP. Strategy changes the decisions made in battle. Prepared adds a team-selection advantage.
- Each region is played at its position in the balance harness's standard order: Tidewater, Terrace, Starwell, Fjord, Canopy, Sky Shelf, Iron Capital and First Wilds. Player parties have four members at the first hall, six at the middle hall and eight thereafter. The player is built at the hall's upper band position or the championship's 900 position, with Normal level scaling on every difficulty. Hall parties use eligible local forms. Champion parties draw from the regions visited so far. Both use the players' story stage.
- Opponents use the campaign's teams, difficulty scaling, sizes, kits, classes and plans. The battles use the hall or championship rules, the authored format, the opponent's built item bag and one Mending Salve for the player. Terrace's standing hall weather is included. Other battles start in clear weather.
- The Hard and Master first-hall control repeats the same seeds with eight player slots. The Hard and Master champion follow-up adds seeds `20261214` and `20261215`, giving four fights per champion and player approach. The main 768 fights and the two 96-fight follow-ups are reported separately.

## Reproduce

Run from the repository root. The runner prints one JSON record per battle, with opponent and player form IDs, result, turns, level ranges, first-turn faints and direct full-HP knockouts. Pass region positions 0–7 after the filename to run disjoint batches.

```powershell
node tools/balance/v084-battles.mjs > "$env:TEMP/v084-main.jsonl"
node tools/balance/v084-battles.mjs --phase=early --difficulty=hard --difficulty=master --early-size=8 > "$env:TEMP/v084-early-eight.jsonl"
node tools/balance/v084-battles.mjs --phase=champion --difficulty=hard --difficulty=master --seed=20261214 --seed=20261215 > "$env:TEMP/v084-champions.jsonl"
```

The two seeds per cell make this a screening audit. Players' rosters are generated for each battle, with no starter lock, travel, XP budget, inventory economy or HP and stamina carried from earlier rounds. The type picker evaluates elements for the forms actually used, with no search over move coverage, held items or lead ordering. Consequently a result identifies a matchup to inspect with campaign saves. It does not establish a player win rate or prove that a matchup is unbeatable.

## Main results

All 768 fights completed without simulation errors, draws or turn-limit endings. Attack won **50 of 256**, Strategy won **90 of 256**, and Prepared won **131 of 256**. On the same rosters, strategy turned 42 losses into wins and two wins into losses. Adding type preparation on top of strategy turned 52 losses into wins and 11 wins into losses.

Wins out of 16 for each stage, difficulty and approach:

| Difficulty | Stage | Attack | Strategy | Prepared |
| --- | --- | ---: | ---: | ---: |
| Casual | Early | 10 | 10 | 12 |
| Casual | Mid | 4 | 7 | 10 |
| Casual | Late | 6 | 9 | 15 |
| Casual | Champion | 4 | 10 | 11 |
| Normal | Early | 9 | 10 | 11 |
| Normal | Mid | 3 | 6 | 10 |
| Normal | Late | 3 | 8 | 15 |
| Normal | Champion | 4 | 10 | 10 |
| Hard | Early | 1 | 1 | 2 |
| Hard | Mid | 0 | 1 | 2 |
| Hard | Late | 2 | 3 | 9 |
| Hard | Champion | 2 | 6 | 10 |
| Master | Early | 0 | 0 | 0 |
| Master | Mid | 0 | 0 | 0 |
| Master | Late | 1 | 2 | 6 |
| Master | Champion | 1 | 7 | 8 |

Prepared wins out of two per region, stage and difficulty. Each cell lists Casual / Normal / Hard / Master:

| Region | Early | Mid | Late | Champion |
| --- | --- | --- | --- | --- |
| Tidewater | 2 / 2 / 2 / 0 | 2 / 2 / 1 / 0 | 2 / 2 / 2 / 2 | 2 / 2 / 2 / 2 |
| Terrace | 2 / 2 / 0 / 0 | 2 / 2 / 0 / 0 | 2 / 2 / 2 / 0 | 2 / 2 / 2 / 1 |
| Starwell | 2 / 2 / 0 / 0 | 2 / 2 / 0 / 0 | 2 / 2 / 0 / 0 | 2 / 2 / 1 / 1 |
| Fjord | 2 / 2 / 0 / 0 | 2 / 2 / 1 / 0 | 2 / 2 / 0 / 0 | 1 / 1 / 0 / 0 |
| Canopy | 2 / 2 / 0 / 0 | 0 / 0 / 0 / 0 | 2 / 2 / 1 / 1 | 2 / 1 / 2 / 2 |
| Sky Shelf | 1 / 1 / 0 / 0 | 2 / 1 / 0 / 0 | 2 / 2 / 0 / 0 | 2 / 2 / 2 / 2 |
| Iron Capital | 1 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | 1 / 1 / 2 / 1 | 0 / 0 / 1 / 0 |
| First Wilds | 0 / 0 / 0 / 0 | 0 / 1 / 0 / 0 | 2 / 2 / 2 / 2 | 0 / 0 / 0 / 0 |

## Follow-up results

All 192 follow-up fights completed without simulation errors. With eight player slots at the first hall, Hard Prepared wins rose from 2/16 to 6/16. The extra wins came in Terrace and First Wilds. Hard Attack and Strategy stayed at 1/16 each. On Master, Attack rose from 0/16 to 1/16, while Strategy and Prepared both stayed at 0/16. All Master first-hall opponents fielded eight Kindrels, so the full-party result still warrants a closer look at the combined level, stage and kit advantages.

Hard and Master champion wins out of four. Each cell lists Attack / Strategy / Prepared:

| Region | Hard | Master |
| --- | --- | --- |
| Tidewater | 4 / 4 / 4 | 3 / 4 / 4 |
| Terrace | 0 / 3 / 3 | 0 / 2 / 1 |
| Starwell | 0 / 1 / 3 | 0 / 0 / 1 |
| Fjord | 0 / 0 / 0 | 0 / 0 / 0 |
| Canopy | 0 / 1 / 4 | 0 / 1 / 4 |
| Sky Shelf | 0 / 3 / 4 | 0 / 3 / 4 |
| Iron Capital | 0 / 1 / 3 | 0 / 1 / 0 |
| First Wilds | 0 / 1 / 0 | 0 / 0 / 0 |

## Sudden knockouts

In the main matrix, a player Kindrel fainted in the first turn of 119 battles. The opponent suffered a first-turn faint in 65. The event log identified 585 full-HP direct knockouts against the player across 324 battles, and 322 against the opponent across 201 battles. Of the direct knockouts, 47 against the player and 24 against the opponent happened in the first turn.

A direct knockout is one damage event that removes the target's entire starting HP. That includes a combo when the engine emits one damage event. The count excludes multi-hit KOs that require separate damage events, residual damage and prior chip. A first-turn faint can include any of those.

Hard and Master accounted for 451 of the 585 direct knockouts against the player. Eighty-two of the 585 were neutral or resisted and noncritical. The most repeated opening examples were Imre's Furnace Breath in First Wilds (eight), Starwell's champion using Calm Focus with Nebula Ray (six), Kessel's Fault Line (six), and Orla's Nebula Ray (five). Seren produced the most player direct knockouts overall (46), followed by Ragna (42) and Orla (37).

## Recommended checks

1. Replay Ragna and Seren first with real campaign saves, two differently prepared rosters and deliberate lead choices. Ragna won all 24 Hard and Master trials across the three approaches. Seren beat every prepared roster, including both Casual and both Normal runs. The First Wilds prepared rosters won both last-hall seeds on every difficulty before losing both champion seeds. Stahl also merits a check on Master after the prepared team went 3/4 on Hard and 0/4 on Master.
2. Test the Master opener at each region's actual entry levels and available evolution stages. The game allows eight player slots and the eight-member control still returned no prepared wins. For example, the Sky Shelf sample's prepared roster topped out at level 207 against an opposing ace at 227–228. Check how often a campaign player reaches that level and whether the game makes the expected preparation clear. On Normal, check Imre, Kessel, Vesna Calloway at Highbough, and the Fighting hall's Pflug. Prepared won zero of two attempts in each matchup.
3. Inspect the recurrent opening knockouts before retuning damage. Start with Imre, Kessel, Orla and Starwell's champion. Trace type advantage, level gap, critical hits, combo effects and whether the losing side acted before fainting in replays. The single-event counts establish where to look. They do not establish that a move is too strong across other opponents.

Confidence is high in the counts for these fixed inputs and lower in any claim about ordinary player win rates. None of these results alone supplies a balance target or a basis for blanket stat changes.

## Champion preparation follow-up

The standard championship simulation still builds the player at band position 900. The follow-up moved each of the player's eight members to the lead slot in turn, retaining their built levels, moves and the order of the other seven. It kept the actual Hard and Master opponent scaling. The varied roster picker prioritises by type matchup against individual opponents and penalises repeating the same types. The optional hazard kit equips Shard Scatter or Jagged Ground only when the chosen lead learned it by its level, with the player AI instructed to use hazards. These are reproducible player-side trials, not measurements of campaign win rates.

| Champion and roster | Hard | Master | Winning examples |
| --- | ---: | ---: | --- |
| Ragna, original prepared roster | 0/16 | 2/16 | Brewstrider and Bladehawker on Master, seed 20261212 |
| Ragna, varied roster | 3/16 | 2/16 | Glarestride on Hard, seed 20261212. Hopleaf on both difficulties, seed 20261213. |
| Stahl, original prepared roster | 21/32 | 12/32 | Brazlantern on Hard and Pyrescythe on Master. Pyrescythe won in seeds 20261212, 20261213 and 20261214. |
| Seren, original prepared roster | 0/16 | 0/16 | All eight lead slots checked at both seeds. |
| Seren, varied roster | 0/16 | 0/16 | All eight lead slots checked at both seeds. |
| Seren, hazard kits across both rosters | 0/32 | 0/32 | Leads that cannot equip either hazard repeat the baseline. |

The Ragna and Seren rows use seeds 20261212–20261213. Stahl uses all four seeds from 20261212–20261215. A separate Seren sensitivity check moved Oakshoot, Wardnub or Wickwing to the opponent's lead without changing levels, moves or other plan choices. Across four selected player leads, both difficulties and both seeds, each possible opponent opener returned zero wins in 16 attempts.

At the top of the First Wilds level band (player levels 373–390), Seren's Hard fight produced one win in 32 trials across the original and varied hazard-enabled rosters. Bloomjelly led the varied roster on seed 20261212 and the team won in 48 turns. Bloomjelly had neither of the tested hazards equipped in that win. The equivalent Master trials returned 0/32. These results give a viable Hard setup and a reason to prioritise a real-save Master trial. They provide no supported adjustment to Seren's lead or strategy, so no champion data or difficulty rules changed.

To reproduce the standard lead sweep in PowerShell:

```powershell
$leads = 0..7 | ForEach-Object { "--lead=$_" }
node tools/balance/v084-battles.mjs 3 6 7 --phase=champion --difficulty=hard --difficulty=master --mode=prepared @leads
node tools/balance/v084-battles.mjs 3 --phase=champion --difficulty=hard --difficulty=master --mode=prepared --diverse @leads
node tools/balance/v084-battles.mjs 6 --phase=champion --difficulty=hard --difficulty=master --mode=prepared --seed=20261214 --seed=20261215 @leads
```

For Seren at region position 7, add `--diverse` for the varied roster, `--hazard-kit` for the prepared hazard kit, and `--foe-lead=oakshoot`, `--foe-lead=wardnub` or `--foe-lead=wickwing` for the opponent order probes. The order probes used the varied hazard roster and player lead slots 0, 1, 3 and 6. Add `--champion-position=1000` with `--hazard-kit` for the top-band trials.
