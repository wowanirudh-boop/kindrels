# Decision log: creatures integration

Minor decisions of the creatures integrator (same columns as `planning/DECISIONS.md`).

| Date | Decision | Rationale |
|---|---|---|
| 2026-12-07 | Post-merge batch commits ported (integ-creatures-2): brief wording from P01, P04, P06, P07, P08, P12, P15 and P16 (data regenerated), review notes from P01 and P06, P13's line-level name-scan speed-up. P04's and P14's hand tuning of `data.ts` (Terrace branch climates, Imprime snow, Itchpounce and Terrillow stat spreads, Terrillow talent paths, Taupillow and Tanglemurk habitats, four P14 catalog lines) now lives in `tools/family-data/overrides.ts`, so a rerun keeps it. The batches' own `data.ts` is superseded by the brief-aware generator output. | Follow-up to PR #82. (Integ-creatures) |
| 2026-12-07 | Late batch hand fixes ported into `tools/family-data/overrides.ts` (integ-creatures-3): P08 branch conditions (Leamstorm storm, Leachmaul hot, Lomhollow plains), P11 Promontyr 30 speed to HP, P12 Ursabrawl atk/spa swap, P16 Zodivolt storm; P13 Sedgejab "fast" brief wording (data regenerated). P04 needed nothing more. Ursabrawl keeps the generated paths (Ironfist, Bruiser, Predator), which follow its new physical spread, not P12's special-attack paths. | Mop-up after #92. (Integ-creatures) |
