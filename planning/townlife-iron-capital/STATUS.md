# TOWNLIFE-iron-capital: status

Branch `claude/townlife-iron-capital`, from `main` at `9e8795e`. Audit: `AUDIT.md` (all four
owner problems in scope were real here). Scope kept to `content/regions/iron-capital/`,
`planning/townlife-iron-capital/` and one new region test file
(`tests/sim/regions/iron-capital/townlife.test.ts`, see "Rulings").

## Towns

<!-- TOWNS -->

## Interiors

- `world/interiors.ts`: region-local helpers `mendingHouse`, `store`, `room`. They build
  hand-authored rooms from ASCII with the shared ids (`SERVICE_NPCS`, `SERVICE_DOOR`,
  `SERVICE_ENTRANCE`, `mendingHouseId`, `storeId`), so `T.mendingHouse` / `T.store` triggers,
  the respawn ("wake beside the healer") and the heal command work unchanged. Every room tile is a
  tile name the environment art already paints (`content/art/environment/materials.ts`).
- Every town's mending house and store is now its own room (size, décor, arrangement, a local
  detail sign). Kept readable: the healer in a gap of a desk row facing the door with open floor
  in front; the clerk in a gap of the counter; the door on the bottom row.
- Each town's other enterable buildings: `world/<town>-<room>.area.ts`, listed in
  `world/rooms-<town>.ts` (`<TOWN>_ROOM_AREAS`, spread into `IRON_CAPITAL_AREAS`), with their
  people's lines in `<TOWN>_ROOM_FOLK` (re-exported from `scripts.ts`).
- The seven halls kept one 18 × 14 plan; each now has a themed floor plan (casting floor, coil
  grid, vats, sparring rings, inner-wall maze, twin doubles courts, kilns). Trainer spots, door,
  spawn unchanged.

## Routes: one story beat each (at least)

| Route | Beat |
| --- | --- |
| Smelter Road | Scene `iron-capital-draw-notice`: the Ministry crier reads the draw notice at the road post; Matyas the vent tender (Cinder Gate's scouting errand) stands by the vents; a draw-notice sign. |
| Slagfield | (existing) the smokestack-yard scene; a drill trainer's line about the loud stacks. |
| Depot Row | (existing) the spine's depot scenes and the kennel keeper (Bolt). |
| Frostline Pass | Scene `iron-capital-frost-patrol` (after the depot visit, until draw night): the depot sergeant hunts a deserter, slowly; Private Lenz hides behind the rocks with his issued Kindrel, and his lines move on with the story. |
| Harvest Lane | Scene `iron-capital-draw-courier`: the courier's cart scatters the fields; Farmhand Vit and Grainhold's runaway Fieldbore (catch quest). |
| Quarry Track | Carter Bohus and the Citadel stone convoy sunk in the deep sand (lines change after the story); a surveyor trainer's line about it. |
| Tideway Cut | Scene `iron-capital-fleet-tender`: an Iron Fleet tender orders the channel clear; Piet on the sandbar counting "crates that breathe" (Portwatch's quest). |
| Sawmill Trail | Officer Pech's requisition crew netting the ferns for the draw quota (Timberfall's battle quest), with a warning sign. |

Six route trainers now open with a line about their road's events (`trainers/routes.ts`).

## Quests (`world/quests.ts`; Bolt's in `scripts.ts`)

| Town | Quest | Giver | Steps | Reward |
| --- | --- | --- | --- | --- |
| Cinder Gate | Is the road open? | Carter Hedvika (`cinder-carter`) | ask Matyas on Smelter Road whether the blown vents are sealed (scouting talk) → back | Keen Orb × 2 |
| Foundry Ward | Word from Bolt (existing) | Hela (`foundry-mother`) | ask the kennel keeper on Depot Row → back | Breath Bead |
| Canal Ward | Lock Nine | Lockkeeper Vesna (`canal-lockkeeper`) | battle Inspector Rauch on the lock quay → back | Sight Lens |
| Old Quarter | The Assembly petition | Petitioner Lida (`quarter-petitioner`) | names from the dockmaster (Canal Ward), the miller (Grainhold) and the sawyer (Timberfall) → back | Calm Pendant |
| Grainhold | The runaway plough-puller | Farmer Jana (`grainhold-ploughwife`) | on Harvest Lane, tire out or catch the runaway Fieldbore (wild battle; fleeing keeps it open; a catch keeps it) → back | Whole Tonic |
| Quarrytown | Kolja's long shift | Foreman Radek (`quarry-foreman`) | find Kolja past the Deep Mines' dark galleries (needs the lantern) → back | Keen Orb × 3 |
| Portwatch | The boy on the sandbar | Netmender Ola (`portwatch-netmender`) | find Piet on a Tideway Cut sandbar (needs the skiff) → back | Deep Salve × 2 |
| Timberfall | Nets in the ferns | Forester Hanka (`timberfall-forester`) | battle Officer Pech on Sawmill Trail → back | Bark Vest |

Kinds: scout a road ×1, find a person ×2, ask after a Kindrel ×1, battle ×2, catch ×1, multi-town story steps ×1.
Rewards are consumables or plain held items: no crest manual, nothing from
`CREST_MANUALS`, at most three of anything (the test checks). The two quest opponents are
script-only Dominion trainers (`IRON_CAPITAL_QUEST_TRAINERS`, `trainers/story.ts`), so the
"three per route, one per town" placement count is unchanged. Quests use the existing quest shape
(flag stages; `content/_lib/sideQuest.ts` for the talk errands) and show as side goals.

## Needs from CORE

<!-- NEEDS -->

## Rulings for the integrator

<!-- RULINGS -->

## Tests run

<!-- TESTS -->
