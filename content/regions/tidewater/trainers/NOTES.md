# Tidewater trainers, halls and wild tables (track T24)

Data lives here and in `../habitats/tidewater.ts`; the validators and the region sim are in
`tests/sim/regions/tidewater/`. Everything is plain data (like `region.ts` and the habitats): the
content registry has no `region` or `area` packs yet, so `trainer` and `hall` packs would fail its
reference checks. When regions are registered, `TIDEWATER_TRAINER_DEFS` and `TIDEWATER_HALLS` can
be wrapped in `defineContent('trainer' | 'hall', TRAINER_PROVENANCE, …)` as they are.

## Counts

| What                     | Count                                                                                                     |
| ------------------------ | --------------------------------------------------------------------------------------------------------- |
| Halls                    | 6, each with a master and 3 hall trainers (24 trainers)                                                   |
| Route and town trainers  | 34, in 16 areas (every route, town and underground area)                                                  |
| Faction battles          | 6 battles, 8 Preservation Order trainers (scout, lookout, sentry, two divers, two weir saboteurs, Teague) |
| High Council             | 4, plus the champion                                                                                      |
| Championship inputs      | 12 returning named trainers, 56 culture names, 64 roster families                                         |
| Authored trainers, total | 71 (64 stand in the world; the sentry, Teague, the High Council and the champion are staged)              |
| Wild forms               | 84 of 84 wild-obtainable catalog forms spawn; 200 of 200 catalog forms obtainable                         |

Catalog forms by how they are obtained: 84 wild (every stage-1 form), 111 by evolution under
conditions the region meets (its climates, its weathers), 5 legendaries by their events.

## Halls (story order)

| #   | Hall           | Theme          | Master                 | Format  | Team | Band ‰  | Story ‰ |
| --- | -------------- | -------------- | ---------------------- | ------- | ---- | ------- | ------- |
| 1   | Stiltmoor      | water, grass   | Nell Garrow            | singles | 4    | 220–240 | 100     |
| 2   | Upriver Mill   | doubles        | Ines and Clemence Vane | doubles | 4    | 320–340 | 250     |
| 3   | Lantern Market | electric       | Jory Pask              | singles | 5    | 420–440 | 400     |
| 4   | Saltreach      | bug and poison | Hesper Quayle          | singles | 5    | 520–540 | 550     |
| 5   | Headwater      | ice            | Tobin Kerrow           | singles | 6    | 620–640 | 700     |
| 6   | Cinderfen      | fire           | Sable Wickett          | singles | 6    | 720–740 | 800     |

At k = 0 the masters' aces are levels 10, 14, 18, 22, 26 and 30; the High Council 38–40 and the
champion 40. At k = 7 they are 327–390. `TIDEWATER_AREA_PLAN` holds each area's story and band
window; every placed trainer sits inside its area's windows.

## Validators (tests/sim/regions/tidewater)

- `trainers.test.ts`: ids, lines, AI profiles, classes and held items; catalog-only forms, with
  a pin (`formOverride`) exactly where the story stage lands on a branch that leaves the catalog;
  stage by story position, also on the built teams at k = 0 and k = 7; AI tier, kit tier, class
  and held items for k = 0..7 against §3.1; `validateRegionHalls` green with six halls; one
  hall and its master in every hall area; hall levels and story rising; specialisation;
  placements on open tiles with the region still reachable and every trainer reachable; faction
  battles and the doctrine through `doctrineCtx`; the championship inputs.
- `wild.test.ts`: catalog-only, wild-obtained stage-1 slots; brief climates; every catalog form
  obtainable; rarity; `validateRegion` on the real catalog with `formClimates`.
- `walk.test.ts`: the region walked in story order at k = 0 and k = 7: every NPC and wild level
  inside the band, masters rising hall by hall above their hall trainers and every earlier
  route, wild levels below the following halls, council and champion at the top, and a legal
  63-entrant roster (validated, built, catalog-only at k = 0) that starts the championship.

