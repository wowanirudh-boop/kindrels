# Sky Shelf town-life audit (track TOWNLIFE-sky-shelf)

Base: `main` at 9e8795e. Region folder: `content/regions/sky-shelf/`. Each finding gives the
file evidence. Verdicts: **real**, **partly real** or **not real** in this region.

## 1. Most towns have the same layout: **real**

Four of the six towns are the same template, re-skinned by ground tile only:

| Town | Shape (from the `ground` rows) |
|---|---|
| `tethergreen.area.ts` (32 × 30) | Rounded island; two 5 × 3 `H` houses top-left and top-right, two bottom-left and bottom-right; one plaza; the seam road crosses rows 14–16. |
| `anchorrest.area.ts` (44 × 30) | Rounded island; `L` hall block top-centre; one `H` house in each corner; a 16-wide paved plaza; road on rows 14–16. |
| `driftmere.area.ts` (44 × 30) | Same: hall top-centre, a house in each corner, central plaza, road rows 13–16. Only the gondola stub on the west edge differs. |
| `lattice.area.ts` (40 × 30) | Same: hall top-centre, Works block top-right, two houses at the bottom corners, central plaza, road rows 12–16. |
| `undershore.area.ts` (44 × 30) | Different: an open paved shelf over a beach and sea. But it is one flat `.` field with three blocks dropped on it; no streets, no waterfront structure. |
| `halo-spire.area.ts` (40 × 30) | Different (a plaza under the spire), but the same "hall top-centre, a building at each side, plaza in the middle" arrangement. |

The service buildings are placed by `withServices` as identical 5 × 4 blocks (`content/_lib/services.ts`),
so even the two "different" towns end up with the same pair of red-roof and blue-roof boxes.
The `H` houses all carry a `D` door tile but no warp: none can be entered.

## 2. Towns and the travel between them are boring, no story on the way: **real for 5 of 7 routes**

Objects on each route (from the area files; trainers from `trainers/routes.ts`):

| Route | Story content before this track |
|---|---|
| `meadow-steps` | One beat: Surveyor Tam, the find of "The sink posts" quest. Otherwise a hiker, a traveller, 4 trainers with flavour lines. |
| `orchard-rise` | None. A hiker, a climber who tells you about the grapple line, 4 trainers. |
| `kiln-atoll` | None. A surveyor's tip, the Survey Pick, 3 trainers (one line "starstone dust"). |
| `lee-scrub` | None. A traveller and the sand-walker (tips), 3 trainers. Dead end with nothing to find but pickups. |
| `frostcap-reach` | None. A hiker's directions, 4 trainers. The haul road to the Works shows no hauling. |
| `gravity-falls` | One beat: the Wardens' marker stone (story scene `sky-shelf-falls`). |
| `shattered-isle` | Trainer lines mention the broken island; no NPC event, no side area. |

Route NPCs speak only tips ("walk through the tall meadow…"); no person on a route reacts to a story
flag except Tam. Nothing on a route shows the region's plot (the academy recruiting, ore going to
the Works, the grey coats on the lifts) where the player can see it.

## 3. Battle intro: not this track's (BATTLE-INTRO).

## 4. Building layouts identical inside and out: **real**

- Every mending house is `mendingHouseArea(...)` with no options (`*-mending-house.area.ts`, all 6
  files are the same three lines): the 13 × 10 `CARE_GROUND` of `content/_lib/services.ts`.
- Every store is `skyShelfStore(...)` (`world/services.ts`): the shared `STORE_GROUND` plus one
  NPC at (3, 7). Six identical rooms.
- No other building has an interior. The 18 `H` houses (3 to 4 per town) are walls with a
  painted door.
- Outside, every house uses the one `house` tile and colour (`legend.ts`), always 5 × 3.

## 5. No quests and no town stories that lead to quests: **mostly real**

`world/scripts.ts` exports one side quest, `SINK_POST_QUEST` (Anchorrest → Meadow Steps, a talk
errand). Five of six towns have no quest. The towns do have a lot of good local material that
leads nowhere: Lattice's lineman says "Ida’s Pip came back from the labs too big and too quiet",
Driftmere's Student Ari took an academy scholarship, Halo Spire's Scholar Iven worries what the
scholarships cost, Tethergreen's kite kid says the string gets shorter. These are town stories
without a quest.

## 6. Learning from the genre (no franchise material)

What the mainline games of the genre do that this region lacks, stated generally:
- each town has one idea you can name in three words, carried by its layout and one landmark;
- routes carry the plot between towns: the villain faction is seen at work on the road before
  the town where you fight it;
- small optional errands start from a person with a visible problem in town and end on a route;
- interiors are few in kind but each is dressed for its owner.

## Not problems here

- Warps, healers, stores and hall doors all work (`tests/sim/world/services.test.ts`,
  `entry-sky-shelf.test.ts` pass on the base).
- NPC lines are already short, named and flag-reactive (track NPC-REGION).
