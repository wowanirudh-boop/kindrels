# TOWNLIFE-fjord: status

Track TOWNLIFE-fjord, branch `claude/townlife-fjord`, base `main` at 9e8795e. Owner direction of
2026-12-09 (problems 1, 2, 4, 5 and 6). The audit is in `AUDIT.md`; all four problems were real
here. Paths touched: `content/regions/fjord/` and this folder only.

`towns-overview.png`: the six new town layouts side by side (top: Gullwick, Harrowhaven,
Pinecrest; bottom: Beaconholm, Steamholt, Northsound), drawn from the map sources (red roof =
mending house, blue roof = store, slate blue = hall).

## Towns (goal A, C)

Every town map is redrawn by hand (`world/<town>.area.ts`), each with its own roof colour
(`fjordTownLegend(roof)` in `world/legend.ts`) and its own rooms behind real doors. No town keeps
the old "street through the middle, a row of 5 × 4 blocks above and below" template; a new check
(`townlife.test.ts`) fails if a town has more than one full-width open row or two towns of the
same size share 80 % of their open-ground shape.

| Town | Theme and shape | Landmarks | Enterable rooms (besides services and hall) |
| --- | --- | --- | --- |
| Gullwick (30 × 22) | Gate village as a cove hamlet: a shelf above a little cove; the lane runs east from the arch, then the cliff stair climbs to the cliff-top road into Harrowhaven. Grey-blue roofs. | Gull Rock in the cove; stilt net-sheds on the boardwalk; the brick gull loft (the gull post, letters by wing while the ferry is down). | Gull loft (Gull keeper Torhild, quest), Gran Hilde's bake-house. |
| Harrowhaven (44 × 30) | Harbour town round a basin: upper town and the hall's paved plaza on the hill, the harbour stair down to the quay, the fish market, jetties. Red-brown roofs. | The evening ferry leaning on the Harrow rocks in the basin mouth (a skiff can land on its deck: hidden salvage); the fish market; the sea-wall lookout. | Boatwright's shed (skiff on the slip), Old Maren's cottage. |
| Pinecrest (40 × 28) | Ring road round the old grove; the ghost hall stands inside the grove between two great pines. Treehouses on stilts outside the ring; lake and skiff pier east. Moss-green roofs. | The grove and its two great pines; the climbers' hut on the glacier trail; the skiff pier. | Climbers' hut (Hut warden Rolv, quest), Sigga's treehouse. |
| Beaconholm (40 × 28) | Headland town: the cliff lip on the west, the lower terrace (smithy, metal hall, mending house), a switchback up to the lighthouse on the point, a stair down to the boat sheds and the harbour. Slate roofs. | The lighthouse and keeper's yard; Ketil's brick forge; the boat sheds and the cave stair. | The lighthouse lamp room (four empty perches; Lamp apprentice Eskil, quest), Ketil's smithy. |
| Steamholt (40 × 28) | Spa ring: the whole town round one round hot spring (the Great Steam) with a boardwalk ring; four spokes (vent road west, flats road east, the fire hall north, the bathhouse south). Ochre roofs. | The Great Steam; steam vents; foot pools in the corners. | The bathhouse (Bath keeper Gunhild, quest; sand treads at its door), Old Torun's house. |
| Northsound (44 × 28) | Bunting avenue: from the market plaza a paved avenue hung with bunting runs north to the arena gate and south to the ferry pier; the doubles hall on the east terrace. Plum roofs. | The arena with its stands; the bunting avenue; the herring racks on the quay. | The bracket office (Records clerk Ingvild, quest). |

**Interiors.** All 12 mending houses and stores are now hand-drawn per town (`world/rooms.ts`
plus one file each): sizes from 11 × 8 to 15 × 10, timber, stone or tiled floors, and local
furniture (a hearth and net rack in Gullwick, a three-basin fountain in Harrowhaven, stoves in
Pinecrest, lamps and pillars in Beaconholm, warm pools behind the desk in Steamholt, banners and
pillars in Northsound) and a local notice. The healer and the clerk still stand in the gap of a
counter facing the door, so every house reads at once. 11 new rooms (`FJORD_ROOM_AREAS` in
`region.ts`) each have a local person or detail.

