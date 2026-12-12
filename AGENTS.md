# Working in this repository (all coding agents)

The rules in `CLAUDE.md` apply to every agent, whatever tool you run in. In short:

- **Source of truth:** `design/GDD.md`. Approved requirements are binding. Major decisions (player-facing scope, core rules, art or story direction, reversing an approved decision) go to the owner. Record owner decisions in `design/GDD.md`: bump the version in the header, add an "OWNER DECISION — APPROVED (vX.YY)" block in the relevant section and add a row to the change log. Record minor decisions, with their rationale, in `planning/decisions/*.md`.
- **No franchise names** (the well-known creature-collecting series, its creatures, items, places or league terms) anywhere except `design/GDD.md` and `planning/naming/clearance.md`. `npm run namescan` enforces this.
- **Not allowed:** creature riding; individual-value or effort-value stats. There are 19 types; the chart is `content/types/chart.ts`.
- **Tests are guardrails.** Never loosen a test, timeout, cap or baseline, and never skip a test to get green: fix the offender. Change a test only when an owner decision changes the rule, and keep the new rule exact. Re-record `tests/fixtures/difficulty/casual-normal.json` (`UPDATE_DIFFICULTY_SNAPSHOT=1`) only for an approved Casual/Normal change, and say why in the test's comment.
- **Generated data:** `content/families/*/data.ts` comes from `npm run family:data` (`tools/family-data/build.ts`, overrides in `tools/family-data/overrides.ts`). Change the generator, not only the output; `tests/sim/families/data.test.ts` compares them.
- **Kindrels Field Guide:** Whenever you change Kindrels, run `npm run field-guide`, verify the affected entries in the guide, and include any guide updates with the same change.
- **Secrets:** never put keys, tokens or passwords in files or commits.
- **Owner's preferences:** give times in IST. Be direct, label confidence, never flatter.

## Commands

| What | Command |
|---|---|
| Full check before every push (typecheck, lint, layers, purity, namescan, unit and sim tests) | `npm run check` |
| Browser tests | `npm run build:e2e` then `npx playwright test` (do not run two Playwright runs at once) |
| Dev server | `npm run dev` |
| Playtest build | `npx vite build` (output in `dist/`) |

Some endgame sim tests can hit their 5 s timeout when the whole suite runs on a slow machine; run them alone to confirm (they take 2–4 s). Do not raise the timeout.

## Workflow

Work on a branch, keep pull requests small, and merge into `main` only when CI is green.
For an authorized release, monitor GitHub Actions through the merge and verify that the checks on the merged commit on `main` pass before reporting completion.

## Where things stand

See `planning/handoff/NEXT.md` for the open work, in priority order, as of 9 December 2026.
