# Integrator: decisions

Same columns as `planning/DECISIONS.md`.

| Date | Decision | Rationale |
|---|---|---|
| 2026-12-07 | Decision rows go in per-track files `planning/decisions/<track>.md`; `planning/DECISIONS.md` also uses `merge=union` in `.gitattributes`. | Every PR edited the shared table, so every PR conflicted with every other. |
| 2026-12-07 | **Owner direction: Git-first integration.** Track sessions verify locally (`npm run check`, `npm run build`, `npm run build:e2e` and e2e), push their branch and message the integrator with the head SHA and results; they open no PR. The integrator merges track branches into `claude/integ-*` batch branches and opens one PR per batch to main, with full CI. | GitHub runs about 20 jobs at once and each PR used 9, so 15+ open track PRs queued for hours. The owner chose this over cutting CI on track PRs. Track PRs closed unmerged between #61 and #100 were closed because their work is contained in batch PRs (#82, #91, #92, #102), not rejected. |
| 2026-12-07 | Narrowing CI on track PRs (skipping e2e) was not done: the change was refused as weakening checks, and the owner chose the Git-first route instead. Main keeps full CI on every batch. | Oversight stays on main; speed comes from fewer PRs, not fewer checks. |
| 2026-12-07 | Finished cloud sessions are archived once their work is on main or in an open batch, to stay under the concurrent session limit; archiving is reversible. | T23b-b, c and d could not start until slots were freed. |
| 2026-12-07 | Whole-game wiring split into I6 (regions, travel, trainers, halls, regional championships, wild tables, save) and I7 (story runtime for every region, rival slots, finale, endgame in game). | Region content (T24, S5) and the endgame engine (T27) were on main but the slice still ran on placeholder placements: the remaining gap between "content exists" and "playable whole game". |
| 2026-12-07 | One batch merge commit (made with `--no-edit`) lacks the session trailer; it was left as is rather than rewriting a pushed branch. | Rewriting it would need a force push. |
