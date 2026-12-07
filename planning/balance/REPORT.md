# Balance simulation report (track T25)

The full generated tables are in [`results.md`](results.md) (from `node tools/balance/run.mjs full` on the catalog as merged with main at 3533f3e, about 30 minutes, seed 20261207; 0 battles threw). Main at 3b9b389, merged afterwards, changed about 60 family data files; aggregate findings should hold, but rerun before acting on per-form numbers. This report gives the findings, the changes made, and the proposals that need the owner. Confidence labels: **high** = the effect is far outside the 95% interval and has an identified cause; **medium** = outside the interval but the cause or the setup is partly assumed; **low** = within or near the noise.

## What was built

- **Harness** (`tools/balance/`): headless, seeded and deterministic (the same scale and seed give a byte-identical report; `tests/sim/balance/harness.test.ts`). Teams are catalog forms built by the game's own NPC team builder, so level, moveset, kit and talents are what trainers field. It covers:
  - form duels (type, role tree, stage, stat outliers);
  - team battles (moves, types in teams);
  - Call usage by AI tier;
  - combo arms;
  - cooperative combos;
  - the difficulty curve for k = 0..7;
  - the economy with simulated losses;
  - static learnset and stat-band checks.
- **Combo cap switch**: `BattleFeatureOptions.comboCap` (engine), off by default. It is tested in `tests/sim/balance/combo-cap.test.ts`: off changes nothing; caps 0, 1 and 2 hold; the capped side's view hides combos, so agents never send an illegal one; a bad value is rejected.
- **AI changes**:
  - Call-rate penalty (`PAYOFF.CALL_RATE_TARGET` 0.2, `CALL_OVERUSE` 600), tested in `tests/sim/balance/calls.test.ts`.
  - Coordinate valued by its real extra damage.
- **Decisions** are logged in `planning/decisions/T25.md`.

## Findings

### 1. Trainer Calls: Withdraw overuse fixed (high)

| Tier (singles) | Withdraw before | Withdraw after | Highest other Call after | All Calls after |
|---|---:|---:|---:|---:|
| 2 | 19% (10 battles) | 11.2% | Rally 5.2% | 17.0% |
| 3 | 39% (10 battles) | 19.8% | Brace 15.7% | 35.7% |
| 4 | ≈40% (T15) | 21.8% (40 battles, ±≈4) | Brace 15.2% | 44.0% |

- "Before" is the unmodified AI on the same catalog teams (prototype run) and T15's figure.
- After the change, no Call is above about 20% of AI turns; tier 4 is at 22%, inside sampling noise.
- The penalty is soft: a Call that escapes or lands a knockout is still made.
- **Remaining point for the owner:** total Call use at tiers 3–4 is 36–44% of turns, because two cheap Calls (Withdraw and Brace) each sit just under the per-Call target. If "no call above 20%" was meant as a total, that is a rule or number decision (see P5).

### 2. Combos (high for on/off and reactive, medium for the cap)

Mirror teams, every Kindrel with two catalog combos (the most combo-heavy loadout):

| Arm | Tier 2 | Tier 3 |
|---|---:|---:|
| Combos on vs off | 84% ± 7 | 82% ± 10 |
| Reactive vs the same combos in sequence | 25% ± 8 | 27% ± 11 |
| Reactive vs no combos | 60% ± 9 | 70% ± 12 |
| Cap 2: combos on vs off | 61% ± 9 | 48% ± 13 |
| Cap 2: capped vs uncapped mirror | 55% ± 9 | 45% ± 13 |

- **Combos vs combos.** With the owner's rules a combo-heavy team wins 82–84% against the same team without combos. That is far above T13c's 65% bar, and it confirms T13c's finding with real catalog teams.
- **Reactive combos.** They are still weak against sequential use (25–27%). They fire on 72% of armings, so the cost is the wasted action, not the trigger.
- **The cap.** Two combos per side per battle brings combos-on down to 48–61%, inside the bar. The switch stays off: turning it on is the owner's call (P2).

### 3. Cooperative combos and Coordinate (high: practically never happens)

- The AI now values Coordinate by its real worth: the second hit's extra 15–20% of the smaller hit, in per cent of the foe's HP. That is almost always below its 3-CP cost (12 payoff points at the default profile), so the AI calls it on 0% of turns. This is the correct choice under the current numbers, not a bug.
- I forced Coordinate whenever both partners hit one foe, and gave partners only their two recipe halves so the recipes could happen at all. The result: 0.08–0.29 cooperative combos per battle, and no win-rate effect the intervals can see (42–56% ± 10–13; the unforced controls show 47–56% from noise alone).
- **Structural reasons:**
  - 38 of the 60 catalog recipes start with a status move, so "both partners hit the same foe" can never complete them.
  - The recipes are early basic moves (for example venom-prick, stardust-flick), which a Kindrel drops for stronger moves well before k = 4.
  - The recipe must also resolve in catalog order (the faster partner must use the first component).
