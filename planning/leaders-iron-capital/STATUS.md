# LEADERS-iron-capital: status

Branch `claude/leaders-iron-capital`, from `main` at 9e8795e, with `claude/integ-w35` merged (8062b1c5; core files taken from integ-w35, LEADERS-CORE's afcb5c35 Iron Capital edits kept). Plan: [PLAN.md](PLAN.md).

## Done

- **Nine distinct plans** with LEADERS-CORE's `TrainerPlan` on every leader (`trainers/plans.ts`): entry hazards (Kessel), speed control (Voss), stall and status (Fenk), set-up sweeper (Pflug), pivoting (Graue), doubles synergy (the Marrows), sun weather (Brand), Call-driven (Kael), combo-driven (Stahl). Moves, held items, order, profile and ladder are authored on the hall masters' and Kael's teams; Stahl's kit comes from her plan's key moves (below). There are no species, stat or learnset changes. Only catalog species are used, at the stage the story position gives, and only moves each form learns by its level at k = 6. Each plan's lead is already the team's first member, so the builder's `leadFirst` changes nothing.
- **Hall juniors preview the plan.** All 21 multi-Kindrel juniors carry a light plan tag; 20 were re-cast as three-Kindrel teams (Ruprecht keeps his two kilns). The tag's key move is one piece of the master's plan (for example Numbing Pulse, Quicksand Trap and Quick Step at the electric hall; Venom Dose, Hold Fast and Goad at the poison hall). Each team has at least one Kindrel of the hall's type, and the families were picked to cut repetition (below). Joska, a single Kindrel, is unchanged.
- **Route trainers** (SKILL-AUDIT problem 1): 38 route trainers carry light plan tags (`trainers/route-tags.ts`). They cover six archetypes, 6–7 trainers each, never the same one twice in a row along the walk. Each key move is one the trainer's first Kindrel knows. The rest have only one Kindrel, or a first Kindrel without any of the key moves.
- **Repetition** (SKILL-AUDIT problem 9): Iron Capital's overlapping teams went from 83 to 68, and the baseline in `tests/sim/trainers/repetitionBaseline.ts` was lowered to 68. No family goes over the 12-trainer cap.
- **Hall trials** (`world/hall-trials.ts`): a trial steward by each hall's door gives a lesson on the master's plan, asks a three-way question on the counter, and for the right answer gives a held item that is itself a counter tool. It uses no loaned teams, per the owner's decision. Registered with one `export` line in `world/scripts.ts`.
- **Tests**: `leader-plans.test.ts` (authored moves are legal at the bottom of the band window across six saves; real held items; nine different plans) and `hall-trials.test.ts`. LEADERS-CORE's `plan-content.test.ts` covers every plan and tag in the region.

## Sim results: LEADERS-CORE harness, integrator's convention

`tests/sim/balance/skillGap.ts`, k = 6, Normal, party 8, seed 20261209, 30 battles per row (one standard deviation is about 8 points). The masher is measured with a random team, tier 4 with a counter-picked team. For hall masters, the player's families come from Iron Capital.

| Leader | Plan | masher (random) | tier 4 (counter) | Target | Met |
|---|---|---|---|---|---|
| Kessel (hall 1) | entry hazards | 27% | 77% | ≤ 50 / ≥ 80 | **no**: tier 4 is 3 points short, within noise (80% with a flat ladder, reverted per the ruling below) |
| Voss | speed control | 23% | 93% | ≤ 25 / ≥ 70 | yes |
| Fenk | stall and status | 10% | 67% | ≤ 25 / ≥ 70 | **no**: tier 4 3 points short, within noise |
| Pflug | set-up sweeper | 23% | 100% | ≤ 25 / ≥ 70 | yes |
| Graue | pivoting | 23% | 100% | ≤ 25 / ≥ 70 | yes |
| Marrows | doubles synergy | 13% | 100% | ≤ 25 / ≥ 70 | yes |
| Brand | sun weather | 17% | 87% | ≤ 25 / ≥ 70 | yes |
| Kael | Call-driven | 20% | 100% | ≤ 25 / ≥ 70 | yes |
| Stahl (champion) | combo-driven | 7% | 23% | ≤ 25 / ≥ 70 | **no** (champion8 takes precedence) |

Other rows: tier 4 with a random team is 63–80% for the halls and Kael, and 37% for Stahl.

`tests/sim/balance/champion8.test.ts`: the mean is 0.667, the same as integ-w35 without this branch (see below).

### The two gaps

- **Fenk**: the stall plan's balance turns on the type counter-pick. With a grass/terra staller on the team the counter-pick drifts away from psychic and tier 4 drops to 37–47%. Without one the masher rises to 40%. The current team (a fighting-typed staller) keeps the counter on psychic. Between ladders 1 and 30, tier 4 on the counter team measured 63–73%. No further change was made.
- **Stahl**: tier 4 with a counter team stays at 10–33% whatever I tried: with or without her plan (identical rates), with her combo kits or her default moves, ladder 30 or 60, a plan core of 2 or 3. So the gap comes from the champion's band position and team, not from the plan. Under the ruling, champion8 wins this conflict. Lowering her level or team is a champion-balance decision for the integrator. SKILL-AUDIT also measured Iron Capital's champion as a wall (problem 8).

### History

- First pass, my own harness (tier 1 masher with Calls; random team for both): 2 of 9 met both targets. Notes in git history.
- The integrator's convention (tier 4 counter-picks; a masher without Calls or items) moved most leaders inside the targets once they were made stronger.

## After the integ-w35 merge

- **Stahl's kit comes from her plan.** The team builder slots her key moves (Drowsy Pollen, Searing Brand, Iron Stance, Calm Focus); the authored combo kits and items are gone. With them, champion8's k = 6 sample fell from 1/3 (integ-w35) to 0/3, lowering the mean from 0.667 to 0.625. Without them it is 1/3 again, so this branch leaves champion8 exactly as integ-w35 has it. `leader-plans.test.ts` now asks authored moves of hall masters and Kael, and key moves in the plan of all nine.
- **champion8 fails on integ-w35 itself** (mean 0.667 < 0.70; per region: k0–2 1.00, k3 0.33, k4 0.67, k5 0.67, k6 0.33, k7 0.33). That is not caused by this branch, and Iron Capital adds nothing to it. The repetition failures for tidewater (71) and first-wilds (82) are the known LEADERS-CORE ones. Iron Capital is at 68, under its baseline.
- **CI pin**: `tests/sim/regions/iron-capital/skill-gap.test.ts` (6 battles per row, deterministic, about 2.3 min). 15 rows pass; 3 misses are pinned with `it.fails`: Kessel tier 4 (0.67), Fenk tier 4 (0.67) and Stahl tier 4 (0.17). No masher row misses.
- no-grind passes.

## Integrator ruling: the masher target is structural (2026-12-09)

The masher target depends on a hall party-size rule that is now an owner question. Until it is answered, the masher figure is not chased with numbers. Following that ruling, Kessel's flat ladder (a numbers lever) went back to the standard ladder. The other ladders are at their original values (Pflug 10, Marrows 40, Brand 10) or steeper (Voss 20, Graue 90), and Fenk's 10 is the standard. The held items on leaders are part of each plan's design (for example Breath Bead on the stall lead, Focus Prism on special closers) and were authored before this ruling. The masher figures above are reported as measured.

## Checks

- `npm run check` after the integ-w35 merge: 5498+ tests pass. The only failures are the three that integ-w35 already has: champion8's mean, and the tidewater and first-wilds overlap counts.
- e2e (desktop, phone-portrait, phone-landscape; `build:e2e`, stale `vite preview` killed first): `world/iron-capital.spec.ts`, `campaign/regions.spec.ts` and `campaign/championship.spec.ts`: 26 passed, 40 skipped by the specs' own desktop-only rules, none failed.

## Open

- The trial flag (`iron-capital-<hall>-trial-passed`) gates nothing yet.
- The High Council is LEADERS-CORE's and is unchanged.
- The remaining overlap (68 teams) is mostly the Dominion's conscript teams, which all field scrapmutt (a story motif), and route teams of two that share one family. Cutting it further means re-casting route and faction teams, which TOWNLIFE and the story may want a say in.
- `tests/sim/regions/iron-capital/skillGap.ts` (my first harness) is superseded by LEADERS-CORE's. It is kept only for `IRON_CAPITAL_K`.
