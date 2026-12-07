# Balance simulation report (tracks T25 and T25b)

The generated tables are in [`results.md`](results.md). They come from `node tools/balance/run.mjs full` on claude/T25b after it merged claude/integ-w17 (0813d20: all eight regions' trainers, the redesigned families with pins at 0, the I6 fixes). The run takes about 52 minutes, seed 20261207, and 0 battles threw. Section 6 comes from `--only=combos,coop` after the reactive-combo refund (P7); no other section's teams carry combos.

**Before** is the same command, run on integ-w17 0813d20 itself. That is the T25 code (old moveset picker, old AI payoff, Coordinate at 3 CP, no refund, generated opponents) on the same catalog, so per-form numbers are comparable. T25's own run, on an older catalog, had rock at 37% and 133 off-stat forms; the before run reproduces both closely (37% and 136).

Confidence labels: **high** = the effect is far outside the 95% interval and has an identified cause; **medium** = outside the interval, but the cause or the setup is partly assumed; **low** = within or near the noise. Decisions are logged in `planning/decisions/T25.md` and `planning/decisions/T25b.md`.

## What T25b changed

1. **P1, moveset picker.** NPC movesets rank attacks by power × own-type bonus × accuracy × (the matching attacking stat ÷ the higher one), so a physical form takes its physical own-type attack. Player movesets and saves are not touched: only `buildNpcTeam` uses the picker.
2. **P4, status moves the AI never used.**
   - Finding: the payoff gave lasting effects a flat few points and nothing after the current turn. Valued honestly, most of these moves are still weak: crediting them more does not win more, and crediting them a lot loses.
   - So the AI now values lasting effects by their forecast change in the next hits over 1.5 turns.
   - NPC movesets skip status moves the AI practically never uses. Weak moves are listed for a later data pass in `planning/decisions/T25b.md`.
3. **P3, cooperative combos made reachable** (owner decision, GDD v0.59):
   - recipes match in either order;
   - with Coordinate, a self-target support may name the ally (support moves aimed at a foe, a side or the field already counted, and still do);
   - Coordinate costs 2 CP, and ×1.2 is unchanged;
   - the AI and the forced arm follow these rules.
4. **P7, reactive-combo refund** (owner decision). A reactive combo whose trigger never comes acts at the end of the turn, as a plain combo at its full price, on its chosen target or else the first foe. Its Kindrel must still be in, able to act and able to pay.
   - Why this reading: stamina is never spent on an unfired reactive combo, so "returning the stamina" would refund nothing. Acting later in the turn is the reading closest to "the action isn't wasted".
   - The 0.8 discount still pays only for reacting.
5. **Real trainers in the difficulty curve and economy.**
   - Each region's authored hall masters, in hall order.
   - The real championship draw: 63 entrants from the region's and earlier regions' families plus its 12 returning named trainers. The player's six opponents come in the order the championship machine gives them.
   - The authored High Council and champion, each with its authored AI profile and format.
   - No rival is authored yet, so the rival stays generated, labelled "rival (generated)".
   - One extra expert curve keeps T25's generated opponents with the new code, as a control.
6. **Harness.**
   - `--only=` limits a run to chosen sections (a curve-only rerun takes about 15 minutes instead of 52).
   - `--features=` applies battle feature options to every battle (for example `comboCap`).

## Before and after

### Rock and the type spread (duels, tier 2, k = 3; team battles, six-on-six, tier 2)

| Type | Duels before | Duels after | Team battles before | Team battles after |
|---|---:|---:|---:|---:|
| rock | 37% ± 2 | **40% ± 2** | 40% ± 3 | 42% ± 3 |
| dragon | 41% ± 3 | 41% ± 3 | 49% ± 3 | 49% ± 3 |
| fire | 45% ± 2 | 42% ± 2 | 49% ± 3 | 48% ± 3 |
| ice | 47% ± 3 | 43% ± 3 | 47% ± 3 | 47% ± 3 |
| ghost | 56% ± 3 | **63% ± 3** | 60% ± 3 | 56% ± 3 |
| light | 57% ± 3 | 54% ± 3 | 54% ± 3 | 54% ± 3 |

- **Rock, medium:** +3 points in duels (just outside the noise), +2 in teams (inside it). P1 fixed the cause T25 named, but rock is still the lowest type.
- What remains for rock is in its numbers and learnsets, not in the picker. Of the 16 forms P1 cannot fix, 3 are part rock (micaglide, oozecrust, veerspire); the rest of the gap is base stats. That is a data decision for the owner, if wanted.
- **Ghost, high:** ghost had the most weaker-stat forms in T25 (24%). With the fix it rose to 63% in duels, the new top outlier. Watch it in the next data pass.
- Mean team-battle length went from 24.1 to 24.6 turns. NPCs now carry a usable status move, often a heal, instead of an unused one.

### Form outliers and learnsets (high)

| | Before | After |
|---|---:|---:|
| Forms whose own-type attacks all use the weaker stat (static check) | 136 | **16** |
| marblenip, duel win rate (predicted from its base total: 41%) | 0% | 8% |
| fossiclast | 13% | no longer among the 15 weakest |
| Other learnset checks | 0 | 0 |

- **The 16 exceptions** are pinned in `tests/sim/balance/learnset-fit.test.ts`, and the test proves the picker is right for each: bitternight, bladehawker, boughkin, boughnose, drimelash, impshade, irnscute, kavelurk, micaglide, noxdread, oozecrust, tarwarden, usnigrove, veerspire, voidcradle, xylonip.
- **Why they remain:** each has only weak (40–55 power) own-type attacks on its stronger stat by the level it is met. That is a learnset data gap.
- **The weakest-for-their-total list** (results §2) is now led by jetcyclone (12%), kalrimstag (15%), phosella (12%) and hearthorn (5%). These are base-stat or learnset cases, not picker ones.

### Status moves (P4, medium)

In tier-2 team battles, status use per carrier per battle went from 0.11 to 0.26. Most of that is NPCs carrying a usable move instead of a dead one.

| Move | Use before | Use with the new valuation |
|---|---:|---:|
| dark-scheme | 0% | 5% |
| sand-call | ~0% | 5% |
| lumen-ward, crystal-ward | ~0% | 4% |
| terrain moves, defensive raises, hazards, hollowing-gaze | ~0% | under 1% |

AI speed is unchanged.

### Cooperative combos (P3, doubles; partners split two catalog recipes)

| Tier, arm | Combos per battle before | After | Coordinate per side-turn before | After | Tested side wins before | After |
|---|---:|---:|---:|---:|---:|---:|
| 2, AI alone | 0.00 | **0.94** | 0.0% | 2.5% | 41% ± 10 | 45% ± 10 |
| 2, forced, all recipes | 0.21 | 0.95 | 6.9% | 11.4% | 39% ± 10 | 41% ± 10 |
| 2, forced, attack pairs | 0.42 | 1.29 | 12.1% | 19.1% | 57% ± 10 | 63% ± 9 |
| 3, AI alone | 0.00 | 0.00 | 0.0% | 0.0% | 53% ± 13 | 63% ± 12 |
| 3, forced, all recipes | 0.05 | 0.48 | 3.0% | 5.8% | 48% ± 13 | 52% ± 13 |
| 3, forced, attack pairs | 0.25 | 0.40 | 5.5% | 9.0% | 45% ± 13 | 47% ± 13 |

- **Frequency (high):** cooperative combos now happen. At tier 2, the AI lands about one per battle on its own, up from none.
- **Win effect (low):** no arm moves the tested side's win rate outside its interval. The ×1.2 on one hit is small.
- **Tiers 3–4 still never call Coordinate on their own.** Their payoff prices 2 CP at 8 points (`PAYOFF.CP_VALUE` 4 per CP). The bonus is worth ×0.2 of the smaller expected hit, typically 4–8 points, so the AI judges it not worth the cost.
  - Tier 2 calls it by rule when its two moves make a recipe.
  - This is reported, not tuned. Lowering `CP_VALUE` would change every Call; a Coordinate-specific valuation would be an AI-track change.

### Reactive combos (P7; mirror teams with two combos per Kindrel)

| Tier | Reactive vs sequential before | After | Reactive vs no combos before | After | Fired on trigger per arming (after) |
|---|---:|---:|---:|---:|---:|
| 2 | 20% ± 7 | 27% ± 8 | 68% ± 8 | 79% ± 7 | 71% |
| 3 | 29% ± 12 | 26% ± 11 | 65% ± 12 | 72% ± 11 | 69% |

- "Before" here is the commit just before P7, on the same catalog and seeds.
- **Medium:** the refund lifts reactive combos against no combos (+7 to +11) and at tier 2 against sequential use (+7, at the edge of the noise). Reactive use is still far weaker than sequential use: 26–27%.
- **Why:** a reactive combo always acts after the foe. On its trigger it acts after taking the hit; without one, at the end of the turn and at full price. Sequential combos act in speed order, often first.
- Making reactive combos competitive would need more than the refund. One option is to lower `REACTIVE_COMBO_COST_MUL`, which the owner did not choose.

### Calls (P5 kept as is)

Unchanged within noise: tier 3 singles 35.8% of turns (Withdraw 19.6%, Brace 15.9%); tier 4 singles 43.8%. Coordinate is now 0.8% of tier-3 doubles turns, up from 0.1%.

### Difficulty against TC9 (medium: the AI stands in for the player)

Chance to clear each stage in one try. Halls: the weakest hall's win rate. Bracket, council, final: the product of the stage's battles.

**Expert player (tier 3), Normal**

| k (region) | Halls before | Halls after | Bracket before | After | Council before | After | Final before | After |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 (tidewater) | 67% | 17% | 0% | 0% | 0% | 0% | 0% | 0% |
| 1 (terrace) | 92% | 25% | 0% | 0% | 0% | 0% | 0% | 0% |
| 2 (starwell) | 92% | 42% | 6% | 4% | 7% | 0% | 24% | 0% |
| 3 (fjord) | 58% | 83% | 1% | 4% | 12% | 16% | 6% | 2% |
| 4 (canopy) | 83% | 83% | 2% | 8% | 21% | 5% | 76% | 0% |
| 5 (sky-shelf) | 67% | 17% | 2% | 14% | 19% | 23% | 63% | 0% |
| 6 (iron-capital) | 58% | 8% | 4% | 9% | 35% | 3% | 61% | 8% |
| 7 (first-wilds) | 75% | 33% | 2% | 20% | 35% | 45% | 69% | 13% |

**Strategist player (tier 2), Normal**

| k | Halls before | Halls after | Bracket before | After | Council before | After | Final before | After |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 0 | 42% | 42% | 0% | 0% | 0% | 0% | 0% | 0% |
| 1 | 67% | 25% | 0% | 0% | 0% | 0% | 0% | 0% |
| 2 | 58% | 17% | 0% | 0% | 0% | 0% | 0% | 0% |
| 3 | 58% | 50% | 0% | 0% | 1% | 3% | 1% | 0% |
| 4 | 58% | 42% | 0% | 0% | 2% | 0% | 0% | 1% |
| 5 | 25% | 17% | 0% | 0% | 8% | 4% | 17% | 3% |
| 6 | 42% | 8% | 0% | 0% | 8% | 0% | 24% | 0% |
| 7 | 58% | 0% | 0% | 3% | 2% | 21% | 17% | 0% |

**Against TC9:**

| Target | Before | After |
|---|---|---|
| Strategist: halls within 2 tries | 5 of 8 regions | 1 of 8 |
| Strategist: championship stages within 3 tries | 0 of 24 | 0 of 24 |
| Expert: halls within 2 tries | 8 of 8 regions | 2 of 8 |
| Expert: championship stages within 3 tries | 6 of 24 | 1 of 24 |
| Casual on Casual: stages cleared within 5 tries at even odds | 7 of 32 | 4 of 32 |
| Casual on Master: regions cleared (target none) | 0 | 0 (met) |

**What moved it (high).** The control curve (expert, new code, T25's generated opponents) is close to the before curve:
- weakest hall 33–92% (somewhat lower than before at k ≥ 4, within noise);
- bracket 0–4%;
- council 0–51%;
- final 0–75%.

So P1, P4 and P3 did not make the game harder. The authored trainers did, in two places.

1. **A few authored halls are walls.** The expert player, at even level, wins:

   | Hall | Region | Expert win rate |
   |---|---|---:|
   | lantern-market | tidewater | 17% |
   | saltstair | terrace | 25% |
   | mindforge | sky-shelf | 17% |
   | doubles hall | iron-capital | 8% |
   | dark hall | iron-capital | 8% (strategist) |
   | reedmouth | first-wilds | 33% |

   The other halls of the same regions are 58–100%. These are per-hall team or design outliers, so the T24 owners can look at those halls. 12 runs per hall, ±21–28.
2. **The authored champion is the hardest battle in every region.**
   - The expert player wins 0–17% against it at every k, and the strategist 0–8%.
   - The authored champion fields eight Kindrels in seven regions and seven in the fjord, against 6–8 for the council seats. It sits at the top of the band, 2–8 levels above the player's ace (the player's ace is assumed at band position 900), with AI tier 3–4.
   - T25's generated champion fielded six.

### Does the championship inversion (P6) still hold? Partly, and it has moved

With the real draw, the bracket is no longer a fixed ladder of tiers D, C, B, A, S, S. Rounds mix tiers; S entrants turn up from round 2 on. Per battle, the expert player wins (rows for k = 3, 5 and 7; champion for every k ≥ 3):

| Opponent | Expert win rate |
|---|---:|
| Bracket rounds | 42–100% |
| High Council seats | 33–100% |
| Champion | 0–17% |

- **As a stage**, the six-battle bracket is still often harder than the four-seat council: at k = 3, 5 and 7, bracket 4/14/20% against council 16/23/45%. The bracket is longer, with S entrants spread through it.
- **Battle for battle**, entrants are no longer clearly harder than councillors.
- **The new inversion is the champion:** much harder than any councillor or entrant, and the main reason no persona clears the final stage.
- So the T25 statement "entrants are harder than the High Council" does not hold battle for battle with real data. The owner's P6 question becomes how hard the champion and the S entrants should be relative to the council.

### Economy with simulated losses (medium; follows the curves)

| k | Strategist penalties before | After | Expert penalties before | After | Expert balance at end before | After |
|---|---:|---:|---:|---:|---:|---:|
| 0 | 51,813 | 50,595 | 49,555 | 52,778 | 0 | 0 |
| 1 | 75,957 | 78,836 | 73,377 | 81,872 | 0 | 0 |
| 2 | 91,587 | 96,348 | 33,141 | 68,204 | 6,869 | 0 |
| 3 | 122,663 | 105,264 | 74,785 | 70,664 | 0 | 0 |
| 4 | 148,616 | 162,782 | 31,814 | 75,845 | 40,086 | 0 |
| 5 | 117,000 | 154,104 | 49,374 | 101,753 | 68,433 | 0 |
| 6 | 136,181 | 307,615 | 52,563 | 176,729 | 121,951 | 0 |
| 7 | 189,489 | 193,601 | 56,406 | 128,650 | 177,956 | 0 |

- Income and kit cost are T28's plan and are unchanged: income 33,760 at k = 0 and 202,211 at k = 7, kit 8,650 and 89,800. T28 plans losses worth 5,600 at k = 0 and 36,960 at k = 7.
- **Result:** with the authored trainers, even the expert player's simulated loss penalties exceed income in every region, so the balance ends at 0 and the kit is never affordable. Before, the expert player could afford the kit from k = 4.
- **Cause:** the championship stages, champion first, plus the hall walls above. The penalty model charges 1/p − 1 losses per battle (p floored at 20%), so a wall costs four losses of its prize.
- Prices still look sound. The risk is difficulty (P6 and the hall outliers), not prices.

## Owner proposals: status

- **P1 (technical): done.** 136 → 16 off-stat forms; rock +3 points in duels; ghost rises to the top.
- **P2, combo strength: owner decided to keep as is.** No cap, `comboCap` stays off. Combos on vs off is now 88% ± 6 (tier 2) and 82% ± 10 (tier 3); a cap of 2 would give 68% and 80%.
- **P3, cooperative combos: owner decision implemented.** About 1 per battle at tier 2 (from 0), no visible win effect. Tiers 3–4 still do not call Coordinate (valuation above, not tuned).
- **P4 (technical): done.** The payoff now sees lasting effects; most of those moves are weak and are listed for a data pass.
- **P5, total Calls: owner decided to keep as is.** Tier 3 at 35.8% and tier 4 at 43.8% of turns, mostly Withdraw plus Brace.
- **P6, championship difficulty: still open** (numbers above). With real data, the wall is the authored champion, plus a few authored halls. Entrants are no longer harder than councillors battle for battle, but the six-round bracket is still a hard stage. The P6 options (entrant kit 4 + k or 5 + k, team size) still apply to the bracket. The champion's seven- or eight-member, top-of-band team is new data the owner may want to weigh.
- **P7, reactive combos: owner decision implemented.** Reactive vs sequential is 27% (tier 2) and 26% (tier 3), against 20% and 29% before the refund. It is still far weaker; reacting means acting after the foe.

## Limitations

- **Personas:** the AI stands in for the player, and the player's team (eight Kindrels built as a story trainer from the regions played, ace at the hall's position or at 900) is an assumption. A human may build a better team, or train above the hall's level.
- **Region order:** regions are played in a fixed order by k. The game lets the player choose, and a region's band follows k.
- **Rival:** no rival is authored, so the rival is generated. The real campaign seats no rival in regional championships yet.
- **Sample size:**
  - Curve cells use 12 runs (±16–28 points); single-hall verdicts are low confidence.
  - Tier-4 samples are small.
  - Move win contribution is correlational.
- **Tier 3–4 ladder:** the 20-match smoke slice was enlarged to 40 matches (tier 4 vs tier 3 is close to even on any small sample; see `planning/decisions/T25b.md`).
