# TOWNLIFE-canopy: audit of the Canopy Ruins (base `main` 9e8795e)

Scope: the six towns (Mossgate, Rootfall, Highbough, Reefmouth, Sinkward, and Sunspire the venue),
the eight routes, the twelve service interiors and the region's quests. Each finding cites the file
it comes from. Verdict per owner problem: **real**, **partly real** or **not real here**.

## 1. Most towns have the same layout: real

Five of the six towns are the same template: a full-width trail band 3–5 rows tall across the
middle of the map, and 4 × 3 `HHHH` house blocks with `rrrr` roofs in one row above and one row
below the band, with single `T` trees sprinkled on the open ground.

| Town | Evidence | Shape |
| --- | --- | --- |
| Mossgate | `world/mossgate.area.ts` rows 11–13 are the trail band (`_` × 34); house blocks at rows 6–8 and 16–18 | band + two rows of blocks |
| Rootfall | `world/rootfall.area.ts` rows 14–16 band; blocks at rows 7–9 and 19–21; a spur north to the hall | band + two rows of blocks |
| Highbough | `world/highbough.area.ts` the canopy (rows 2–17) is distinct, but the ground level (rows 19–29) is the same band + blocks | band + two rows of blocks under a canopy |
| Reefmouth | `world/reefmouth.area.ts` rows 10–14 band; blocks at rows 4–6 north; the river fills rows 18–26 | band + blocks, water south |
| Sinkward | `world/sinkward.area.ts` rows 12–15 band; blocks at rows 5–7 and 18–21; the sinkhole is a rectangle in the north-west | band + two rows of blocks |
| Sunspire | `world/sunspire.area.ts` arena court north, an open plaza south with one building at each end | distinct (venue), but a bare, mirrored plaza |

Every town also enters from the left edge on the band, so the first screen of each town looks the
same. The service buildings are the same 5 × 4 footprint everywhere (`content/_lib/services.ts`,
`BUILDING_W`/`BUILDING_H`); every other house is a 4 × 3 `house` block with the region's single
`roof` colour (`world/legend.ts`: `H`, `r`).

## 2. Towns and travel are boring, no story on the way: real for most routes

Story on the routes before this track (`world/*.area.ts` objects, `world/scripts.ts`,
`story/spine.ts`, `story/hooks.ts`):

| Route | What happens there | Story beat? |
| --- | --- | --- |
| Fernroot Trail | Counter Tamsin (the bird-count quest's find) | yes, one |
| Broadgrass Savanna | a traveller with a tip; trainers | no |
| Lianaway | the Pyramid Hall door; a traveller with a tip | no (a hall is not a beat) |
| Aqueduct Run | the Ministry survey camp (optional scene `canopy-survey-camp`) | yes, one |
| Reef Shallows | a beachcomber with a tip | no |
| Scrubreach | the nomad's rack; a traveller with a tip | no |
| Frostcap Ascent | a climber with a tip | no |
| Caldera Rim | the hall door; a walker with a tip | no |

Six of eight routes carry no story beat. Route trainers' lines mention the region's events in 9
of 114 intro/after/defeat lines (`trainers/route.ts`); the rest are generic. The main story
(`story/spine.ts`, "The Loom") plays only in towns and the sinkhole.

## 3. Battle intro: not this track's (BATTLE-INTRO)

## 4. Building layouts identical, inside and out: real

- All twelve service interiors are the shared 13 × 10 rooms from `content/_lib/services.ts`
  (`CARE_GROUND`, `STORE_GROUND`): `world/*-mending-house.area.ts` call `mendingHouseArea(...)`
  and `world/*-store.area.ts` call `canopyStore(...)` (`world/store-regular.ts`), which only adds
  one NPC at a fixed tile. Same size, same décor, same arrangement in every town.
- No other building can be entered. The `H` house blocks are solid with no door; the only
  enterable buildings are the services and the six halls.
- Exteriors: every house is the same 4 × 3 `house` block with the same roof colour.

## 5. No quests and no town stories that lead to quests: real

`world/scripts.ts` defines one side quest, "The bird count" (Rootfall → Fernroot Trail, a talk
find). Mossgate, Highbough, Reefmouth, Sinkward and Sunspire have no quest. Several townsfolk
already state a local problem (Young Pim: "the birds went quiet… can you find out why?"; Sailor
Brann: "the skiff-pullers are scared to swim"; Fisher Kell: "hear that hum") but none of them
leads anywhere.

## 6. What the genre's mainline games do, as principles (no franchise content)

Principles only, drawn from how the genre is usually built:

1. Each town has one idea you can say in a sentence, visible from its first screen (a harbour on
   piers, a town around a hole, a village around a pond).
2. Routes are short stories: a person with a problem, a blocked path with a reason, a trainer who
   comments on what is happening, a side nook with something in it.
3. The main plot leaves marks on the map between story scenes (people reacting, small events).
4. Side quests are small and local, given by someone who lives there, and pay modestly.
5. Interiors keep their function readable (counter where you expect it) but differ in size and
   in one or two pieces of décor that say where you are.

## What this track fixes

Towns (1, 4), route beats (2), interiors (4) and quests (5). Limits found while auditing, which
need shared code (listed in `STATUS.md` under "Needs from CORE"):

- No per-object `when` on NPCs, so a roadblock person cannot step aside after a story flag.
- No script command or expression that reads the party, so a "show me a Kindrel" quest cannot be
  checked; catch quests here use a scripted wild battle's `caught` outcome instead.
- No new key items can be added outside `content/items`, so fetch quests reuse existing items.
