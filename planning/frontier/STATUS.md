# Track FRONTIER: status

Branch `claude/frontier`, from `main` at 9e8795e5. Scope: owner decisions of 2026-12-09 (recorded in
GDD v0.70 by track NO-GRIND): (A) set style in the post-game facilities, (B) one rental format in one
facility. (C), no loaned teams in hall trials, is context only: nothing here touches halls.

## A. Set style in the facilities

- `facilityRules` (`src/game/endgame/spire.ts`) now starts every facility battle from
  `FACILITY_SET_STYLE` (`switchOffer: false`), so the engine's v0.64 switch offer
  (`Battle.switchOffer`) never fires in the eight Horizon Quarter facilities or the Loan Ladder.
- Not changed: the battle-kind presets (`KIND_RULES`, `switchOffer: true` for every kind), so the
  campaign, halls, championships, the Crown Circuit (tournament battles do not go through
  `facilityRules`), grandmaster trials and expeditions keep the offer. A sim checks the presets and a
  trial; another plays a real Spire battle through the driver and counts zero offers, while the same
  battle with the offer on asks at least once.
- The view: `src/game/endgame/play.ts` asks the offer only when the player's preference is on and the
  battle's rules allow it (the engine already never asks; this keeps the two in step).
- Hub text: every facility panel, and the Loan Ladder panel, shows "Set style: no free switch when a
  foe sends in its next Kindrel." (`data-endgame="spire-set-style"` / `facility-set-style` /
  `loan-set-style`).

## B. The Loan Ladder (the one rental format)

### Host: the Horizon Spire, and why
- **Singles knockout is the only format where a random team is judged fairly.** The other venues add
  an objective on top of the team (a boss acting twice, survive six turns, guard a ward, endurance
  carry, a shared-type entry rule and per-set move bans, a co-op partner). With a random loaned team
  those objectives compound the luck of the draw; Lantern Archive's shared-type entry rule cannot
  even be met by a random draw from a mixed pool.
- **Three Kindrels at a fixed level 420** is already the Spire's rule, so the loan needs no new level
  rule, and a 3-member team keeps the pool small (19) and the swap choice readable on a phone.
- **It is the hub's first venue**, so the format is easy to find without a new door, attendant or
  area: the Loan Ladder appears as a second panel under the Horizon Spire (its attendant's section
  and the whole board).

### Rules (minor decisions, also in `planning/DECISIONS.md`)
| Rule | Choice |
|---|---|
| Length | 4 battles, one set (`LOAN_STREAK`); the 4th win ends the run as cleared. |
| Team | 3 Kindrels drawn from `LOAN_POOL` (19: one fully evolved non-legendary per first type, base totals 490–530), distinct families; fixed by the save seed and run number. |
| Kindrels | Level 420, the last four moves each form knows there (the trials' convention), no held item. |
| What does not count | The player's party, storage, levels, held items, bag and trainer classes (the battle gets no bag and no class). |
| Opponents | 3 from the same pool, fixed by save seed, run and battle (`facilitySeed`), independent of swaps; AI tier 3. The two sides may share a form. |
| Swap | Optional, after each win and before the next battle: one loaned Kindrel for one of the team just beaten; once per win; families stay distinct. |
| Leaving | Before the first battle the team waits (no free redraw); after a win, leaving ends the run (the ladder is one set). A loss ends the run. |
| Rules | Set style (A); full heal between battles (fresh copies each battle). |
| Rewards | Facility rules: items granted once, the first time a run reaches the streak: Thrift Knot at 2, Bark Vest at 4. No money (battle kind `facility`), no manual, no crest manual. |
| Save | The run is an ordinary facility record in the `endgame` slice under id `horizon-spire-loan`. The entry holds pool ids (`<id>`, or `<id>@<battle>` for a swapped-in one), so a waiting run resumes with its team. No loaned Kindrel is ever written to the party or storage; slice version unchanged. |

### Why not a new contract
`FacilityDef` already describes the format (entry size, level rule, set length, rewards), so the Loan
Ladder is a `FacilityDef` (`LOAN_LADDER`, content/endgame/rentals.ts) that is **not** in `FACILITIES`
(the list of eight venues is unchanged). The pool type `LoanKindrelDef` lives in the content file.

## Files
- `content/endgame/rentals.ts` (new): pool, `LOAN_LADDER`, `LOAN_STREAK`, host id.
- `src/game/endgame/loan.ts` (new): draws, enter/resume, opponent, prepare (lent battle copies, no bag,
  no classes), report (rewards, completion), swap, leave.
- `src/game/endgame/spire.ts`: `FACILITY_SET_STYLE`, `SET_STYLE_RULE`, set style in `facilityRules`.
- `src/game/endgame/hub.ts`: set-style line on every facility; the Loan Ladder panel (Borrow a team,
  Battle, Take/Give swap, Leave), shown with the Horizon Spire.
- `src/game/endgame/play.ts`: the view's offer follows the battle's rule.
- `src/game/slice/play.ts` (test hook only): `endgame().last` gains `switchOffer` and `playerUids`;
  `endgame().facilities` includes the Loan Ladder's record.
- Tests: `tests/sim/endgame/set-style.test.ts`, `tests/sim/endgame/loan.test.ts`,
  `tests/e2e/endgame/frontier.spec.ts` (desktop, phone portrait, phone landscape).

## Not done / open
- No art or venue change: the Loan Ladder has no door of its own (by design: "not a new facility").
- The pool is chosen by type and base total, not balance-tested beyond the sims here; a balance track
  may want to tune it (content only).

## Verification (final)
- `npm run check`: typecheck, lint, layers, purity, namescan pass; 299 test files, 4444 tests passed
  (1 expected fail, 14 skipped: unchanged from main).
- `tests/e2e/endgame/frontier.spec.ts`: 6/6 passed (desktop, phone portrait, phone landscape).
- Existing `tests/e2e/endgame/hub.spec.ts` and `quarter.spec.ts`: 5/5 passed on desktop.

## Follow-up after integration (integ-w33, PR #127)

Rebased on `claude/integ-w33`, which already carries the integrator's two spec edits (skip-animation
and instant-text prefs; a take whose name is new to the team).
- **Deterministic browser check.** `tests/e2e/endgame/frontier.spec.ts` now starts the save with a
  fixed seed (`&seed=41`). The seed fixes the loaned team, every opponent and every battle seed, and
  the browser's play is deterministic, so both tests take the same path every time: the Loan Ladder's
  first battle is won, then a swap. 12 of 12 local runs (three viewports, twice each) took 11–15 s
  (set style) and 23–26 s (Loan Ladder) against the 60 s limit; the timeout is unchanged. Seed 32,
  the sims' shortest greedy win, loses in the browser on every viewport, so it was not used. The loss
  path and random draws stay covered by `tests/sim/endgame/loan.test.ts`.
- **No same-family take.** `loanSwapOffer` leaves out a beaten Kindrel whose family the loaned team
  already has (with one Kindrel per family in the pool, that is the same Kindrel): it could only
  replace its own slot, which changes nothing. When every beaten Kindrel is of that kind, no swap is
  offered. `loanSwapIssues` refuses it with "Your loaned team already has that family."
