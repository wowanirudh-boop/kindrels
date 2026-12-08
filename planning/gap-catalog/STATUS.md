# GAP-CATALOG (track CATALOG): status

Branch `claude/gap-catalog`, based on `claude/integ-w28`, with `origin/main` merged (no file changes: main is behind integ-w28). Rule closed: design document §4 v0.50 (800 forms; 200 per regional catalog, 60 exclusive and 140 shared; 480 exclusive, 320 shared and 1,120 shared entries overall). Decisions: `planning/decisions/gap-catalog.md`.

## Done

1. **Eight regional catalogs as content.** `content/catalog/regions.ts` computes them at load from `content/catalog/plan.json` (the solved slot plan and its 360 family bindings) and the families' data, and registers them as `catalog` content (`CONTENT.catalogs`). Nothing is listed by hand, so changes to the plan or to the families flow in (EVO, LEGENDS, a rebinding). A slot form resolves to the bound family's form with the same stage and parent slot, preferring the same types. A test pins the result to the family-data tool's resolution, slot for slot.
2. **874 vs 800.** The 74 extra forms are the **32 pilot A/B families**. The plan binds none of them to a slot, and their field indexes are 801 and up, under integ-creatures' 2026-12-07 decision to keep them outside the catalog as extras. They are not variants, regional forms or legendaries: all 40 legendaries are in the plan. The design document counts "distinct obtainable creature forms" in the catalogs, so this is encoded as a class of forms **outside the catalog**:
   - `validateCatalogCounts(db, rules, { outside })`. Outside forms are not counted and are not `uncatalogued-form`. A catalog listing one is `outside-form-in-catalog`. The option is additive, so existing callers are unchanged.
   - `CATALOG_EXTRA_FAMILIES` holds the families bound to no slot. A test requires them to be exactly the 74 forms not in any catalog, all with index above 800 and none legendary.
   - Nothing was deleted. One obtainability conflict remains (below).
3. **Catalog screen.** In a region (`world.activeRegion`), the in-world Catalog opens on that region's catalog: 200 forms, with the families and forms line. A **scope** button (`filter-scope`) switches to the **national catalog** and back. On campus or in the hub it opens on the national view and has no scope button. The national view has the 800 catalog forms, plus any outside form the player has seen or caught (for example an old campus partner), so nothing owned is hidden. A region's view never lists an outside form. The region filter's "all" option now reads "National catalog".
4. **Validator on.** `tests/sim/catalog/regional.test.ts` runs `validateCatalog` (counts, evolution graph, stat bands, obtainability with the region packs' habitats, learnsets) on `CONTENT` and requires no issues. It also pins these membership rules:
   - every habitat spawn is in its region's catalog, so EVO's rare evolved spawns must land in a region that catalogs them;
   - every region's `starters.ts` trio is in that region's catalog (no effect until STARTERS-DATA lands; its 24 forms already pass: checked against `origin/claude/starters-data`);
   - the 40 legendaries are exclusive, 5 per region;
   - an evolved form is only listed where its pre-evolution is;
   - exclusive families are whole.

   `npm run catalog-report` now reads habitats from the region packs. Before, it read none, because `CONTENT.habitats` is empty.

## Numbers (from `node tools/catalog-report/run.mjs`)

| Count | Actual | Target |
|---|---|---|
| Catalog forms | 800 | 800 |
| Outside the catalog (pilot extras) | 74 (32 families) | — |
| Exclusive forms | 480 | 480 |
| Shared forms | 320 | 320 |
| Shared entries | 1,120 | 1,120 |
| Per region | 200 forms, 60 exclusive, 140 shared, 200/200 obtainable | 200 / 60 / 140 |
| Habitat spawns outside their region's catalog | 0 | 0 |
| Report issues | 0 | 0 |

## Tests

- Sim tests: `tests/sim/catalog/regional.test.ts` (12) and `tests/sim/catalog/screen.test.ts` (3); the validator unit test for `outside` is in `src/engine/progression/validators/validateCatalog.test.ts`.
- Browser test: `tests/e2e/screens/catalog-regional.spec.ts`, two tests on desktop, phone-portrait and phone-landscape. With the existing catalog-map, slice-menu and menu-w1 specs: 61 passed, 2 skipped (the existing "battle speed (measured)" skip).
- `npm run check` passes: typecheck, lint, layers, purity, namescan, and 261 test files (4,151 tests).

## Deferred

- The region packs' own `*_CATALOG` exports are left as they are, because the region tracks own those files. Tidewater's and First Wilds' versions list spawns only and feed `catalogRosterFamilies`. Switching them to `CONTENT.catalogs` is a one-line change per region, for the region tracks or the integrator.
- Regional catalog numbers (1–200 within a region): not in the design document or ui-ux. Rows keep the national field number.
- The ui-ux "Family" filter of the Catalog is outside this track.

## Integrator ruling needed

1. **Seven pilot forms are obtainable but outside the 800.** The old campus trio and its evolutions are Brimbub → Brimboil, Dripseed → Stiltsprout → Mangrovern, and Puffwick → Beaconbill. They reach players through:
   - `STARTER_FORMS`: old saves' campus partner, `&partner=` test starts and the title art;
   - STARTERS-CORE's `FALLBACK_STARTERS`, until STARTERS-DATA merges.

   The design document's 800 means "distinct obtainable forms", so 800 catalog forms + 7 obtainable extras = 807. Options:
   - (a) Keep it. Once STARTERS-DATA merges, no new game obtains them, and the 7 remain only as a legacy for old saves and tests. Recommended, no content change.
   - (b) Swap the three pilot families into plan slots of the same shape, replacing production families. Changes the roster.
   - (c) Delete the pilot families after migrating old saves. Needs an owner decision: it reverses the 2026-12-07 keep.
   - (d) Raise the target to 874. A GDD change (major, owner).
2. **Shared families spread per form.** Some shared stage-1 forms are in more regions than their final; for example a regional final is listed in only one or two of its root's regions. A player can therefore evolve a form into one that is not in the current region's catalog. The design document is silent. Kept as the plan solved it. Rule if this should instead be "a family's forms share their regions", which would need a plan re-solve.
3. **Rival teams use pilot families** (Glacinip, Forgling and Kiteray in `content/story/rivalTeams.ts`). Once seen, these forms join the player's national view (801+), which is the reading taken. The alternative is to hide outside forms that were only seen, and to show them only once caught.
