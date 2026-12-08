# TOWNLIFE-iron-capital: audit (2026-12-09)

Base: `main` at `9e8795e`. Scope: `content/regions/iron-capital/` only. Each finding names the
files that show it. "Real" means the owner's problem holds in this region today.

## 1. Most towns have the same layout: **real**

Seven of the eight towns (`foundry-ward`, `canal-ward`, `old-quarter`, `grainhold`, `quarrytown`,
`portwatch`, `timberfall`, all `world/<town>.area.ts`) are 44 × 30 maps built on one template:

- a three-tile north–south road at columns 20–22, from the top or bottom wall;
- a three- to five-row east–west road at rows 13–17 (12–17 in Portwatch, Timberfall);
- rectangular `B` blocks of 5 × 4 to 13 × 6 in the four quadrants the cross leaves;
- the hall a 10 × 6 block in the north-east quadrant with its door in the bottom row, column
  29–35 (`hall-door` at (35, 8), (33, 6), (31, 8), (29, 8), (30, 8); only Old Quarter and
  Quarrytown put it north-west);
- the mending house and store stamped as 5 × 4 boxes onto leftover quadrant space
  (`withServices(...)` at the end of each file).

What varies is the ground character (`.`, `y`, `p`), one band of water on the west (Canal Ward,
Portwatch) or a pine border (Timberfall). Seen from above (`shots/<town>-map.png`), every town is
"a plus sign with boxes". Cinder Gate (`cinder-gate.area.ts`, 32 × 24) is a single main street
and differs, but it is also a straight road with boxes either side.

No town has a landmark that the map itself shows. The clock tower (Old Quarter), the lighthouse
(Portwatch), the sawmill (Timberfall), the quarry (Quarrytown), the harvest-fair ground
(Grainhold) and the locks (Canal Ward) exist only as a sign, a crate or one `C`/`O` tile.

## 2. Towns and travel are boring, no story on the way: **real for routes, partly for towns**

Routes (`smelter-road`, `slagfield`, `depot-row`, `frostline-pass`, `harvest-lane`,
`quarry-track`, `tideway-cut`, `sawmill-trail`): each has one route sign, one hiker or traveller
with a two-box generic tip (`world/scripts.ts` lines 443–470), three trainers (`trainers/routes.ts`)
and a pickup or two. `tideway-cut` has no person at all. Trainer lines are about the trainer, not
about the conscription lottery, the depots or the Iron Fleet.

Story beats exist on only two routes: `depot-row` (the spine's depot scenes, `story/spine.ts`)
and `slagfield` (the optional smokestack-yard scene). Smelter Road, Frostline Pass, Harvest Lane,
Quarry Track, Tideway Cut and Sawmill Trail carry none. There is no roadblock, no side area with
a reason to visit, and no faction or rival scene between towns.

Towns: each town has a one-scene arrival (`story/spine.ts`, `canalWard` … `timberfall`: one or two
`say` boxes), so there is some local colour, but nothing leads anywhere.

## 3. Battle intro: not this track's (BATTLE-INTRO).

## 4. Building layouts identical inside and out: **real**

- All 16 service interiors are the shared template: `mendingHouseArea(...)` and `storeArea(...)`
  in `content/_lib/services.ts`, called unchanged from `world/<town>-mending-house.area.ts` and
  `world/<town>-store.area.ts`. Same 13 × 10 room, same counter row, same mat, same notice text.
  The only local touch is the store regular (`world/services.ts`) and the tip lines.
- All seven halls (`world/*-hall.area.ts`) are one 18 × 14 room (`ironHallLegend` changes only
  colours). Hall trainers stand at the same four spots in six of them (`trainers/halls.ts`).
- No other building can be entered. Homes, the clock tower, the lighthouse, the co-op, the
  foreman's shed, the sawmill: all solid `B` blocks.
- Exteriors: every non-service building is the same `brick-building` tile under the same `roof`
  overhead, whatever the town's climate (farm, quarry, forest, harbour).

## 5. No quests and no town stories leading to quests: **real**

`IRON_CAPITAL_QUESTS` (`world/scripts.ts` line 1234) holds one side quest, "Word from Bolt"
(Foundry Ward → Depot Row, a talk errand). No other town has a quest; no quest is a battle, a
catch, a find-a-person or a multi-step story errand. Ten gifts (`T.gift`) exist, but a gift is a
hand-out, not a quest.

## 6. Learning from the genre (without copying)

What the mainline games of the genre do that this region lacks, stated as general patterns:
towns built around one landmark that also sets the town's shape; routes with a reason in the
world for a block (a crowd, a closed gate, a broken bridge) that the story clears; a faction
seen doing something on the road before you meet them in town; side areas off a route that pay
for a detour; NPCs whose small problems send you down the next road. All the content below is
original to the Iron Capital's own story (the lottery, the depots, the Front in the metro, the
Iron Fleet).

## Not real / out of scope here

- Warps, seams and service doors all work (tests pass on `main`); nothing to fix.
- Creature data, hall rosters, the spine's order: unchanged by this track.
