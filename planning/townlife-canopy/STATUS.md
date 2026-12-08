# TOWNLIFE-canopy: status

Track TOWNLIFE-canopy on `claude/townlife-canopy` (base `main` 9e8795e). Owned paths:
`content/regions/canopy/` and `planning/townlife-canopy/`, plus the two Canopy tests whose
area lists had to name the new rooms (see "Tests changed"). Audit: `AUDIT.md`.

## Towns

Every town map was redrawn by hand (`content/regions/canopy/world/<town>.area.ts`). Map sizes,
seams, the hub gate and the hall doors' targets are unchanged, so the links to the routes still
hold. Houses now come in any footprint (`withRoofs` in `world/townkit.ts` roofs them), and each
town has its own house style and roof colour (`townLegend`).

| Town | Idea and layout shape | Landmarks | Houses (style, roof) | Rooms you can enter |
| --- | --- | --- | --- | --- |
| Mossgate | A village green: a lane rings the moss pond; the trail comes in through the builders' gate stones and leaves east | moss pond with a stone islet, gate stones, bird-watch platform ("Today: none") | carved timber, moss-green leaf | mending house, store (no other door: the entry test keeps Mossgate's doors to its services) |
| Rootfall | One street that climbs over the shoulder of the Great Root, past the hall on the root shelf; a dead-end lane drops south to the honey meadow | the Great Root (giant trees ringed by ruin footings), honey meadow with hives | timber, and ruin-stone homes built into the root; bark brown | mending house, store, **honey house** |
| Highbough | Three tiers: the canopy plaza and walkway (unchanged) over a new ground floor, a round plank market around the foot tree, ringed by treehouses on stilts | the market under the boughs, the foot tree, the vine-ladder trunk | stilt treehouses, red bark; carvers' house of carved stone | mending house, store, **carvers' house** |
| Reefmouth | A town that faces the water: the quay of old aqueduct stones along the river mouth, wooden piers out into the river, the dune hill behind with the hall on its crest | the quay, four piers, the boatwright's long pier | stilt houses with reed thatch over the water, sand-walled houses on the hill | mending house, store, **boathouse** |
| Sinkward | A town that lost its middle: a crescent hugging the sinkhole's north and east lip, the old square's paving rimming the drop, the south side a slope of fallen stone | the sinkhole, the rim of the fallen square, the cellar stair | sand-walled, clay-tile roofs; the dig office in ruin stone | mending house, store, **university dig office** |
| Sunspire | A stadium town: the arena court above, three plaza terraces stepped by low ruin walls with gaps on the court gate, round the builders' sun-dial | sun-dial pillar ringed by braziers, steam vents | sun-stone brick, ochre roofs | mending house, store, **challengers' lodge** |

No two towns share a shape any more: ring (Mossgate), arch over a mass (Rootfall), vertical
tiers round a hub (Highbough), waterfront strip with piers (Reefmouth), crescent round a void
(Sinkward), stepped terraces (Sunspire). Each enters from a different side or kind of edge.

## Interiors

`world/rooms.ts` plans every room by hand; `world/townkit.ts` `room()` turns a plan into an area.

