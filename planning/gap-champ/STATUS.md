# gap-champ — STATUS (track CHAMP)

Branch `claude/gap-champ`, from `claude/integ-w28`. GDD §3 (v0.49), §5 (v0.8, v0.9, v0.10, v0.51, v0.56), §6 (v0.8, v0.20, v0.56), §23 (v0.46).

## Done

| # | Gap | What changed |
|---|---|---|
| 1 | Rivals in regional championships (§5 v0.9) | `ensureChampionship` feeds the five story rivals (`rivalEntrantsFor`, their real careers) into `generateEntrants`. The engine's `finalStageRivals`/`buildFinalOrder` then put the top-three rivals (else the best placed) before or after the champion by a simulated rival-vs-champion match. |
| 2 | Separate checkpoints (§5 v0.51) | `engine/competition/championship.ts`: every final-stage battle is a checkpoint. A loss restarts only the lost battle (`finalCheckpoint`, a new optional field, read as 0 in older saves); the champion or a rival already beaten is never fought again. The registrar's line now says so. |
| 3 | Endurance stages (§5 v0.10, v0.56) | **Leaving forfeits the run** (`forfeitStage`): "Leave for now" between two endurance battles warns first, then puts the High Council back to seat 1 (or the final stage back to its checkpoint, the next battle). The same happens when the game was closed mid-run (on the next talk), and when the party is healed at a mending house or healer while a run is open (`forfeitOpenRuns`). Between battles the registrar offers **"Heal with items"** (bag healing, v0.56); free recovery stays only at a stage start or restart. The Team and Kindrel screens get the real championship context (`championshipShellCtx`), so the locks show if a run is ever open. |
| 4 | Rival growth (§6 v0.8, v0.20) | New `src/game/competition/rivalCareer.ts`. The story rivals become `RivalDef`s (signature team as starting roster, own region order); the `rivals` slice is seeded on first use. Careers step at milestones derived from the save (region entered, each crest, a won championship, with every rival's finish) and applied in order, once (`syncRivalCareers`). A crest also gives one journey battle's expertise against a type of the rival's current region. Story rival battles field the career roster (lead, then the rest with the newest catch, same size and band offsets as authored) and the career's uids, capture regions, talents and expertise; levels stay the band's. After any battle with a rival, `applyPlayerBattle` stores what it learned and its record against the player. The World Arena uses the real careers (`endgameRivals` syncs; placeholders kept only as `placeholderRivalDefs`). |
| 5 | Lifetime records (§23 v0.46) | A won title is written with `recordChampionship` into every Kindrel of the winning (locked) team, once per title. New optional `History.movesMastered` (contract, codec position 9, left out when absent so older records round-trip), filled by `applyBattle` when a move reaches mastery rank 5; shown on the Kindrel record page ("Moves mastered"). |
| 6 | Team presets (§3 v0.49) | New `presets` save slice (additive, `PRESETS_MAX` 8 per kind); the menu's Team screen shows the expedition and championship preset tabs and writes back to the save. `loadPreset` caps at the host's party size, not the design constant. Locked inside an endurance stage (existing `partyLock`). |

## v4.1 (retuned on `claude/integ-w31`, all gap tracks combined)

On `integ-w31` the pin test failed with a mean of 0.667. **What moved it:** every regional champion Kindrel now carries two combos (track COMBOS: NPC combo kits from `KIT_UNLOCK.predefinedCombos`, and champions are at kit tier 9; at v4 they had none). Champions also field their class perks (CLASS v3). I checked this by building the champions on the merged code (canopy k4: `combos=2` on all eight Kindrels, class beastmaster, kit 9). I did not isolate the two causes from each other. On the combined code the v4 values (250 per rank, floor 300) gave a band-top expert mean of 0.71, strategist 0.64 and band-middle expert 0.075.

**Retune (same levers, same targets, test not widened):** (a) members 7–8 were already held at the floor, so a lower offset changes nothing while the floor holds. (b) The spread went from 250 to **550 per rank** and the floor from 300 to **250**. Tried at 30 battles: 500/250 gave strategist 0.696, just short; 600/250 and 500/200 met the targets; 550/250 is the middle choice. (c) is unused. The CI pin passes at 550/250 (its 24-battle sample read 0.83 at 600/250, so 600 was not shipped).

**What the champions look like now** (canopy, every region alike): k0 37, 17, 11, 11, 11, 11, 11, 11; k4 205, 171, 161 and then 161 for the rest; k7 384, 342, 330 and then 330. The ace is unchanged (P6). The rest drop further than in v4, and the integrator's ruling on this trade-off (v4 note) still applies.

| Party position | Persona | Six, v4 base (before) | v4 values on integ-w31 | v4.1 (shipped) |
|---|---|---|---|---|
| middle (500) | expert | 0.15 | 0.07 | 0.11 |
| middle (500) | strategist | 0.07 | 0.06 | 0.07 |
| top (1000) | expert | 0.78 | 0.71 | 0.76 |
| top (1000) | strategist | 0.73 | 0.64 | 0.73 |

Per region (30 battles per cell):

| Party position | Persona | k | Region | v4 values on integ-w31 | v4.1 | Levels v4.1: player ace / champion ace |
|---|---|---|---|---|---|---|
| middle (500) | expert | 0 | tidewater | 0.00 | 0.03 | 21/37 |
| middle (500) | expert | 1 | terrace | 0.00 | 0.00 | 53/72 |
| middle (500) | expert | 2 | starwell | 0.03 | 0.07 | 90/112 |
| middle (500) | expert | 3 | fjord | 0.00 | 0.03 | 130/156 |
| middle (500) | expert | 4 | canopy | 0.00 | 0.00 | 178/205 |
| middle (500) | expert | 5 | sky-shelf | 0.03 | 0.07 | 230/260 |
| middle (500) | expert | 6 | iron-capital | 0.13 | 0.27 | 288/269 |
| middle (500) | expert | 7 | first-wilds | 0.40 | 0.40 | 350/384 |
| middle (500) | strategist | 0 | tidewater | 0.00 | 0.03 | 21/37 |
| middle (500) | strategist | 1 | terrace | 0.00 | 0.00 | 53/72 |
| middle (500) | strategist | 2 | starwell | 0.00 | 0.03 | 90/112 |
| middle (500) | strategist | 3 | fjord | 0.00 | 0.00 | 130/156 |
| middle (500) | strategist | 4 | canopy | 0.00 | 0.00 | 178/205 |
| middle (500) | strategist | 5 | sky-shelf | 0.13 | 0.07 | 230/260 |
| middle (500) | strategist | 6 | iron-capital | 0.10 | 0.13 | 288/269 |
| middle (500) | strategist | 7 | first-wilds | 0.23 | 0.27 | 350/384 |
| top (1000) | expert | 0 | tidewater | 1.00 | 1.00 | 40/37 |
| top (1000) | expert | 1 | terrace | 0.90 | 1.00 | 75/72 |
| top (1000) | expert | 2 | starwell | 1.00 | 1.00 | 115/112 |
| top (1000) | expert | 3 | fjord | 0.97 | 1.00 | 160/156 |
| top (1000) | expert | 4 | canopy | 0.30 | 0.40 | 210/205 |
| top (1000) | expert | 5 | sky-shelf | 0.60 | 0.67 | 265/260 |
| top (1000) | expert | 6 | iron-capital | 0.40 | 0.50 | 325/269 |
| top (1000) | expert | 7 | first-wilds | 0.50 | 0.53 | 390/384 |
| top (1000) | strategist | 0 | tidewater | 1.00 | 1.00 | 40/37 |
| top (1000) | strategist | 1 | terrace | 0.87 | 1.00 | 75/72 |
| top (1000) | strategist | 2 | starwell | 1.00 | 1.00 | 115/112 |
| top (1000) | strategist | 3 | fjord | 0.93 | 1.00 | 160/156 |
| top (1000) | strategist | 4 | canopy | 0.13 | 0.27 | 210/205 |
| top (1000) | strategist | 5 | sky-shelf | 0.40 | 0.50 | 265/260 |
| top (1000) | strategist | 6 | iron-capital | 0.37 | 0.53 | 325/269 |
| top (1000) | strategist | 7 | first-wilds | 0.45 | 0.53 | 390/384 |

**Checks (v4.1), after merging `origin/claude/integ-w31`:**
- **`npm run check`:** typecheck, lint, layers, purity and namescan pass. Tests: 296 files passed, 4422 tests passed, **1 failed**, 1 expected fail, 14 skipped.
- **The failure is not caused by this track:** `tests/sim/story-runtime/endgame-tournament.test.ts` › "a smart player can win a cup with real battles" (Crown Circuit). It fails identically on a clean `origin/claude/integ-w31` (5bdae4bf), with the same 24 finishes `9,5,2,9,4,5,2,9,2,2,2,9,2,2,9,9,9,9,3,4,5,5,9,9`, so it predates this change. It needs the ENDGAME or integrator side.
- **Pin tests:** `tests/sim/balance/champion8.test.ts` and `championTeam.test.ts` pass.
- **E2E:** championship (with the rival checkpoint) and championship screens pass on all three viewports: 20 passed, 7 per-viewport skips.

## v4 (integrator ruling: rebalance the eight)

**Targets (Normal):** band-top champion win rate 0.70–0.80 for expert and strategist; band middle no worse than before (about 0.10–0.15 for the expert). **Met:** expert 0.78 and strategist 0.70 at band top; expert 0.10 at band middle. All are at 30 battles per cell, AI tier unchanged, no stat, learnset or anatomy change.

| Lever | Result |
|---|---|
| a. Members 7–8 lower | Tried offsets −300, −600 and −930 (band floor) at 16 battles: band-top expert 0.48, 0.50, 0.52. It cannot reach 0.70: two extra Kindrels absorb hits even at level 1, and at −930 they *are* level 1 in the first region. Not shipped (`CHAMPION_ADDED_OFFSET` = 0). |
| b. Wider spread below the ace | **Shipped.** `championSpread`: the ace (highest authored position; Iron Capital's ace is its last member) never moves. Each other member, ranked by authored strength, sits `CHAMPION_EXTRA_SPREAD_PER_MILLE` = 250 per rank lower than the usual 30-per-rank spread, never below `CHAMPION_SPREAD_FLOOR` = 300, the band position of a region's first hall. Tried 90, 130, 170 and 250 per rank. With the floor, 130 gave expert 0.70 and strategist 0.67 at band top and 0.07 at band middle (30 battles); 250 meets all three targets. |
| c. `REGIONAL_CHAMPION_BAND_POS` | Unused (930, P6). |

**What the champions now look like** (every region; levels at k 0 / 4 / 7, band 1–40 / 145–210 / 310–390). Ace, then ranks 1–7:
- k0: 37, 26, 15, 13, 13, 13, 13, 13
- k4: 205, 187, 169, 165, 165, 165, 165, 165
- k7: 384, 362, 340, 334, 334, 334, 334, 334

Before v0.67 the six spread evenly from 37 down to about 33 (k0). So eight against eight is kept by making the champion an ace with two lieutenants and five members at the first hall's strength. **Integrator ruling needed:** this is the cheapest lever that meets the numbers. If the owner prefers a stronger-looking back line, the alternatives are a higher floor plus lever (c), lowering the ace position, which the ruling ranks last.

**P6 three-tries target (≥ 12/24 for the expert):** not measured. It needs the whole championship (bracket, High Council, champion, rival) at about 30 battles per opponent per region, roughly an hour on this machine. The final-stage share of it should be back near its six-member level, since the champion battle is.

**Checks (v4, after merging origin/main with PR #122):** `npm run check` exit 0 (265 files, 4141 passed, 1 expected fail, 14 skipped). E2E for championship, endgame, championship screens, rival battle and menu on all three viewports: 42 passed, 15 per-viewport skips.

**CI pin:** `tests/sim/balance/champion8.test.ts`. The harness's own champion battles at band top for the expert, 3 per region, one region per case (0.3–2.3 s each), then a case that checks the mean is 0.70–0.80. No timeout raised.

**GDD:** origin/main now holds DOCFIX (PR #122), so after merging it I applied the v0.67 edits to `design/GDD.md`: the §5 sentence and the §28 row. `planning/gap-champ/GDD-v0.67.md` is kept as the record.

### Before / after (champion battle; party ace at band middle 500 or top 1000; Normal; seed 20261208)

| Party position | Persona | Six (before) | Eight, v3 | Eight, v4 (shipped) |
|---|---|---|---|---|
| middle (500) | expert | 0.15 | 0.02 | 0.10 |
| middle (500) | strategist | 0.07 | 0.00 | 0.06 |
| top (1000) | expert | 0.78 | 0.25 | 0.78 |
| top (1000) | strategist | 0.73 | 0.21 | 0.70 |

Per region (30 battles per cell):

| Party position | Persona | k | Region | Six (before) | Eight, v3 | Eight, v4 | Levels v4: player ace / champion ace |
|---|---|---|---|---|---|---|---|
| middle (500) | expert | 0 | tidewater | 0.00 | 0.00 | 0.00 | 21/37 |
| middle (500) | expert | 1 | terrace | 0.00 | 0.00 | 0.00 | 53/72 |
| middle (500) | expert | 2 | starwell | 0.00 | 0.00 | 0.07 | 90/112 |
| middle (500) | expert | 3 | fjord | 0.00 | 0.00 | 0.03 | 130/156 |
| middle (500) | expert | 4 | canopy | 0.00 | 0.00 | 0.03 | 178/205 |
| middle (500) | expert | 5 | sky-shelf | 0.17 | 0.00 | 0.00 | 230/260 |
| middle (500) | expert | 6 | iron-capital | 0.40 | 0.00 | 0.20 | 288/273 |
| middle (500) | expert | 7 | first-wilds | 0.67 | 0.17 | 0.45 | 350/384 |
| middle (500) | strategist | 0 | tidewater | 0.00 | 0.00 | 0.00 | 21/37 |
| middle (500) | strategist | 1 | terrace | 0.00 | 0.00 | 0.00 | 53/72 |
| middle (500) | strategist | 2 | starwell | 0.00 | 0.00 | 0.03 | 90/112 |
| middle (500) | strategist | 3 | fjord | 0.00 | 0.00 | 0.00 | 130/156 |
| middle (500) | strategist | 4 | canopy | 0.00 | 0.00 | 0.00 | 178/205 |
| middle (500) | strategist | 5 | sky-shelf | 0.10 | 0.00 | 0.03 | 230/260 |
| middle (500) | strategist | 6 | iron-capital | 0.03 | 0.00 | 0.07 | 288/273 |
| middle (500) | strategist | 7 | first-wilds | 0.43 | 0.03 | 0.33 | 350/384 |
| top (1000) | expert | 0 | tidewater | 0.97 | 0.27 | 1.00 | 40/37 |
| top (1000) | expert | 1 | terrace | 0.50 | 0.17 | 1.00 | 75/72 |
| top (1000) | expert | 2 | starwell | 0.93 | 0.53 | 1.00 | 115/112 |
| top (1000) | expert | 3 | fjord | 0.83 | 0.20 | 1.00 | 160/156 |
| top (1000) | expert | 4 | canopy | 0.57 | 0.00 | 0.50 | 210/205 |
| top (1000) | expert | 5 | sky-shelf | 0.73 | 0.17 | 0.53 | 265/260 |
| top (1000) | expert | 6 | iron-capital | 0.83 | 0.20 | 0.55 | 325/273 |
| top (1000) | expert | 7 | first-wilds | 0.83 | 0.45 | 0.67 | 390/384 |
| top (1000) | strategist | 0 | tidewater | 0.97 | 0.43 | 1.00 | 40/37 |
| top (1000) | strategist | 1 | terrace | 0.60 | 0.17 | 1.00 | 75/72 |
| top (1000) | strategist | 2 | starwell | 0.90 | 0.33 | 1.00 | 115/112 |
| top (1000) | strategist | 3 | fjord | 0.80 | 0.17 | 0.93 | 160/156 |
| top (1000) | strategist | 4 | canopy | 0.60 | 0.03 | 0.40 | 210/205 |
| top (1000) | strategist | 5 | sky-shelf | 0.70 | 0.17 | 0.40 | 265/260 |
| top (1000) | strategist | 6 | iron-capital | 0.57 | 0.13 | 0.27 | 325/273 |
| top (1000) | strategist | 7 | first-wilds | 0.68 | 0.23 | 0.57 | 390/384 |

## v3 (owner decision v0.67: regional champions field eight)

| # | Item | What changed |
|---|---|---|
| 1 | Champions field 8 | `engine/competition/championTeam.ts` (`championOfEight`) fills each regional champion's authored six to eight when the region packs are built (`game/campaign/regions.ts`). Members 7 and 8 come from the region's own roster families (its catalog), by the champion's type identity: a dominant type (3+ members share it) adds that type; a mixed, whole-region team adds the types it does not cover yet. High Council families are skipped while others remain. Authored members, forms, held items and order are unchanged. **P6 level rule kept:** the ace stays at `REGIONAL_CHAMPION_BAND_POS` (930), and members 7–8 take the usual team spread below it. A test builds every champion at k 0, 4 and 7: the ace and the first six levels are identical before and after. No stat, learnset or anatomy changes. Added families per region: Tidewater beamwhelk, clackpip; Terrace icequill, jotquoll; Starwell lodestride, irnscute; Fjord cogwhorl, asterfist; Canopy mittenfold, nebulmoth; Sky Shelf irnscute, pyrepray; Iron Capital ohmbarb, nivisnout; First Wilds asterfist, nivisnout. |
| 2 | World Arena | The world number one and the World Council are built from the regional champions' definitions (`globalStaffDef`), and the other champions enter its bracket with their own teams, so all of them field eight. The placeholder champion used for a region without a saved one now fields eight (`PLACEHOLDER_CHAMPION_TEAM`); placeholder councillors keep six. **Rival finals do not use this builder:** a rival fields its career roster (five signature Kindrels plus one per region entered and per championship, up to `RIVAL_TEAM_MAX` 8), so a rival reaches eight after about its second region. Not changed; reported as asked. |
| 3 | GDD | Not edited on this branch: the UNRESOLVED marker and the v0.65/v0.66 rows exist only on `claude/integ-w29` / `claude/docfix`, so editing here would conflict with DOCFIX. The two exact edits (the §5 sentence and the §28 v0.67 row) are in `planning/gap-champ/GDD-v0.67.md`, with line numbers against `integ-w29`. |
| 4 | Win rates | Below. No gate was loosened and nothing was retuned. |

### Champion win rates, before (six) and after (eight)

The measurement uses the T25 balance harness (`tools/balance/difficulty.ts`) against the authored champion only. The new option `playerChampionshipPos` places the player's party ace at band middle (500) or band top (1000); the harness default is 900. The player fields eight. Normal difficulty, seed 20261208, 30 battles per cell. Battles are singles with the harness AI standing in for the player: expert is AI tier 3, strategist tier 2.

| Party position | Persona | k | Region | Champion win rate, 6 → 8 | Levels (player ace / champion ace) |
|---|---|---|---|---|---|
| middle (500) | expert | 0 | tidewater | 0.00 → 0.00 | 21/37 → 21/37 |
| middle (500) | expert | 1 | terrace | 0.00 → 0.00 | 53/72 → 53/72 |
| middle (500) | expert | 2 | starwell | 0.00 → 0.00 | 90/112 → 90/112 |
| middle (500) | expert | 3 | fjord | 0.00 → 0.00 | 130/156 → 130/156 |
| middle (500) | expert | 4 | canopy | 0.00 → 0.00 | 178/205 → 178/205 |
| middle (500) | expert | 5 | sky-shelf | 0.17 → 0.00 | 230/260 → 230/260 |
| middle (500) | expert | 6 | iron-capital | 0.40 → 0.00 | 288/309 → 288/309 |
| middle (500) | expert | 7 | first-wilds | 0.67 → 0.17 | 350/384 → 350/384 |
| middle (500) | strategist | 0 | tidewater | 0.00 → 0.00 | 21/37 → 21/37 |
| middle (500) | strategist | 1 | terrace | 0.00 → 0.00 | 53/72 → 53/72 |
| middle (500) | strategist | 2 | starwell | 0.00 → 0.00 | 90/112 → 90/112 |
| middle (500) | strategist | 3 | fjord | 0.00 → 0.00 | 130/156 → 130/156 |
| middle (500) | strategist | 4 | canopy | 0.00 → 0.00 | 178/205 → 178/205 |
| middle (500) | strategist | 5 | sky-shelf | 0.10 → 0.00 | 230/260 → 230/260 |
| middle (500) | strategist | 6 | iron-capital | 0.03 → 0.00 | 288/309 → 288/309 |
| middle (500) | strategist | 7 | first-wilds | 0.43 → 0.03 | 350/384 → 350/384 |
| top (1000) | expert | 0 | tidewater | 0.97 → 0.27 | 40/37 → 40/37 |
| top (1000) | expert | 1 | terrace | 0.50 → 0.17 | 75/72 → 75/72 |
| top (1000) | expert | 2 | starwell | 0.93 → 0.53 | 115/112 → 115/112 |
| top (1000) | expert | 3 | fjord | 0.83 → 0.20 | 160/156 → 160/156 |
| top (1000) | expert | 4 | canopy | 0.57 → 0.00 | 210/205 → 210/205 |
| top (1000) | expert | 5 | sky-shelf | 0.73 → 0.17 | 265/260 → 265/260 |
| top (1000) | expert | 6 | iron-capital | 0.83 → 0.20 | 325/309 → 325/309 |
| top (1000) | expert | 7 | first-wilds | 0.83 → 0.45 | 390/384 → 390/384 |
| top (1000) | strategist | 0 | tidewater | 0.97 → 0.43 | 40/37 → 40/37 |
| top (1000) | strategist | 1 | terrace | 0.60 → 0.17 | 75/72 → 75/72 |
| top (1000) | strategist | 2 | starwell | 0.90 → 0.33 | 115/112 → 115/112 |
| top (1000) | strategist | 3 | fjord | 0.80 → 0.17 | 160/156 → 160/156 |
| top (1000) | strategist | 4 | canopy | 0.60 → 0.03 | 210/205 → 210/205 |
| top (1000) | strategist | 5 | sky-shelf | 0.70 → 0.17 | 265/260 → 265/260 |
| top (1000) | strategist | 6 | iron-capital | 0.57 → 0.13 | 325/309 → 325/309 |
| top (1000) | strategist | 7 | first-wilds | 0.68 → 0.23 | 390/384 → 390/384 |

Means:
- middle (500), expert: 0.15 → 0.02
- middle (500), strategist: 0.07 → 0.00
- top (1000), expert: 0.78 → 0.25
- top (1000), strategist: 0.73 → 0.21

**Reading:** levels do not change, so the whole drop comes from going from 8 against 6 to 8 against 8. At band top, the champion battle goes from about 3 wins in 4 to about 1 in 4. At band middle, the player's ace was already 16 to 34 levels below the champion's, and the player now almost never wins. The P6 target ("championship stages within three tries 12/24 for the expert") was not met before this change (7/24) and will be further from it now, because the champion is one battle of the final stage.

**Checks (v3):** `npm run check` exit 0 (264 files, 4175 passed, 1 expected fail, 14 skipped); e2e championship, endgame, championship screens and rival battle on all three viewports: 23 passed, 13 per-viewport skips. Merged `origin/main` (already up to date). New test: `tests/sim/competition/championTeam.test.ts` (6).

**Gate:** no CI gate fails (`npm run check` passes, including the balance smoke tests). This is a balance finding, not a gate failure. **Integrator ruling needed:** whether to rebalance, for example by lowering `REGIONAL_CHAMPION_BAND_POS` or the added members' offsets. I did not retune, as instructed.

## Numbers

- Sim tests added: `tests/sim/campaign/championshipChamp.test.ts` (9), `tests/sim/competition/rivalCareerGame.test.ts` (8), `tests/sim/campaign/presetsRecord.test.ts` (7), engine `tests/sim/competition/championship.test.ts` (+3, one rewritten for v0.51).
- E2E added: `tests/e2e/campaign/championship.spec.ts` (a whole Canopy championship through the real dialogue with a rival checkpoint; presets saved and kept), passing on desktop, phone-portrait and phone-landscape. `menu-w1.spec.ts` now expects the three Team tabs.
- Re-run e2e: story, endgame, championship screens, Kindrel, shell, slice menu: all pass (skips are the specs' own per-viewport skips).
- `npm run check` after `git merge origin/main` (no incoming changes): exit 0; 262 test files, 4162 passed, 1 expected fail, 14 skipped. (A first run beside parallel e2e timed out once in `tools/budget/budget.test.ts` at 5 s; it passes alone in 4.3 s and in the clean full run. No timeout was changed.)

## Decisions taken (minor, with rationale)

1. **Leave = forfeit, not persistent locks.** v0.10 calls both endurance stages "consecutive battles"; v0.10 locks hold "until completion or restart". Leaving between battles is read as ending the run, so it is treated as a loss would be (back to the last checkpoint) without counting a battle. Persistent locks would have needed guards across every menu, the mending houses, wild battles and level gain.
2. **Final stage: per-battle checkpoints plus endurance rules.** v0.51 makes champion and rival separate checkpoints; v0.56 still treats the final stage as an endurance stage with "battles" inside. So: a loss or a leave restarts at the lost battle (v0.51), while consecutive wins inside it get no free recovery or reconfiguration (v0.56). A restart releases the lock and gives free recovery (v0.10: "locked ... until completion or restart").
3. **Mending-house heals forfeit an open run** (only reachable if the game was closed between endurance battles).
4. **Rival starting rosters** are the five-member signature teams from `content/story/rivalTeams.ts`; region orders are the five standard regions rotated by roster position, then the three advanced regions in their fixed order; starting career scores 40/30/35/25/20 tenths (Cassia, Theo, Nadia, Kasimir, Rafe).
5. **Story rival battles keep band levels.** The career gives the roster, talents and expertise; the trainer's band window (`RIVAL_SLOT_WINDOWS`) still sets levels ("within band rules"). The lineup is the lead plus the rest in order, with the newest catch always in once the roster outgrows the slot.
6. **Rival expertise in battle** is the higher of the role's seeded NPC expertise and the career's points, per type (both under the same cap, v0.20).
7. **Journey expertise**: one counted pair per crest milestone, against the types of a seeded family of the rival's current region, ratio 1 (the player's rules). Keeps "across their journeys" without simulating battles (§6 "lightweight NPC career updates").
8. **Titles are recorded** on the roster locked for the last battle (the team that won it), else the party.

## v2 (integrator follow-up, 8 Dec)

Integrator rulings received (provisional): leaving forfeits the stage; recovery at a lost final-stage battle's restart; `History.movesMastered?`, `ChampionshipState.finalCheckpoint?` and the `presets` slice approved.

| # | Item | What changed |
|---|---|---|
| 1 | Rival championship lines | `content/story/rivalChampionshipLines.ts`: an intro and a defeat box (1–2 short lines each) for each of the five rivals in each of the eight regional championships and the World Arena, in the cast files' voices. Rival entrants carry them (`withRivalLines`, regional and global). The registrar plays a trainer's intro before the battle and its defeat lines after a win (any trainer with lines, so authored High Council and champion lines now show too). The World Arena panel shows the next rival's intro and its defeat line after a win. |
| 2 | Rival talents | `allocateRivalTalents`: each career Kindrel spends its points with the engine's `autoAllocation` (the NPC allocator in `talents/allocate.ts`) along its family root form's first path, keeping what it owns; run on every career sync. Battle teams (story, championship, World Arena) pass the talents through `buildNpcTeam`, whose kit gate (`npcTalents`) still decides what a rival may field at its band. World Arena battles now also use the career roster, expertise and learning (`endgame/battles.ts`). |
| 3 | Old saves | `addRivalEntrants` (engine) and `addRivalsToOldChampionship` (game): a championship saved without rivals takes them before the player's first match of a draw, at once if the player has not played in the current draw, else at the next bracket reset. Each rival replaces the lowest-rated generated entrant of its tier, so the field stays 63 with the same tier counts, and the bracket is drawn again for the same attempt. Not done once the player has played in the draw, or in the High Council or final stage: the bracket holds the player's results there, and the final stage is built from the bracket placings, so adding rivals would erase progress or invent a qualification rule. The World Arena is not upgraded (it is created from the rivals slice already). |

Tests: `tests/sim/competition/rivalChampV2.test.ts` (7); the championship e2e also checks that a rival speaks. `npm run check`: exit 0, 263 files, 4169 passed, 1 expected fail, 14 skipped. E2E (championship, endgame, story, menu, championship screens) on desktop, phone-portrait and phone-landscape: 45 passed, 21 per-viewport skips, 0 failed.

## Deferred / not done

- A championship already past its first played match of a draw, or in the High Council or final stage, keeps its field without rivals until its next bracket reset (never, once the bracket is cleared). The reason is in v2 item 3.
- Rival talents follow the family root form's first path; the evolved form in battle keeps only the nodes it offers (`npcTalents`).
- No new UI for item healing beyond the registrar's choice lists (Kindrel, then item).
- PENDING OWNER (integrator): whether regional champions field 8 Kindrels. Not changed.

## Integrator ruling needed (v1 items; provisional rulings received in v2)

1. **Leave = forfeit** (decision 1) versus persistent locks. If the owner prefers persistent locks, the guards would be: mending houses, the move/talent editors, party edits and wild battles while a run is open.
2. **Final stage after a loss**: free recovery at the lost battle's restart (decision 2). The alternative (no recovery, a loss continues with the hurt team) risks a soft lock with no items.
3. **Contract change**: `History.movesMastered?` (optional, additive) and `ChampionshipState.finalCheckpoint?` (engine state, additive). Both need the integrator's nod as contract owner.
4. **Save slice added**: `presets` (additive). PARTY8 will change the party size; `loadPreset` already follows the host's party size.
