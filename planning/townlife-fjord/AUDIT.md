# TOWNLIFE-fjord: audit of the Fjord Isles (before this track)

Base: `main` at 9e8795e. Scope: the owner's problems 1, 2, 4 and 5 (problem 3 is BATTLE-INTRO's).
Evidence is quoted from the files as they stood at the base commit.

## Problem 1: most towns have the same layout — REAL (5 of 6 towns)

All six Fjord towns are one template with the tiles swapped:

| Town | Map | Shape |
| --- | --- | --- |
| Gullwick (`gullwick.area.ts`) | 32 × 20 | A two-row street across the middle (rows 10–11), one row of 5 × 4 blocks above, one below, a strip of sea with two piers at the bottom. |
| Harrowhaven (`harrowhaven.area.ts`) | 44 × 28 | The same: a two-row street (rows 14–15), the hall in the middle of the top row, 5 × 4 blocks either side, sea and two piers below. |
| Pinecrest (`pinecrest.area.ts`) | 40 × 26 | The same with pines: a two-row street (rows 12–13), hall top right, 5 × 4 blocks above and below. Only the north–south trail to the glacier breaks the pattern. |
| Beaconholm (`beaconholm.area.ts`) | 40 × 26 | The same: a two-row street (rows 11–12), the hall top-middle, the lighthouse is one more 5 × 4 block (`YYYYY`), sea below. |
| Steamholt (`steamholt.area.ts`) | 40 × 26 | The same: a four-row street (rows 11–14), the hall top-middle, 5 × 4 blocks either side, two hot pools below. |
| Northsound (`northsound.area.ts`) | 44 × 28 | The same: a four-row street (rows 12–15), the arena top-middle, the hall top-left, blocks and sea below. |

Every town is entered from the left edge along the street, the hall sits on the street's north
side, and every house is the identical `HHHHH` block with a `rrrrr` roof. The landmarks the
story names (the dark lighthouse, the leaning ferry on the Harrow rocks, the spa pools, the
arena, the climbers' hut) are either one more block or a sign.

## Problem 2: towns and the travel between them are boring, no story on the way — REAL

- **Routes carry no events.** The eight routes hold a sign, two or three pickups, and route
  trainers placed at run time. No route has a scripted event, an NPC with a story line, or a
  side area with a reason to visit. The only route NPC is Shepherd Eirik (Heather Moor), who
  exists for the one side quest.
- **Route maps repeat too.** Harrow Strand, Heather Moor, the Vent Fields, the Basalt Flats and
  the Glacier Field are each a full-width straight road across rows 12–15 with grass patches
  above and below (`harrow-strand.area.ts`, `heather-moor.area.ts`, `vent-fields.area.ts`,
  `basalt-flats.area.ts`, `glacier-field.area.ts`).
- **Story beats exist only at hooks.** `story/spine.ts` plays at Harrowhaven (arrival), the
  lighthouse keeper, the mine's rail sign, the cave clue, the church sign and the arena sign
  (`story/hooks.ts`). Between those points the player walks through nothing. The story's own
  set pieces (the ferry wrecked on the Harrow rocks, the Front's leaflets, Copperhold's tired
  cart Kindrels, the Ministry of Supply buying copper) are only mentioned in dialogue, never
  seen on the way.
- **Route trainers' lines are generic** ("Nothing biting today. You will do."); few refer to the
  lighthouse, the ferry, the mine or the Front.

## Problem 4: building layouts are identical, inside and out — REAL

- **Interiors:** all 12 service interiors call the shared builders: `mendingHouseArea(...)` and
  `storeArea(...)` from `content/_lib/services.ts` (e.g. `harrowhaven-mending-house.area.ts`,
  4 lines). Every mending house in the region is the same 13 × 10 room (`CARE_GROUND`) with the
  same spring, mat and two flowerbeds; every store is the same 13 × 10 room (`STORE_GROUND`).
  The only per-town difference is the people's lines.
- **No other enterable building.** Apart from the halls and the service buildings, not one
  house in the region has a door. The lighthouse, the climbers' hut, the smithy, the spa and the
  boatwright's shed are solid blocks.
- **Exteriors:** every house is a 5 × 4 `H` block with the same roof tile and colour (the
  shared `FJORD_LEGEND`'s `r`); the service buildings are the shared 5 × 4 stamp.

## Problem 5: no quests, no town stories that lead to quests — REAL (mostly)

- One side quest in the region: "A word for Eirik" (Old Maren, Harrowhaven; a talk find on
  Heather Moor; `world/scripts.ts`, `FJORD_SON_QUEST`). Gullwick, Pinecrest, Beaconholm,
  Steamholt and Northsound have none.
- Towns have problems in their lines (the ferry is stuck, lamp oil sold out, double shifts at the
  mine, the gull post, the arena waiting) but nothing a player can act on.

## Not a problem here / limits found

- Town *people* are already varied and reactive (track NPC-REGION: 27 reacting townsfolk, gifts,
  wanderers), so this track builds on them rather than replacing them.
- Only `interact` triggers are loaded from `world/scripts.ts` (`src/game/campaign/regions.ts`,
  `buildPack`). Route events that fire on entering a tile must ride on the story triggers
  (`story/world.ts`, `fjordStoryTriggers`), which the game registers whole
  (`src/game/story/triggers.ts`).
- NPCs cannot appear or vanish on a flag (only items have `when`), and there are no new key
  items to fetch (`content/items/keepsakes.ts` is shared). Quests here use existing items, talk
  finds, scripted wild battles and story flags; new keepsakes are listed under "Needs from CORE".
- Tile keys are shared (`content/art/environment/materials.ts`); one area gets one colour per
  tile key. Exterior variety uses footprints, the existing building variants (`house`,
  `stilt-house`, `brick-building`, `church-ruin`, `lighthouse`) and per-town roof colours.