- **Service rooms (12):** every mending house and store has its own size (11 × 8 up to
  15 × 10), floor (moss, plain, planks, stone, sand) and décor (herb planters, roots through the
  wall, lamps, tide tanks and nets, fallen stones, braziers and banners), plus a local notice
  (e.g. Sinkward: "The crack in the floor appeared the night the sinkhole fell. We put a mat on
  it."). Kept for readability: the healer always stands behind a desk facing the door, the clerk
  behind a counter facing the door, with a straight walk from the door to either; the ids
  (healer, visitor, resident, coach; shop-clerk, shopper, regular) and the notice are unchanged.
  The shared `content/_lib/services.ts` interior is no longer used by Canopy.
- **Other rooms (5, new):** Rootfall honey house, Highbough carvers' house, Reefmouth boathouse
  (where the changed skiff-pullers rest by the stove, as the river scene says), Sinkward
  university dig office, Sunspire challengers' lodge. Each has two people with lines that react
  to the story, and a local sign. Listed in `CANOPY_HOME_AREAS` (`region.ts`).

## Routes: a story beat on each

| Route | Beat (new unless marked) |
| --- | --- |
| Fernroot Trail | Counter Tamsin, the missing bird-counter (bird-count quest; existing) |
| Broadgrass Savanna | Drover Kasi and the stalled herd that turns back at the river; reacts to the river scene and to the Loom stopping |
| Lianaway | Sketcher Pell copying the pyramid's carvings, which show the Loom (find for the carvers' quest), and the carving sign |
| Aqueduct Run | The Ministry survey camp (existing optional scene) |
| Reef Shallows | Pilot Mae and her overturned skiff; a changed Langlet to calm (battle quest) |
| Scrubreach | Porter Gus hauling for the dig; the Ministry's numbered survey stakes; the student's lost fossil (fetch quest) |
| Frostcap Ascent | A hidden hollow in the east rocks (one gap in a cliff ring) with Snow-watcher Ilka, who shelters the changed Kindrels that fled uphill, and a hidden Remedy Tonic |
| Caldera Rim | Apprentice Suna at the ash nests (catch quest) |

Trainer lines that now refer to local events: see the list in `trainers/route.ts` changes below.

## Quests

Module `world/quests.ts`; exported through `world/scripts.ts` (`CANOPY_QUESTS`,
`CANOPY_QUEST_FOLK`), so the goal tracker shows each step. Flags: `canopy-quest-<id>-started`,
`-found`, `-done`.

| Quest | Giver (town) | Kind | Steps | Reward |
| --- | --- | --- | --- | --- |
| Where did the birds go? | Young Pim (Mossgate) | story steps | ask the council → follow it to the dig → stop the Loom → tell Pim | 1 Bright Rekindle |
| The bird count (existing) | Birder Quill (Rootfall) | find a person | find Tamsin on Fernroot → tell Quill | 3 Rekindle Spark |
| The sketcher at the steps | Carver Ysolde (Highbough, carvers' house) | find a person | find Pell at the pyramid on Lianaway → tell Ysolde | 4 Canopy Orb |
| The capsizer | Sailor Brann (Reefmouth) | battle | calm the changed Langlet with Pilot Mae on Reef Shallows (a win or a catch) → tell Brann | 3 Remedy Tonic |
| A gap in the finds log | Student Aren (Sinkward) | fetch | find the Glider Imprint in Scrubreach → hand it over | 2 Whole Tonic |
| Fire for the vents | Vent-keeper Oro (Sunspire) | catch | catch an Oasthatch with Apprentice Suna on Caldera Rim → tell Oro | 2 Summit Orb |

Economy: every reward is a shop good, which cannot be sold back, so no sale cap is touched; no
manual, none of `CREST_MANUALS`. The fetch quest's fossil is a find (sellable), but the giver
takes it back, so the quest adds none to the economy.

## Needs from CORE

1. **NPC `when` (per-object flag condition).** A roadblock person who steps aside after a story
   step (e.g. the drover's herd on the savanna road until the Loom stops) needs NPC objects with
   `when`, as items have. Without it, Canopy has no hard roadblocks; the beats are people and
   places instead.
2. **A party check for scripts** (`if` on "the party holds form X", or a `showKindrel` command).
   "Show me a Kindrel" quests cannot be checked today; the catch quest uses the scripted wild
   battle's `caught` branch instead.
3. **Quest key items.** Fetch quests can only use existing items (the fossil); a small set of
   plain key items (a letter, a satchel) in `content/items/keepsakes.ts` would widen them.
4. **`T.store` / `T.mendingHouse` folk cap.** The builders keep at most two visitors and one
   shopper; a third local person per room would need the cap raised. The rooms carry a local
   sign instead.

## Rulings for the integrator

- Mossgate keeps no extra door: `tests/sim/regions/canopy/entry.test.ts` asserts that its only
  doors past the arch are its services. I left that design rule alone.
- `tests/sim/world/canopy.test.ts` and `tests/e2e/world/canopy.spec.ts` now also list
  `CANOPY_HOME_AREAS`: the interior count is services + homes, and the area tour opens the homes
  too. No assertion was loosened.

## Tests run

(Filled in at DONE.)