**Kept as they were:** every warp id (`hall-door`, `mending-door`, `store-door`, `cave-stair`,
`hub-gate`), every NPC and object id the scripts, the story hooks and the tests name, the travel
items (Reed Skiff, Grapple Line, Glow Lantern, Dune Treads), the venue's arena floor at (22, 5),
Gullwick's mending house within 12 steps of the arch and the intro's "red-roofed house" line.
Seam rows changed only between Gullwick and Harrowhaven (now the cliff road, rows 4–5, both
sides); all other seams keep their rows.

## Routes (goal B): story on the way

`story/routes.ts`: one scene on every route, played the first time the player steps onto its road,
carried with the story triggers (`fjordStoryTriggers`), because the region pack loads only
`interact` triggers from `world/scripts.ts`. Each scene's person stands on the route
(`FJORD_ROUTE_FOLK` in `world/townlife.ts`) with lines that change with the story flags.

| Route | Beat |
| --- | --- |
| Harrow Strand (Harrowhaven → Heather Moor, Kelp Sound) | Ferry passenger Ruth camps by the road with her cases; she was aboard when the ferry hit the rocks, and found a Front leaflet in her case. Skerry's perch (Gullwick's catch quest) is here. |
| Heather Moor (→ Pinecrest, Cliff Walk) | A Copperhold ore cart crosses the moor road, pulled by grey, slow Kindrels; Cart hand Geir shrugs ("Tired? Who isn't?"). After the mine: he regrets not asking; after the story: he is learning to herd sheep with Eirik. |
| Pine Isles (side area from Pinecrest) | A bell from the far isle: Hermit Bergljot saw four lights fly low to the sea caves the night the lamp went dark (foreshadows the clue). Hidden side area: the far isle, by skiff, with the hermit and the hut's amber. |
| Kelp Sound (Harrow Strand → Beaconholm by water) | The Front's boat moored at the drowned church. **Roadblock:** until Morrow sends the player (`fjord-clue`), Front deckhand Una turns them back from the church porch (warp to the islet's south shore); the church sign stays in reach. |
| Cliff Walk (Heather Moor → Beaconholm) | At the whale-bone arch a gust tears leaflets loose; Front lookout Freya: "We ask Kindrels what they want. Somebody has to." |
| Glacier Field (Pinecrest → Vent Fields) | Ministry of Supply Surveyor Klara stakes the ice for a copper road ("The Ministry doesn't ask how."). |
| Vent Fields (→ Steamholt) | A mine cart Kindrel sleeps in harness by a warm pool; Mine hand Torgeir: "It can't stop, so it sleeps here." The miners' pool (Steamholt's battle quest) is here. |
| Basalt Flats (Steamholt → Northsound) | Carter Frode's wagon of arena-stand timber is stuck in the black sand: "Nobody cheers with the lamp dark." After the story: the town digs him out. |

Gullwick and Harrowhaven are joined directly (no route between them). Nine route trainers' lines
(`trainers/route.ts`) now refer to local events: the ferry, the luggage on the strand, the night
carts, the four lights, the Front boat, the leaflets, the Ministry flags, the sleeping mine
Kindrels.

## Quests (goal D)

Every town starts at least one quest; kinds are mixed. All use the existing side-quest shape
(flag stages, `*_QUESTS` in `world/scripts.ts`, shown by the goal tracker); the givers' scripts
live in `world/townlife.ts`. Rewards are shop goods only (orbs, tonics, one held charm): no
`CREST_MANUALS` entry, nothing sellable, so the find-sale caps are untouched.