## How the playable slice switches to this data (not done here: `src/game/slice` is not ours)

1. **Trainers.** Replace `TRAINER_SPOTS` in `src/game/slice/world.ts` with
   `TIDEWATER_TRAINER_PLACEMENTS` (positions) and `TIDEWATER_TRAINER_DEFS` (definitions): the
   placement has the same fields (`areaId`, `x`, `y`, `facing`) plus `trainerId`. Pass the defs
   to `sliceDb(trainers)`; `trainerTrigger` works unchanged per placement, with `format` from the
   def. Keep Wren (campus, the hub has no Tidewater trainer) or move her to the hub's own data;
   Pell's role on the Stiltmoor boardwalk is taken by Ada (`tidewater-stiltmoor-ada`). Pell's tile
   (30, 14) and the healers' tiles stay free.
2. **Families.** Wren and Pell use pilot families (`nutgrub`, `puffwick`, `raggard`), which are not
   in the Tidewater catalog. The slice's starters are pilot forms too; the region's trainers use
   catalog families only.
3. **Halls.** Add `TIDEWATER_HALL_IDS` to `TIDEWATER_REGION.hallIds` (`content/regions/tidewater/region.ts`,
   the world track's file) so `nextHall` and `regionHallsComplete` see them. Hall battles use
   `hallBattleRequest(hall, env)`; hall trainers are ordinary trainer battles.
4. **Story battles.** `tidewater-order-sentry` and `tidewater-teague` now exist. The story's
   `tidewater-championship-final` stand-in should become the championship flow
   (`createChampionship` with `TIDEWATER_CHAMPIONSHIP.councilIds` and `championId`, entrants from
   `generateEntrants` with `TIDEWATER_ROSTER_FAMILIES`, `returning` and `names`).
5. **Wild.** Nothing to do: `TIDEWATER_HABITATS` keeps its ids and zones, now with catalog forms.
   The slice's `sliceDb()` already prefers the real forms.

## What the engines could not express (proposals for the contract owners)

- **No hall-trainer role.** Hall trainers use `route` (prize, AI and kit of a route trainer). A
  `hallTrainer` role between `route` and `hallMaster` would let them scale like the hall.
- **Branch choice ignores the region.** `memberForm` draws a branch at random among forms of the
  same stage; 20 Tidewater families can branch into a form that belongs to another region's
  catalog (for example `tarnewtle` → `tarthicket`). Authored trainers pin those forms; generated
  entrants avoid those families (`TIDEWATER_ROSTER_FAMILIES`), and returning trainers are chosen
  among those whose teams cannot branch out. Proposal: let `ScalingCtx` carry the region's catalog
  (or an `allowForm` predicate) so the engine draws only allowed branches.
- **Pins outlive the story position.** `formOverride` is fixed, so a returning trainer fielded as
  an entrant (story 900) keeps its route-era pin. Every pin here is a final form, so it is never
  below the entrant's stage; a stage-relative pin (`branchOverride`) would be cleaner.
- **Faction battle shapes are not in the contract.** `FactionBattle` (single, endurance,
  two-on-one, story, boss) and `DoctrineData` are local to this module; the halls engine's
  `FactionDoctrine` matches `DoctrineData`. A contract type would let the battle flow read them.
- **Placements are not in the contract.** `TrainerPlacement` is local; the slice lays NPCs over
  compiled areas the same way. A shared placement type, or trainer objects in area sources, would
  remove the duplication.
- **Evolution by habitat is not tied to a catalog.** A Tidewater `tarslink` in a forest habitat
  meets `tarthicket`'s condition although that form is Iron Capital's. The evolution engine may
  want a region check like the one proposed for teams.
- **The Dominion fights no battles here**, by the bible (a partial reveal through the Ministry of
  Works). If the story wants a Ministry encounter, it is a one-trainer addition to `factions.ts`.
