# Decision log (minor decisions)

Minor decisions taken by the assistant, each with its rationale. Major decisions go to the owner and are recorded in `design/GDD.md`.

| Date | Decision | Rationale |
|---|---|---|
| 2026-12-07 | Working terms in code, data and planning documents: "hall" for each region's challenge buildings, "hall master" for their leaders, and "High Council" for the four-member stage after the 64-entrant bracket (design document sections 5 and 19). | The repository rules forbid franchise league terms outside `design/GDD.md`. These are working names; final names come with the writing pass. |
| 2026-12-07 | Adopted the resolutions in `REVIEW.md` §1 (contracts C1–C26 and the renames below the table), §2 (ownership O1–O12 and orphans P1–P14), §3 (numbers N1–N13) and §4 (fixes D1–D7, D9–D14), and the minor resolutions m1–m13 in §7. D8 goes to the owner with the story bible (M3). | The reviewer checked them against the design document and rechecked the arithmetic; none changes scope, core rules, art or story direction. |
| 2026-12-07 | Damage level term `E(L)/3`, not `/6`: a typical neutral hit takes 26–31% of an equal-level foe's HP at every level from 1 to 1000. | With the agreed stat curve, `/6` gave 13–16% per hit, about 7 hits to faint instead of the intended 3–4 (REVIEW N1). |
| 2026-12-07 | Level bands are a table equal to design document §10, plus 380–460 for the global championship (k = 8); levels use integer per-mille positions. | The formula in the trainers draft put band minimums 5 levels too high; integers avoid rounding drift (REVIEW N4). |
| 2026-12-07 | Learnset table gains levels 430 and 460. | The global championship band needs at least 2 new moves, per §10 v0.51 (REVIEW N5). |
| 2026-12-07 | Stamina carries over between High Council and final-stage battles. | §5 v0.10 forbids recovery between those battles; bench regeneration keeps it fair (REVIEW N2). |
| 2026-12-07 | No Casual-difficulty level reduction for NPCs. | §10 fixes bands; difficulty works through AI tiers, and the reduction would have slowed Casual players' progress (REVIEW N6, m6). |
| 2026-12-07 | Every championship final stage has at least one rival battle. | §5 v0.8 and v0.51 require a rival battle (REVIEW D7, m7). |
| 2026-12-07 | Expertise is stored as 0–100 points per type and converted only through `expertiseFraction(points)` (100 points = 30%). | One scale for all areas (REVIEW C8). |
| 2026-12-07 | Catalog plan: 360 families for 800 forms, as in the creature-design draft. | Its arithmetic checks out (800 forms, 1,120 shared catalog entries) (REVIEW N11). |
| 2026-12-07 | The determinism check bans `Math.random`, `Date.now`, `performance.now` and `crypto.getRandomValues` in `src/contracts`, `src/engine` and `content/`. | Wall-clock reads break replays as surely as ambient randomness; time is passed in from the game layer. |
| 2026-12-07 | dependency-cruiser parses with swc (`@swc/core`), not the TypeScript compiler. | dependency-cruiser 18.9 cannot use the TypeScript 7.0 API; checked with planted violations (engine → game, engine → Phaser, content → engine, content → Phaser), all four caught. Revisit at TypeScript 7.1. |
| 2026-12-07 | `noUncheckedIndexedAccess` is on from the start. | Array and record lookups by id are common in content code; turning it on later would mean a large retrofit. |
| 2026-12-07 | Content registers through an eager `import.meta.glob` in sorted path order; family art (`**/art.ts`) loads lazily. Modules without a content pack (briefs, plans) are ignored. | No hand-maintained index; no art in the initial chunk (I1). |
| 2026-12-07 | The registry reports problems as issues instead of throwing; a test requires `CONTENT_ISSUES` to be empty. | Every problem is listed at once, not just the first (I1). |
| 2026-12-07 | Content files write ids as plain strings; the define helpers brand them and the registry checks format and every reference. | Less boilerplate in thousands of content entries, same safety (I1). |
| 2026-12-07 | Positions inside bands are integers in per mille everywhere (routes, halls, trainers, story position). | No floating-point drift between machines (I1, REVIEW N4). |
| 2026-12-07 | The volatile status "taunted" is renamed "provoked"; capture actions name the orb by `orbId`; `CaptureMethod` gains `'npc'`. | Avoids a franchise-specific term flagged in REVIEW D4 (I1). |
| 2026-12-07 | Evolution conditions: expertise in points (`minPoints`); the stat-comparison condition is dropped; habitat conditions take a climate or the underground flag. | One expertise scale; habitats follow the six-climate rule (I1). Reversible if a family needs a stat condition. |
| 2026-12-07 | `CpRules.perTurn` is renamed `maxCallsPerTurn`; `BattleRules` gains `objective` (defeat all, guard an ally, survive) and `carryStamina`. | Clearer names; carry-over per N2 (I1). |
| 2026-12-07 | Rival, faction, class and Call ids are open (branded) sets. | Their counts wait on owner questions M3 and M5 (I1). |
| 2026-12-07 | `completedRegionCount` counts regions with status `'complete'`. | One definition for every caller (I1). |
| 2026-12-07 | Climates per form live in the family's data (`FamilyData.habitats`). | One source for habitat facts (I1). |
| 2026-12-07 | `SeedNpcExpertise` returns a new Kindrel; `LevelMoveset` is bound to a content database by a factory. | Pure functions, easier to test (I1). |
| 2026-12-07 | Stamina costs and learnset level slots stay with their owning tracks (combat, T4), not in contracts. | Contracts hold shapes and frozen shared tables only (I1). |
| 2026-12-07 | `AreaId` stays a flat kebab id, not `<region>/<area>`. | Changes to `ids.ts` had to be additive while T1 was building on it (I1). |
| 2026-12-07 | The name scan checks each line as written and with camelCase split, hashes joined phrases too, scans `design/` (except `GDD.md`) and `.github`, and prints only hash prefixes. Phrases split across a line break are not caught. | Catches identifiers as well as prose without ever printing a franchise term (I1). |
| 2026-12-07 | The settings slice gains `alwaysDay`. | Accessibility option from the UI draft (I1). |
