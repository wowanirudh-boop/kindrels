# T24 Terrace: minor decisions

Same columns as `planning/DECISIONS.md`.

| Date | Decision | Rationale |
|---|---|---|
| 2026-12-07 | T24 Terrace: trainers, halls and the championship roster are plain data in `content/regions/terrace/trainers/` (not registry packs: regions are not registered, so a pack's region reference would dangle); `region.ts` now lists the six hall ids. Hall order follows the story bible (Stepvale, Mistcloister, Icefall, Ropehang, Cinder, Saltstair-adaptive) at story 120–850, master aces 170–660 per mille; juniors are `route` trainers 20–50 below the master. Each area has one story position that every trainer placed there uses. | Story bible §4.3; one rule the validator can check. (T24 terrace) |
| 2026-12-07 | T24 Terrace: a member whose family branches outside the catalog at the stage story position gives is pinned with `formOverride` at exactly that stage (the validator checks the stage); the roster generator gets only families whose every form is in the catalog, since generated entrants cannot pin. Wild tables hold only `obtain: wild` forms, in climates their briefs list; evolved forms are no longer rare wild slots (R2's stand-ins had them). | Catalog-only forms; `obtain` is binding. (T24 terrace) |
| 2026-12-07 | T24 Terrace: the Continuum doctrine keeps stage bias 0 (only the Ascendancy may bias stages), leans to attrition and carries Disrupt; the Ascendancy has no battles in Terrace (it appears only "in part"). Faction battle shapes are local data (`single`, `endurance`, `twoVsOne`, `guard`, `boss`, `coopRival`) until a contract holds them. 32 route trainers, above T28's estimate of 30. | Bible §4.1, §4.3; draft §3.6. (T24 terrace) |