| Town | Quest | Kind | Giver | Steps | Reward |
| --- | --- | --- | --- | --- | --- |
| Gullwick | Skerry comes home | Catch | Gull keeper Torhild (gull loft) | Catch Skerry, the gull post's runaway flier, at its perch on Harrow Strand (scripted wild battle, `tinsbill`, band 80–120; only a catch ends the step); tell Torhild. | 3 Squall Orbs |
| Harrowhaven | A word for Eirik (NPC-REGION, unchanged) | Find a person | Old Maren | Find Eirik on Heather Moor; tell Maren. | Sight Lens |
| Pinecrest | Amber for the hut | Fetch | Hut warden Rolv (climbers' hut) | No lamp oil since the lighthouse went dark: fetch glow amber from the far Pine Isle (appears once asked); bring it back. | 3 Dusk Orbs |
| Beaconholm | Four empty perches | Story steps | Lamp apprentice Eskil (lamp room) | Ask Keeper Morrow what happened (`fjord-lighthouse-visited`); find where the beacon Kindrels went (`fjord-clue`); tell Eskil. | Calm Pendant |
| Steamholt | The miners' pool | Battle | Bath keeper Gunhild (bathhouse) | Drive the hot-tempered wild Kindrel (`kettoad`, band 560–620) out of the mine Kindrels' soaking pool on the Vent Fields (win or catch); tell Gunhild. | 2 Stamina Draughts |
| Northsound | A name in big letters | Story steps (crests) | Records clerk Ingvild (bracket office) | Win three crests (chalk); win all six (ink); show Ingvild. | 2 Whole Tonics |

Each quest is played to its reward in `content/regions/fjord/townlife.test.ts` with the real script
engine (a catch quest that is only won does not finish; story-step quests wait for their flags).

## Needs from CORE (TOWNLIFE-CORE)

1. **Keepsake items for fetch quests.** `content/items/keepsakes.ts` is shared. The fetch quest
   uses `glow-amber` (a mineral find, handed back to the giver, so no net change). Proper key
   items would read better: `gull-post-bag`, `amber-lamp-lump`. Not blocking.
2. **Non-interact triggers from `world/scripts.ts`.** `buildPack` keeps only `on: 'interact'`
   triggers; the route scenes ride on `fjordStoryTriggers` instead. A shared way for regions to
   ship `enterTile` scenes with the region pack would be cleaner. Not blocking.
3. **A party check for "show a Kindrel" quests.** There is no script command or flag that reads
   the party (type or form), so a "show me a Ghost Kindrel" quest is not possible; this track
   used a scripted catch instead. Proposal: a namespaced command `party.has { type | form }`
   with `then`/`else`.
4. **NPCs that appear or leave on a flag.** Only items have `when`. Route people therefore stay
   put after their story ends (their lines change instead); a `when` on NPC objects would let
   the Front deckhand leave Kelp Sound after the lieutenant's battle.
5. **Roof colour per building.** Tiles dedupe by key per area, so one area has one roof colour
   (this track varies it per town). A few roof keys (`roof-slate`, `roof-turf`, `roof-tile`) in
   the shared materials table would let houses inside one town differ.

## Rulings for the integrator

- Minor decisions taken (recorded here, as the decisions log is shared): the Kelp Sound roadblock
  uses a `warp` back to the islet's south shore rather than a push, so it works while sailing;
  the quest givers in rooms (gull loft, hut, lamp room, bathhouse, bracket office) count as
  "town NPCs"; new NPC names avoid every Fjord trainer's name.
- `FJORD_AREAS` grows by 11 rooms (`FJORD_ROOM_AREAS`); the area-tour e2e reads the list.
- One new test file outside the region folder: `tests/sim/regions/fjord/townlife.test.ts` (the
  layer rule forbids content tests importing the engine). It is Fjord-only and touches no shared
  test.
- The service interiors are self-contained (`world/rooms.ts`) and do not use `withServices` or
  `mendingHouseArea`; when TOWNLIFE-CORE's per-town interior API lands, these rooms can move onto
  it unchanged (same warp ids `mending-door`/`store-door`/`entrance`, same NPC ids). The quests
  use the existing flag-stage shape and can be re-expressed with CORE's multi-step quest kinds.
- Against the integrator's notes (2026-12-08): no Fjord town keeps the full-width road band; the
  hall is no longer always top-third (Pinecrest's sits inside the grove, Steamholt's on a spoke,
  Northsound's on the east terrace); Gullwick no longer matches the other gate villages; quests
  are not all "check on a relative". Not done here: rival beats on routes (rival slots belong to
  the story spine and the scheduler), and a region-wide route gimmick beyond what the tiles
  already give (the fjord's water, cliffs, dark caves, deep sand).

## Tests run

- `npm run check` (typecheck, lint, layers, purity, namescan, all unit tests): passed,
  298 files, 4455 passed, 1 expected fail, 14 skipped.
- Fjord sims inside it: `tests/sim/world/fjord.test.ts` (links, reachability with items, venue
  floor, hall doors), `tests/sim/regions/fjord/*` (entry, walk, trainers, wild, the new
  townlife test), `tests/sim/story/fjord.test.ts`, `tests/sim/world/services.test.ts`,
  `tests/sim/world/towns.test.ts`, `tests/sim/world/fast-travel.test.ts`,
  `src/game/world/render/materials.test.ts` (every new tile key has art).
- e2e after `npm run build:e2e` (stale previews killed), projects desktop, phone-portrait and
  phone-landscape: `tests/e2e/world/fjord.spec.ts` (every Fjord area, the 11 new rooms included,
  renders with no page errors: passed on desktop; the spec skips the phone projects by design),
  `tests/e2e/campaign/regions.spec.ts --grep fjord` (test start, wild battle, trainer battle:
  passed on desktop; desktop-only by design), `tests/e2e/screens/catalog-regional.spec.ts`
  "opens on the current region" (`&region=fjord`): passed on all three.
- Browser look: screenshots of the six towns and several rooms, no page errors
  (`content/regions/fjord/shots/`).
- Not verified in a real play-through: the scripted wild battles of the catch and battle quests
  in the browser (covered in the script engine by the townlife test), and the church-porch warp
  while sailing.

## Roadside healer (owner decision GDD v0.73; integrator, 2026-12-09)

Merged `claude/integ-w37` (b589d2f3). The only Fjord stretch over `LONG_STRETCH_STEPS` (110) was
the Pine Isles' far north-east corner (112 steps, 3 tiles). One roadside healer covers it:
**Herb keeper Gyda** at the hermit's landing on the far isle (`pine-isles`, (42, 8), on needles
beside the skiff landing, off the thrift and not on a single lane), scripted with
`T.healFolk` (heals, no `setRespawn`), two short boxes, the farewell pointing back to Pinecrest's
mending hut. `tests/sim/campaign/heal-coverage.test.ts`: Fjord's case unpinned (`it.fails` → `it`)
and passing. `npm run check` re-run after the merge (result below).

**`npm run check` after the merge: 2 failures, neither in Fjord's own checks** (356 files;
5780 passed, 51 expected fail, 14 skipped):

1. `tests/sim/no-grind/no-grind.test.ts` › "brings the hall team to every hall …" (expected 41
   ≥ 42): fails the same way on a clean `claude/integ-w37` (b589d2f3). Pre-existing; not this track.
2. `tests/sim/balance/starwell-first-hall.test.ts` › "a camp medic on the Glass Dunes …": its guard
   `expect(firstLeg('fjord').medicBefore.size).toBe(0)` now reads 3, **because of Herb keeper
   Gyda**. `firstLeg` (`tools/balance/naive.ts`) puts every placed trainer in any area with a
   `healFolk` trigger into `medicBefore`, not only the first leg's route trainers, so the three
   Pine Isles trainers count although the Pine Isles lie past Fjord's first hall. The naive
   first-leg simulation itself does not change. The guard predates owner decision v0.73
   (roadside healers in every region), so every region adding a healer will trip it.

**Needs from CORE (6):** in `firstLeg`, keep `medicBefore` to the leg's own route trainers
(`route`), or restate that guard for v0.73. Not changed here: it is shared code outside this
track's paths, and loosening the assertion is not this track's call.
