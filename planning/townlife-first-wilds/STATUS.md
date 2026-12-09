# TOWNLIFE First Wilds: status

Branch `claude/townlife-first-wilds`, from `main` at 9e8795e. Audit: `AUDIT.md` (problems 1, 2,
4 and 5 are real here; 3 is BATTLE-INTRO's). Owned paths only: `content/regions/first-wilds/`
and this folder.

## Towns (goal A: identity, landmark, layout shape)

| Town | Theme and landmark | Layout shape (before → after) |
|---|---|---|
| Wayhearth | Hot-spring gate village; a hot stream running from the north rocks under the road's bridge into terraced pools | Was close to the other regions' gate villages (layout check 0.56–0.60 against four of them). Now: a gate square by the arch, one lane east over the stream's bridge (row 12 stays straight for the intro walk), daub houses scattered up the slope, the bathhouse by the pools, an enterable bathhouse. |
| Emberroot | Forge town on a cooled lava flow; the **Old Hearth**, a sunken crater with fire bowls round the vent | Was the shared template (hall top-centre, straight road, centre plaza). Now: west causeway over a lava channel, road bending south round the crater, the hall on a basalt shelf to the north-east, smithy row on the lava bank, the fleet's fenced vent field in the south-east. Clay-red roofs. |
| Stonecircle | The old meeting place; a real **ring of standing stones** round the green and the Speaking Stone | Was a straight cross of roads through a plaza with scattered stones. Now: four roads stop at the ring's four gates; an oval track runs round the green inside; drystone houses with slate roofs outside the ring; terra hall north-west; fenced fields south-east; the lore house south-west. |
| Mirror Lake | Glacier lake; the **Star Watch** hut and a fishing pier | Kept its own shape (the lake fills the west half). Snow roofs, pines, ice pillars flanking the hall, a pier out over the lake, an enterable Star Watch. |
| Reedmouth | Stilt town astride the river mouth; the **old beacon** on a shingle spit, the empty landing, a whale-bone arch | Was the shared template (identical to Rootgather). Now: the channel runs through the middle of town, crossed by the main boardwalk and a north footbridge; stilt houses stand in the water; hall west bank, smokehouses, net racks and the boat shed east bank; a pier south to the empty landing. Reed-thatch roofs. |
| Rootgather | Forest village round the **Gathertree**; the Listening Root | Was the shared template. Now: a clearing ringed by giant trees, the road looping round the Gathertree and its buttress roots, root homes under moss roofs, gardens, the hall on a mossy terrace to the north-east. |

New legend keys (`world/legend.ts`): adobe, stilt and drystone houses; five roof colours;
boardwalk, bridge, fence, steam vent, beacon, whale bone, pine, flowerbed, crop rows, ice
pillar, drying racks. All are keys the shared art kit already paints (the materials test checks).

## Interiors (goal C)

`world/interiors.ts` draws every room by hand, keeping the readable parts fixed: door in the
bottom wall, the healer in the one gap of a desk across the room facing the door with open floor
in front (the wake tile), the clerk in the gap of the store counter.

- **Mending houses** (6): sizes 11×11 to 15×9; spring house with twin pools (Wayhearth), tall
  room with fire bowls and a long rug (Emberroot), drystone with indoor stones and an off-centre
  desk (Stonecircle), ice-tiled and curtained, desk to the east (Mirror Lake), stilt boards with
  nets, door to the west (Reedmouth), moss floor and living roots (Rootgather). Each healer has a
  name (Agnes, Brannoch, Maud, Sigrid, Tove, Elowen) and each house its own notice.
- **Stores** (6): sizes 10×10 to 16×9, each with a local person besides the shopper (porter's
  boy, orb tester, supply runner, lamp buyer, rope seller, seed sorter).
- **Homes and landmarks** (6, new): Wayhearth bathhouse, Emberroot kiln forge (Kiln-smith Doro
  moved inside), Stonecircle lore house (Tale-keeper Orsolya moved inside), Mirror Lake Star
  Watch, Reedmouth boat shed, Rootgather root-singer's house. Each has one or two people.
- **Halls** (5): same size and trainer tiles (the hall tests pin them), new floor plans: fire
  bowls laid like a woodpile with a bending aisle (kindling), an inner ring of stone blocks
  (endurance), two mirrored pools (reflection), a long channel crossed only at the far end
  (patience), a grove of root pillars (origin).

## Routes (goal B: a beat on every route)

| Route | Beat |
|---|---|
| Cinderfall Road | Lorcan counts fleet carts on the lookout ledge (Wayhearth quest's find); one-time beat on entry while the nest is held: fresh ruts, Lorcan shouting the count; a rut sign. |
| Dawnstep Plain | A runaway conscript hides in the meadow; one-time beat (a figure ducks down); his lines follow the story (afraid → thinking about the camp → Rafe took him in). |
| Rimewind Pass | The cliff's roadblock gets its reason: the fleet cut the rope-holds; an Order rope warden at the foot explains and points to the grapple line; one-time beat. |
| Glacier Steps | The Glow Amber by the tarn (Mirror Lake quest's fetch). |
| Redrock Mesa | A fleet survey cart sunk in the dunes and its drover (the deep-sand gimmick in the world); he goes home once the dig is stopped. |
| Brackwater Estuary | Ferry keeper Annick at the empty mooring: the fleet took the Reedmouth ferry (why only a skiff crosses); one-time beat; the ferry returns after the story. |
| Greatroot Fringe | An Order scout watching the fleet picket from the ferns; one-time beat (the scout hushes the player; uniforms beyond the root wall). |
| Heartwood | A straggler from the drill column, sitting with a Kindrel that would not march; one-time beat (drums under the trees). |

Route and town trainers' intros were rewritten (22 of them) to talk about local events: the
carts, the cut ropes, the sunk cart, the taken ferry, the cut nets, the picket, the column.

## Quests (goal D)

All in `world/quests.ts` (and the Stonecircle one in `world/scripts.ts`), listed in
`FIRST_WILDS_QUESTS`, shown by the goal tracker as side quests. Town scripts read only
`first-wilds-` flags.

| Town | Quest | Kind | Giver | Steps | Reward |
|---|---|---|---|---|---|
| Wayhearth | The spring keeper's brother | find a person | Spring keeper Ottilie (by the spring) | find Lorcan on Cinderfall Road → tell Ottilie | Deep Salve ×3 |
| Emberroot | The capped vent | battle | Forge-keeper Bettina (smithy row) | battle Surveyor Pell in the fenced vent field → tell Bettina | Whetstone Chip |
| Stonecircle | The quiet apprentice (NPC-REGION, kept) | find a person | Tale-keeper Orsolya (now in the lore house) | find Joachim at the Fossil Cliffs → tell Orsolya | Bright Rekindle ×2 |
| Mirror Lake | A lamp for the Star Watch | fetch | Star-keeper Hedda (in the Star Watch) | pick up Glow Amber by the tarn on Glacier Steps → bring it back (taken back) | Whole Tonic ×2 |
| Reedmouth | The net-cutter | calm or catch | Net mender Gudrun (by the net racks) | talk to Netter Ilse on the pier → scripted wild battle (win or catch) → tell Gudrun | Bright Rekindle |
| Rootgather | What the roots heard | story step | Root-singer Wenna (in her house) | the Origin Tree made safe (story) → ask the origin keeper → tell Wenna | Calm Pendant |

Economy: healing items and one held item each; no crest manual, no catalyst, no sellable find
(the fetched Glow Amber is taken back). New trainer: `first-wilds-surveyor-pell`
(`trainers/quests.ts`), unplaced, battled from the quest NPC's script, band [100, 140] at
story 60 like Cinderfall Road's trainers.

## Roadside healers (owner decision GDD v0.73)

Merged `claude/integ-w37` (b589d2f, a fast-forward). Four roadside healers (`T.healFolk`: they
heal, never set the wake-up point), each beside a path at a rest spot, off grass and single lanes:

| Healer | Where | Covers |
|---|---|---|
| Cairn medic Esme | Cinderfall Road (32, 10), by the cairn at the foot of the climb | Cinderfall Road (130 → 53 steps), the First Nest (162 → 77), Dawnstep Plain (120 → 86) |
| Ice-hut nurse Liv | Glacier Steps (28, 17), on the tarn shore | Glacier Steps (178 → 44) |
| Dig-camp medic Tomas | Fossil Cliffs (10, 11), by the warden's dig camp | Fossil Cliffs (138 → 55) |
| Root warden Orrin | Heartwood (31, 4), beside the path north to the Origin Tree | Heartwood (120 → 61), the Origin Tree (133 → 51) |

Worst route tile in the region now: 96 steps (Rimewind Pass), against the limit of 110. Glacier
Steps, the Fossil Cliffs and the forest end are too far apart to share a healer, so four is the
fewest. First Wilds' case in `tests/sim/campaign/heal-coverage.test.ts` is unpinned
(`it.fails` → `it`) and passes.

Checks on this tree: `npm run check` has one failure, and it is not this track's:
`tests/sim/no-grind/no-grind.test.ts` › "brings the hall team to every hall … (never
Overpowered)" expects 42 Masterful arrivals of 47 and gets 41. It fails the same way on the
integrator's base `b589d2f3` without this change (checked in a clean worktree). All five First
Wilds halls are Masterful (grade 3); the halls short of it are Tidewater's, Terrace's and
Starwell's. Left as is for the integrator: never loosen an assertion. Everything else passes
(356 files, 5781 tests). Region e2e on all three projects: 54 passed, 42 skipped (desktop-only
specs on the phone projects), 0 failed.

## TOWNLIFE-CORE merged

`claude/townlife-core` (625082d) is merged in. Every quest definition carries its `giver`; the
route beats are exported as `FIRST_WILDS_BEATS` (the loader reads `*_BEATS`). Correction: in the
first DONE commit (7db6e62) they were not wired in at all (an edit to `story/index.ts` silently
missed), so the five arrival beats did not play there; they play now, and the core's route
check, which reads the game's own trigger list, confirms every First Wilds route has a beat. With `TOWNLIFE_ENFORCE=1`, First Wilds has no offender left in any of the
four checks (similar towns, bare routes, towns without a quest giver, cloned rooms). `BASELINE`
in `tests/sim/townlife/config.ts` lowered to the counts with this branch: similar town pairs
65 → 58, routes without a beat 35 → 30, towns without a quest giver 39 → 34, cloned rooms
100 → 88.

Not yet moved onto the core API (works as is; a follow-up could adopt it): the quests use this
region's own builder (`world/quests.ts`) rather than `questChain`; the rooms use
`world/interiors.ts` rather than the `style` option; people do not yet use NPC `when` (a
returning Lorcan, a picket that steps aside); the services keep the 5 × 4 footprint.

## Needs from CORE (written before TOWNLIFE-CORE landed; 1–4 are now provided by it)

1. **NPC visibility on a flag** (`when` on `npc` objects, as items have). Without it a missing
   person cannot come home, a roadblock person cannot step aside, and escort quests cannot be
   built. The Wilds' quests are designed round this (people stay put; their lines change).
2. **A party check command** (has a form, a family or a type), for "show me a Kindrel" quests.
   The net-cutter quest uses the scripted wild battle's `caught` branch instead.
3. **Service building variants** in `withServices`: footprint size and a roof/wall variant, so
   mending houses and stores can vary outside as well as inside. They are the shared 5 × 4 block
   today; only their placement varies.
4. **Region keepsakes**: quest items live in `content/items/keepsakes.ts` (shared). The Wilds'
   fetch uses an existing mineral (Glow Amber) instead of a new key item.
5. `tests/sim/world/first-wilds-entry.test.ts` counts outdoor townsfolk only from
   `FIRST_WILDS_TOWNSFOLK`, so quest givers in `FIRST_WILDS_QUEST_FOLK` do not count; a beacon
   keeper was added to keep Reedmouth at six. Counting every interact trigger would be truer.

## Rulings for the integrator

- Surveyor Pell is role `route` with no faction (a contractor, not Fleet staff), so Dominion
  doctrine does not apply. If he should count as Dominion, he needs the doctrine's formats.
- Two held items as quest rewards (Whetstone Chip, Calm Pendant). Swap for consumables if held
  items should stay shop-only.

## Known limits

- The `shots/<town>-map.png` overviews of the region folder still show the old town maps (they
  come from a drawing tool outside this track's paths); the in-game `shots/<town>.png` of the
  redrawn towns were retaken.
- Route maps keep their generated shapes; the beats are people, signs, lines and one-time
  moments, not new terrain. A hidden side area per route would need layout work on the routes.
- Halls keep their size and trainer tiles; only their floor plans changed.

## Tests run

- `npm run check` (typecheck, lint, layers, purity, namescan, every unit test): green on the
  final tree (with TOWNLIFE-CORE merged), 303 files, 4484 passed, 1 expected fail, 14 skipped;
  `tests/sim/townlife` included, and green with `TOWNLIFE_ENFORCE=1` for every First Wilds town and route. (dependency-cruiser prints a
  TypeScript-version warning on `main` too.)
- Quests end to end on the real region triggers (a throwaway engine test, not committed since
  `tests/` is not this track's): each of the six quests runs ask → step → hand-in, its stages
  reach the end, and the reward is given.
- Hall plans: a script checks every trainer and the sign stand on open floor, every junior can
  be talked to, and the dais can be reached from the door around them.
- e2e after `npm run build:e2e`, all three projects (desktop, phone-portrait,
  phone-landscape): `tests/e2e/world/first-wilds.spec.ts` (every area, the 6 new rooms included,
  renders with no page errors; the region intro plays once), `tests/e2e/campaign/regions.spec.ts`
  (the `?test=1&region=first-wilds` start, a wild battle and a placed-trainer battle) and
  `tests/e2e/screens/catalog-map.spec.ts`: 54 passed, 42 skipped (the desktop-only specs skip on
  the phone projects by design), 0 failed.
- Frame time in the browser (1280 × 720, walking for 2.5 s): median 16.6 ms in every redrawn
  town, p95 18–20 ms, against 16.7 ms on Cinderfall Road (unchanged).
- Moved for the new maps, with their tests passing unchanged: trainer Agathe (Reedmouth, now on
  the east bank at (29, 18)); every town NPC, sign, service door and hall door in Emberroot,
  Stonecircle, Reedmouth and Rootgather. No test needed a position update.
