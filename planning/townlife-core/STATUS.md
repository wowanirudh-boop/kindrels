# TOWNLIFE-CORE status

Branch `claude/townlife-core`, from `main` at 9e8795e. Owner direction v0.69 (design/GDD.md sections 4, 7, 16 and the change log).

## Done

- GDD v0.69: owner direction in sections 4 (towns, routes, interiors), 7 (local stories and quests), 16 (pre-fight line once) and a change-log row dated 2026-12-09.
- Anti-sameness checks, `tests/sim/townlife/`:
  - `analysis.ts`: the four measures (town layout similarity, route beats, quest givers, service-room clones).
  - `report.test.ts`: prints every offender and passes. `npm run townlife-report` shows the output.
  - `enforce.test.ts`: with enforcement off, each check must be no worse than its baseline count (a ceiling, so the problem cannot grow); with enforcement on, no offender is allowed.
  - `config.ts`: the switch `TOWNLIFE_ENFORCE` and the `BASELINE` counts.
- Baseline: `BASELINE.md` (65 similar town pairs, 35 routes without a beat, 39 towns without a quest giver, 100 towns sharing a service room).

## How the integrator turns enforcement on

1. Merge the eight TOWNLIFE-<region> pull requests.
2. Run `npm run townlife-report`; every list should be empty.
3. Set `TOWNLIFE_ENFORCE` to `true` in `tests/sim/townlife/config.ts` (the line `export const TOWNLIFE_ENFORCE: boolean = false || ...`), and run `npm run check`.
4. To try it before that edit: `TOWNLIFE_ENFORCE=1 npx vitest run tests/sim/townlife`.

Until then, a region track that fixes offenders may lower the matching `BASELINE` count in the same pull request; nobody raises it.

## Region needs (from planning/townlife-*/STATUS.md "Needs from CORE")

None read yet.