- The ×1.2 is therefore unmeasurable in normal play: it almost never triggers. Proposal P3.

### 4. Type, role and stage balance (high for rock, medium elsewhere)

Duels: 9,600 one-on-one battles at equal level, tier 2, k = 3; 12 started per form.

- **Rock is the outlier.** It wins 37% ± 2 in duels and 42% ± 3 in six-on-six team battles. Dragon is next (43% / 46%). Light is highest (59% / 55%). Every other type is within 47–56%.
- **Role trees.** Medic 57% and arcanist 56% lead; bulwark 43% and bruiser 47% trail. These are base-stat profiles: role trees give no talents at the duel kit tier.
- **Stage.** Middle-stage forms win 76% inside the unevolved pool, and single-stage finals 44% inside the evolved pool. Both follow from their stat bands (middle forms have higher totals than stage-1 forms). No change is suggested.
- **Stat bands.** 0 forms are outside the stat-total bands.

### 5. Form outliers and learnsets (high)

- The weakest forms for their base total are mostly rock or physical forms:
  - fossiclast: 5% duel win rate, base total 500;
  - marblenip: 8%;
  - vanacurl: 11%;
  - humseer: 6%;
  - digboulder, vanaguard and outbastion: about 21% each.
- The cause is the moveset, not the numbers. For example, fossiclast (atk 93, spa 62) and marblenip (atk 68, spa 43) are given crystal-ray, a **special** rock attack, as their only rock attack.
- The new static check counts **133 of 800 forms (17%)** whose own-type attacks at the level they are met all use their weaker attacking stat. The worst types are dark 29%, rock 26%, ghost 24% and dragon 23%.
- The cause is in `levelMovesetFor`: it ranks attacks by power × own-type bonus × accuracy and ignores whether a move uses the form's stronger stat. Crystal-ray (special 90) therefore beats crag-crash (physical 85).
- Proposal P1 fixes this at the source. No numbers were tuned, because tuning stats would hide the cause.
- Other learnset checks (no attack, no own-type attack, one attacking type, late first attack): 0 forms.

### 6. Moves (medium)

- **Status moves.** At least ten status moves are carried by 120–1,200 Kindrels each but never used by the AI in 1,200 team battles: bracing-stance, charged-field, mindfield-weave, dark-scheme, hoard-guard, wildwood-rite, favouring-wind, plate-up, starfall-rite and hollowing-gaze. NPC movesets spend a slot on them. The cause is either that the AI does not value field, ward or setup effects, or that the moves are weak; the harness cannot tell which. The next step is P4.
- **Highest win contribution** (win rate when used): soul-siphon 64% ± 13, phantom-surge 62% ± 5, fin-blade 61% ± 12, tidal-mend 55% ± 6.
- **Lowest:** skyrend-dive 35% ± 9, purge-draught 38% ± 12.
- Only phantom-surge is clearly outside the noise with a large sample, and 62% is not clearly overtuned for a 100-power attack. No change is made.

### 7. Difficulty curve against TC9 (medium: the player is simulated by an AI tier)

No region trainer data exists yet (T24), so the opponents are generated and the setup rests on assumptions, listed in `planning/decisions/T25.md`:
- hall placement;
- the player fields eight, built as a story trainer at the hall's level, or at 900 in the championship;
- the High Council, champion and rival field six.

The player's play is an AI tier: casual = 1, strategist = 2, expert = 3.

| Normal | Weakest hall per region | Bracket (6 wins in a row) | High Council (4) | Final (champion and rival) |
|---|---|---|---|---|
| Strategist (tier 2) | 17–75% | 0% at every k | 0–13% | 0–21% |
| Expert (tier 3) | 50–83% | 0–3% at every k | 0–53% | 0–76% |

Against the TC9 targets:
- **Halls within 2 tries:** strategist meets it in 3 of 8 regions, expert in 8 of 8.
- **Championship stages within 3 tries:** strategist meets it in 0 of 24, expert in 8 of 24.
- **Casual persona on Casual:** clears 5 of 32 stages.
- **Casual persona on Master:** clears no region. This target is met.

