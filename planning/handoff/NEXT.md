# Handoff: open work as of 9 December 2026 (main after PR #136)

Design doc version 0.79. Every track branch up to then is merged; no pull request is open.

## 1. Make the 32 pilot families catchable (owner decision v0.79) — not started

Read `design/GDD.md` §4 "OWNER DECISION — APPROVED (v0.79)" and `planning/pilot-obtain/REPORT.md` (option b, its impacts list and file:line evidence). The 32 pilot families (`CATALOG_EXTRA_FAMILIES` in `content/catalog/regions.ts`; 74 forms, indexes 801–874) become obtainable: 874 obtainable forms. The 800-form catalog rules (200 per region, 60/140, 480/320, 1,120) stay unchanged; the 74 are extras.

1. **Placement:** each of the 32 roots spawns in its home region (`family.homeRegion`) in a habitat whose climate its brief names (`content/families/<id>/brief.ts`). Rare or very rare, at most 5% of the habitat's total weight, after the region's first hall where a matching climate exists later in the region. Document any exception as v0.78 did. Evolved forms stay `obtain: ['evolution']`.
2. **Catalog membership:** add an exact notion of extras (for example a per-region `extras` list on the region catalog). Spawn-membership tests (`tests/sim/catalog/regional.test.ts`, `tests/sim/regions/*/wild.test.ts`) accept catalog forms plus exactly these extras, nothing else; add a test that the extras equal the 74 pilot forms.
3. **Totals** (`src/game/ui/screens/catalog/model.ts`): a caught pilot form appears in its home region's catalog view; the national total is 874; region totals include the region's extras (forms and families). Update `tests/sim/catalog/screen.test.ts`. In `tests/sim/catalog/obtain.test.ts` the pinned exception list must become empty.
4. **Learnsets:** pilot A learnsets predate the production pipeline (`tools/family-data/build.ts`, the pilot branch around line 556). Bring them to the production standard unless a test pins them; if one does, propose rather than break it.
5. Keep green, unchanged: repetition and family caps, `tests/sim/campaign/never-evolve-early.test.ts`, the v0.77 500–549 final-total band, no-grind, the difficulty snapshot, e2e.

## 2. Counter-pick harness is not weather-aware

The hall-ladder harness picks a counter team without considering the hall's weather or hazards. Terrace's Cinder master (`te-hall-cinder-master`, permanent sun) is therefore left out of the tier-4 target: the counter wins 38% in sun against 88% in clear weather. Make the counter pick weather- and hazard-aware (`tests/sim/trainers/hall-master-ladder.test.ts` and the harness it uses), then put Cinder back. If it still misses, softening the hall's permanent sun is an owner decision.

After that: per-difficulty skill-gap tables (Casual/Normal/Hard/Master) with proposed targets for the owner. A Master tier-4 win rate of 0.15 was flagged for the owner.

## 3. Smaller items

- Town identity passes 4 of 8 checks (`planning/townlife-core/STATUS.md`).
- Endgame sim tests time out at 5 s locally under full-suite load; CI passes. Investigate speed; do not raise the timeout.
- The travel desk's "suits <partner>" hint is keyed to the old campus trio (`content/hub/world/scripts.ts`, `src/game/campaign/desk.ts`).

## Reference pages (not in the repo)

- Playtest build, published from main 14c071f3.
- Kindrels Field Guide: all 874 Kindrels with stats, evolutions, habitats, moves and the type chart, exported from main 14c071f3. To refresh it, export `CONTENT` plus `worldData()` (`src/game/ui/screens/map/regions.ts`) and the art (`icon()` in `tools/art-review/pages.ts`) through a Vite SSR loader like `tools/art-review/run.mjs`.
