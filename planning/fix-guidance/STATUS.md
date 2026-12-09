# FIX-GUIDANCE status

Branch `claude/fix-guidance`, from `main` c9126585 with `claude/no-grind` (7466d005) merged for the recommended hall level.

## Done so far
1. Hall local-capture rule said in the lobby (on entering a hall whose crest is not won) and before the master's challenge, with the count: "Only Kindrels caught in the <region> may battle the master: you have N." Short-handed (N under the master's team size): a warning, the Kindrels waiting in storage, and where to catch (areas of the region with a wild Kindrel strong against the master's type). Juniors' rule checked (their battles are ordinary trainer battles: the whole party fights) and said the same way in every lobby. Code: `src/game/campaign/hallGuidance.ts`, `src/game/campaign/hallLobby.ts`; test `tests/sim/campaign/hallGuidance.test.ts`.
2. "Next:" readiness line for the next hall: master's main type, recommended level (the master's ace, NO-GRIND's `recommendedLine`/`masterfulUpTo`), eligible count.

## Known issue (not this track's)
- `tests/sim/no-grind/no-grind.test.ts` "arrival-level check" fails on main + claude/no-grind (terrace-saltstair: 13 over the ace, limit 12). It fails without any of this track's changes: main's TOWNLIFE terrace changes moved the natural XP flow. Left for NO-GRIND or the integrator; not loosened here.
