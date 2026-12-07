# First Wilds trainers, halls and wild tables (track T24)

Plain data: `index.ts` exports every trainer (`FIRST_WILDS_TRAINERS`), its tile
(`FIRST_WILDS_TRAINER_SPOTS`), the halls (`FIRST_WILDS_HALL_DEFS`, `FIRST_WILDS_HALL_IDS`),
the faction battles, the High Council and champion, and what the 64-entrant draw needs.
Checks: `tests/sim/regions/first-wilds/`.

| Group                   | Count   | Where                                                                                 |
| ----------------------- | ------- | ------------------------------------------------------------------------------------- |
| Route and town trainers | 41      | 8 routes, 3 landmarks, 3 caverns, 5 towns (`routes.ts`)                               |
| Halls                   | 5       | one per hall building; masters 5–8 Kindrels, 2–4 hall trainers each (16) (`halls.ts`) |
| Faction trainers        | 12      | Iron Fleet: 8 grunts, 3 commanders, Marshal Kael (`factions.ts`)                      |
| Faction battles         | 7       | guard, single ×2, endurance, two-on-one, co-op with Cassia, boss                      |
| Championship            | 4 + 1   | High Council and champion; 12 returning trainers; 58 names (`championship.ts`)        |
| Wild forms              | 82 / 82 | every wild catalog form spawns; 113 evolved by evolution; 5 legendaries by event      |

## Halls

| Hall        | Element | Format  | Philosophy                         | Master                 | Band (per mille) | Story |
| ----------- | ------- | ------- | ---------------------------------- | ---------------------- | ---------------- | ----- |
| Emberroot   | fire    | singles | kindling: heat that waits          | Elder Imre Vaskel, 5   | 180–200          | 150   |
| Stonecircle | terra   | singles | endurance and memory               | Elder Halma Grist, 6   | 300–320          | 300   |
| Mirror Lake | ice     | doubles | reflection: adapt or be carried    | Elder Ylva Morrow, 6   | 420–440          | 450   |
| Reedmouth   | water   | singles | patience: the tide always comes    | Elder Oswin Tarrant, 7 | 520–540          | 600   |
| Rootgather  | grass   | doubles | origin: change earned, never given | Elder Maelis Thorne, 8 | 640–660          | 750   |

## Open points

- `region.ts` should list `FIRST_WILDS_HALL_IDS` in `hallIds` (the world track's file).
- The story outline's dragon elder (Fossil Cliffs) has no hall building; see `planning/decisions/T24-first-wilds.md`.
- The faction battle kinds (guard, endurance, two-on-one, co-op) are data here; no engine runs
  them as one encounter yet. `FactionDoctrineData` mirrors the hall engine's `FactionDoctrine`,
  which content cannot import: a contract type would remove the copy.
- Names and lines are working text for the writing pass. Kael's lines follow his cast voice note.
- `../NOTES.md` still describes the R8 stand-in table; the forms now live in `habitats/first-wilds.ts`.