**What drives the bracket.** Rounds 5–6 (S entrants: eight Kindrels, kit 5 + k, expertise 12%) are the hardest battles of the whole championship. At k = 5 the expert player wins 17% against each S entrant, but 67–83% against the High Council and the champion. At k = 0 it wins 0% from round 4 on, even at a 1–2 level deficit. So the curve inverts: entrants are harder than the High Council. The likely causes are entrant team size (7–8) and kit, against the player's kit 2 + k. See P6.

This is a strong signal but depends on two assumptions (the player's kit, and the AI standing in for a human). Rerun once T24's trainers and CP7's pacing exist.

### 8. Economy (medium; follows from §7)

- T28's curve plans 2 hall-master losses, 1 councillor and 1 rival per region.
- With the strategist-on-Normal win rates, expected loss penalties exceed or nearly equal income in every region. The balance ends at 0 in every region, and the kit is unaffordable.
- With the expert curve, penalties are about 9× plan at k = 0–1 and 1.6–4× plan from k = 2. The kit is affordable only from k = 3, where the balance first ends above 0 (see `results.md` §8).
- Prices themselves look sound. The kit is 48–90% of the planned income, and T28's targets hold with the planned losses.
- The risk is the loss assumption, which depends on the difficulty fix (P6). No price change is proposed.

## Changes applied (minor; logged in `planning/decisions/T25.md`)

1. **AI.** Per-Call rate penalty above 20% of turns. Smart drops Withdraw, Rally and Focus above the target. Effect: Withdraw falls from about 39% to 20% at tier 3.
2. **AI.** Coordinate is valued by its real extra damage instead of a flat +6.
3. **Engine.** Per-battle combo cap switch (`comboCap`), off by default.
4. **Data.** None. No stat or move number met "clear and minor": the outliers trace to the moveset picker (P1).

The existing suites still pass with the AI change (ladder, tiers, combo-balance fast slice, fairness). After merging main (3b9b389), `npm run check` reports 206 files and 2,748 tests passing (plus 1 expected fail), and `npm run build` is clean.

## Proposals for the owner (rule or scope changes, not applied)

- **P1 — moveset picker uses the stronger attacking stat** (high confidence, technical; owner of `src/engine/progression/learnsets`). Rank attacks by power × own-type bonus × accuracy × (the user's matching attack ÷ its higher attack). This affects 133 forms and is the main cause of rock's 37%. Rerun this harness after it lands; then judge whether rock still needs numbers.
- **P2 — combo strength.** Combos-on wins 82–84% with combo-heavy teams. Options:
  - (a) turn on `comboCap` = 2 for trainer battles, which measured 48–61% on vs off;
  - (b) price combos above the sum of their components;
  - (c) keep the rules as judged in playtest (the current owner decision).
  The cap is ready either way.
- **P3 — cooperative combos.** As designed, they almost never happen. Options:
  - (a) Coordinate at 2 CP, or ×1.2 on both hits;
  - (b) match recipes in either order;
  - (c) let status-first recipes count when the support move targets the ally.
  Without one of these, cooperative combos are a feature players will rarely see.
- **P4 — status moves the AI never uses.** Either teach the AI's payoff to value field, ward and setup effects, or let NPC moveset selection skip status moves it will not use. AI track.
- **P5 — Call totals.** Decide whether "no call above 20%" also caps total Call use (tiers 3–4 are now at 36–44% of turns, mostly Withdraw plus Brace).
- **P6 — championship difficulty.** The bracket is harder than the High Council at every k, and nearly unwinnable for a tier-2 or tier-3 player. Options:
  - lower the entrant kit (A: 4 + k, S: 5 + k) or the team size (S: 8);
  - keep S entrants below the High Council in strength (today they are the stronger opponents);
  - or define the player's expected kit (talents, held items) so the simulation can use it.
  This needs T24 data and CP7 pacing to confirm.
- **P7 — reactive combos.** These are still 25–27% against sequential use. If the owner wants them viable, refund the user's action when the trigger does not fire, or lower `REACTIVE_COMBO_COST_MUL` further.

## Limitations

- The AI stands in for the player. Humans may play better than tier 3 or worse than tier 1.
- Opponents are generated (no T24 data), and hall placement, team sizes and the player's kit are assumptions.
- Duels at equal level ignore team synergy. Team battles use random teams, not built ones.
- Move win contribution is correlational.
- Tier-4 samples are small (40 battles).
- Rerun `node tools/balance/run.mjs full` after T24, CP7 or P1 land.
