# SWITCH-K status

Owner requests: (1) NPCs constantly switch when they see a type disadvantage, so limit switching for the NPCs and the player; (2) when a trainer brings out its next Kindrel, ask the player whether to switch. Base: `claude/integ-w26` (2cf03ed). Rules recorded in `design/GDD.md` as OWNER DIRECTION (v0.64); minor decisions in `planning/DECISIONS.md` (SWITCH-K rows).

## What changed

| Area | Change |
|---|---|
| Constants | `src/engine/battle/core/switching.ts`: `SWITCH_RULES` holds every number (`SETTLE_TURNS` 2, `MAX_VOLUNTARY` 3, `AI_MIN_TIER` 2, `OFFER_DEFAULT` true) and the lock and cap helpers. |
| Legal-action layer | `legalActionsOf` (engine state) and `legalActionsFromView` (agents, UI) drop voluntary switches while the Kindrel is settling or once the cap is used up. The engine rejects such a command (`IllegalCommandError`). Withdraw's switch goes through the same check. |
| Contracts (additive, optional) | `BattleRules.switchLimits` and `switchOffer` (both on in every rules preset); `SideView.own.switchLimit` ({ left, max, settling per slot }); `BattleAgent.chooseSwitchOffer` and `SwitchOfferRequest`; switch-in reason `'offer'`. |
| Engine | `KindrelState.enteredTurn` is set at every send-in except one from the offer. The side's `switches` counts only executed chosen switches. The offer is asked in `replacements()` after the foe picks and before its Kindrel lands: singles, not wild, rule on, the asked agent implements it, and the asked side is not replacing at the same time. |
| AI | `src/engine/ai/switchGate.ts`: a switch needs super-effective pressure (or no attack above "not very effective") and a switch-in that resists the threat and hits back at least neutrally. It filters plain and Withdraw switches in `ownOptions` (Smart, Expert, Master). Basic's "switch when walled by immunity" branch is removed; Wild never switched. |
| Game | Driver prompt `offer` with `answerOffer`; panel mode `offer` (Switch / Keep going, with Keep going focused; the picker; Back returns). FIX3b's `ConfirmBurst` holds Confirm during a burst. Switch command and party-picker reasons: "X is settling in: N more turn(s)", "No switches left this battle (3 of 3)". Options: "Switch offer: On / Off" (saved with the other prefs, on by default). Fixture param `foehp=<n>`. |

## AI voluntary switches per side per battle (seeded AI vs AI, `tests/sim/ai/switchStats.ts`, seeds 7000+)

| Tier, format | Battles | Before: mean / max | After: mean / max | Turns before → after |
|---|---|---|---|---|
| Smart (2), singles | 30 | 10.75 / 68 | 1.38 / 3 | 46.0 → 44.9 |
| Expert (3), singles | 30 | 8.82 / 15 | 1.73 / 3 | 40.4 → 54.1 |
| Master (4), singles | 12 | 16.58 / 36 | 1.50 / 3 | 49.0 → 37.3 |
| Expert (3), doubles | 12 | 6.92 / 17 | 1.29 / 3 | 30.6 → 26.4 |
| Basic (1), singles | 4 | — | 0 / 0 (test) | — |

Before was measured in a worktree of the base commit with the same script. Mean switches dropped by 80–91% and the maximum is now the cap. Expert singles battles got longer (40 → 54 turns), and Master battles got shorter (49 → 37). These are small samples (12–30 battles).

## Tests

- Unit, engine (`tests/sim/battles/switching.test.ts`): the lock pattern turn by turn (lead included), the cap (3), rejecting an illegal switch, no limits without the rule, faint replacement (uncounted, starts the lock), only chosen switches count, the offer (order of events, no turn between, free and unlocked), "Keep going" gives the same events as no offer, no offer in wild battles, with the rule off or for agents without the method, rejecting an illegal offer pick.
- Unit, AI (`tests/sim/ai/switching.test.ts`): a super-effective threat with a resisting switch-in is justified; an unfavourable but not super-effective matchup is refused, and tiers 2–4 do not switch there; a non-resisting switch-in is refused; Wild and Basic never switch; seeded battles stay within the cap (mean < 2.5, before 8.8).
- Changed test: `tests/sim/ai/tiers.test.ts` "Basic switches when walled by immunity" now expects no switch. Ruling B reverses that behaviour.
- Driver (`src/game/battle/driver.test.ts`): an offer in a long trainer battle, with the switch followed by the foe's send-in and the next turn, and no offer in wild battles or doubles. The replay check includes offer answers.
- E2E (`tests/e2e/battle/offer.spec.ts`, desktop, phone portrait and phone landscape, 9/9 pass): Switch → Back → Switch → pick → new Kindrel in, with only switch-out, offer switch-in and foe send-in before the next prompt; "Keep going"; a 40 ms Enter burst never opens the picker.

- Other tests updated for the new prompt (no timeouts or skips changed): the drivers in `tests/sim/slice/helpers.ts`, `tests/sim/story-runtime/endgame-*.test.ts` and `src/game/battle/turn.test.ts` answer the offer with "Keep going". `endgame-global` accepts `offer` as a prompt kind after 3 decisions. In e2e, `input.spec.ts`'s focus loop stops at the offer as it does at a replacement, and `campaign/regions.spec.ts`'s auto-player picks "Keep going" and attacks when the limits block its walled-lead switch.
- Results: the full vitest suite passed 4030/4031 on the first run. The one failure was the `endgame-global` prompt-kind check above, which now passes; campaign, curve, difficulty and acceptance sims did not move. typecheck, lint, layers, purity and namescan pass. E2E `tests/e2e/battle` passed 40/40 on desktop and phone portrait, the offer spec 9/9 on three viewports, and the campaign trainer specs 9/9 on desktop. I did not run the whole e2e suite.

## Screenshots (looked at)

- `offer-desktop.png`, `offer-phone-portrait.png`: the offer. The first capture cut the sentence on the one-line prompt ("Rival Moss is about to send…"). The full sentence now sits above the two choices, with "Switch Kindrels?" on the prompt line.
- `offer-picker-desktop.png`, `offer-picker-phone-portrait.png`: the picker. Its prompt was also cut on the phone and was shortened to "Switch in which Kindrel?".

## Open / for the integrator

- 16 engine mechanic tests use hand-built rules (no `switchLimits`) and still switch freely. Only preset-built battles (every game battle and the AI sims) have the limits. See DECISIONS.
- The AI's prediction of foe switches (`foeOptions`) does not know the foe's lock or cap, because the view shows only your own. This is a possible follow-up.
- No move, trait or item forces a switch yet. The exemption holds by construction, since only an executed chosen switch is counted.
