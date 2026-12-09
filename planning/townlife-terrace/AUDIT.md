# TOWNLIFE-terrace: audit of the Terrace Highlands (before)

Base: `main` at 9e8795e. Scope: the six towns (Barleygate, Stepvale, Mistcloister, Ropehang,
Saltstair, Mirrormere), the eight routes, and the service interiors. Evidence is quoted from
`content/regions/terrace/**` and `content/_lib/**` at that commit. Each owner problem is marked
**real**, **partly real** or **not real here**.

Region graph (from the seams and warps):

```
campus arch → Barleygate ─(seam)─ Stepvale ─ barley-terraces ─ prayer-flag-ridge ─ cloudwood ─ Mistcloister ─(seam)─ Ropehang ─ cinder-gorge ─ dustwind-plateau (dead end)
                                     │                               │                 │
                                     └ broken-aqueduct ─ Saltstair    └ icefall-pass ─ glacier-lake ─ Mirrormere ─ court
                                                                           └ ice-caves      (monastery-cellars under cloudwood / Mistcloister)
```

## Problem 1 — most towns have the same layout: **real**

Five of the six towns are the same picture: a straight two- to four-tile main road across the
middle of a rectangle, with rectangular `H` house blocks lined up above it and below it, and
the 5 × 4 service buildings dropped into gaps.

| Town | Map rows | Shape (from the `ground` layer) |
|---|---|---|
| Barleygate (`barleygate.area.ts`) | 36 × 19 | Road rows 10–11 west→east; three 5 × 4 blocks above (rows 2–5), three below (rows 13–15). A grid. |
| Stepvale (`stepvale.area.ts`) | 44 × 28 | Road rows 13–14 west→east, a 2-wide road north to the hall and south off the map; `H` blocks above and below. |
| Ropehang (`ropehang.area.ts`) | 44 × 26 | Road rows 12–14 west→east onto the bridge; `H` blocks above and below on the west half; the east half is one solid chasm. |
| Saltstair (`saltstair.area.ts`) | 44 × 28 | Road rows 14–15 west→east; `H` blocks above; the lower half is one rectangle of water. |
| Mirrormere (`mirrormere.area.ts`) | 44 × 30 | A `+` cross of roads; `H` blocks in the four quadrants; everything is `n` snow. |
| Mistcloister (`mistcloister.area.ts`) | 40 × 30 | The only different one: a big `N` monastery block and the hall north of a 4-wide road. Still road-across-the-middle with blocks above and below. |

No town has a landmark the player can walk around or into except the halls. The houses
(`H`, tile `house`) have no doors: `grep -c "D" ` finds one door per town, the hall's.
Problem 1 is real for all six; Mistcloister least.

## Problem 2 — towns and the travel between them are boring, no story on the way: **real**

- Every story scene plays in a town, a hall, the ice caves or the cellars
  (`story/hooks.ts` `TERRACE_SCENE_HOOKS`). None plays on a route. The routes Barley Terraces,
  Prayer-Flag Ridge, Cloudwood, Broken Aqueduct, Cinder Gorge, Dustwind Plateau, Icefall Pass and
  Glacier Lake carry trainers, pickups and one tip-giving traveller each (`TERRACE_TRAVELLERS`
  in `world/scripts.ts`), and that is all.
- Route trainers' lines are generic (`trainers/routes.ts`): "Every flag carries a wish. Mine is a
  good battle." Only two of 32 refer to the region's trouble (glacier-lake: "The ice is thin
  this year", "The lake is rising"). None reacts to the dam, the evacuation, the rig or the
  Continuum's people on the road.
- The one side story on a route is the existing quest's talk find (Emeric on Prayer-Flag Ridge).
- No roadblock, no hidden side area, no route gimmick beyond the travel items' tiles.
- Dustwind Plateau is a dead end with nothing at its end except the treads counter.

## Problem 3 — handled by track BATTLE-INTRO; not audited here.

## Problem 4 — building layouts identical and repetitive, inside and out: **real**

- Outside: every mending house and store is the same 5 × 4 footprint with the same roof, stamped
  by `withServices` (`content/_lib/services.ts`, `BUILDING_W = 5`, `BUILDING_H = 4`). The
  ordinary houses are plain `H` rectangles with one `roof` colour everywhere.
- Inside: all twelve service interiors are one of two 13 × 10 grids (`CARE_GROUND`,
  `STORE_GROUND` in `services.ts`). The town files are one-liners:
  `stepvale-mending-house.area.ts` = `mendingHouseArea({ town: 'stepvale', … })`. The same
  people stand on the same tiles in all six (`visitor` at 2,7; `resident` at 10,5; coach at
  10,7; `shopper` at 9,7). Only their lines differ.
- No other enterable building exists in the region: no home, guild room or landmark interior.

## Problem 5 — no quests, no town stories that lead to quests: **partly real**

- One side quest exists: "Word from the ridge" (`FLAG_TENDER_QUEST`, Barleygate → Prayer-Flag
  Ridge, a talk errand, reward Wool Scarf). Five of six towns have no quest.
- The towns do have local colour that hints at stories (the goats that won't go up, the mill
  wheel running backwards, the fisher's sunken mooring post, the lake watcher counting steps,
  Holt's distrust of the dam), but none of it leads anywhere: all are `T.folk` lines.
- Quest kinds: only "find a person". No fetch, battle, catch, escort or story-step quest.

## Problem 6 — learn from the genre without copying: guidance, applied in the fixes

What the genre's mainline games do that this region lacks, stated generically:
1. Each town has one silhouette you remember (a tower, a harbour, a plaza) and a layout built
   around it, not a road with boxes.
2. Routes carry a small event: a person in trouble, a rival or villain grunt doing something
   visibly wrong, a blocked path with a reason, a side path you notice on the way back.
3. Service buildings are standard inside so they read at a glance, but the town around them,
   and its homes, are local.
4. Town side stories start from a named person with a problem and pay off with something small
   and useful.

## Things that are fine and must not regress

- Warps, seams and hall doors link both ways; `validateRegion` is fully green
  (`tests/sim/world/terrace.test.ts`).
- The Barleygate arch → mending house walk is ≤ 12 steps (`terrace-entry.test.ts`).
- The entry e2e walks east from the Barleygate spawn into Stepvale and back west
  (`tests/e2e/world/terrace-entry.spec.ts`), so the Barleygate main road and Stepvale's west
  seam stay straight and open.
- Fast travel lands on the step south of each mending house door
  (`src/game/campaign/fastTravel.ts`), so doors keep opening south.

## Constraints found that shape the fixes

- Area objects have no `when` condition for NPCs (`src/contracts/area.ts`): an NPC cannot
  appear or leave with a flag, so a roadblock that a story step clears cannot be built without
  an engine change. Recorded under "Needs from CORE" in `STATUS.md`; routes use events that
  work today instead (people whose lines and actions change with flags, side paths, quest
  finds, trainer lines).
- Keepsake items live in `content/items/keepsakes.ts` (not this track's folder); quests here use
  existing items or talk finds. A keepsake request is listed for CORE.
- The script engine already runs `battle` (a trainer id) and `wildBattle` (with a `caught`
  branch) from any interact trigger, so battle and catch quests need no engine change.
