# TOWNLIFE-sky-shelf: status

Branch `claude/townlife-sky-shelf`, from `main` at 9e8795e. Only `content/regions/sky-shelf/` and
`planning/townlife-sky-shelf/` were touched. The audit is in `AUDIT.md`. The redrawn overview maps
are in `content/regions/sky-shelf/shots/<town>-map.png`, with in-game shots at `<town>.png`.

## What changed, by town

The four towns that shared the corner-houses-round-a-plaza template were redrawn by hand. The two
towns that were already different (Undershore and Halo Spire) were given real structure. Every
town kept its size, its seam rows, its warp ids, its spawn tile and the region intro's walking path.

| Town | Before | After |
|---|---|---|
| Tethergreen | Template: four corner houses and a plaza | **Ring village** round a green. Landmark: the First Tether, a standing stone at the centre, with flower beds. Kite field on the south-east rim (kite poles). The mending house is the first roof past the arch, as the intro says. Enterable: **kite loft**. |
| Anchorrest | Template, hall at the top centre | **Garrison street**: one straight road west to east, with the buildings on its north side facing it. A terrace cliff with a **grand stair** up to Starstone Hall. South of the road: the fenced **drill yard** (Hobb now trains there) and the **sink posts**, a row of gauge posts where Halde's quest starts. Enterable: **Wardens' watch-house** (sink ledger, map table). |
| Driftmere | Template, gondola stub on the west | **One winding lane** from the gondola cliff through **apple rows** round the **mist pond** and its updraft spout. Green-roofed cottages in twos and threes. Hall on the north-east rise, store in the south orchard. The ticket taker now stands by the gondola platform. Enterable: **cider press**. |
| Lattice | Template, Works block in a corner | **Street grid** (the "lattice") with **brick blocks** and smokestacks. Mindforge Hall in the middle cell. The **Works' yard** has the ore crane and ore heaps, and ore carts stand on the haul road. The mending house faces the **snow square**. Enterable: **haulers' bunkhouse** (the quest giver lives there). |
| Undershore | One open paved field with three blocks on it | **Waterfront in three bands**: the paved ledge (Twinstep Hall, the mending house, and the old engine house with two smokestacks over the root door), a **sea wall with three stairs**, and the **boardwalk** with **stilt houses** and the store on stilts. Three **piers**, with a **lighthouse** at the end of the west one. The lift islet is unchanged and still needs the skiff. Enterable: **net loft**. |
| Halo Spire | Plaza, hall at the top, a building on each side | **Radial plan**: an avenue from the lift pad to the spire door, through a round **colonnade plaza** with a fountain. The **academy quad** on the west has observatory domes. The services sit on the east crescent. Frozen gardens and Astra crystals. Enterable: **academy lecture hall**. |

Exteriors: new legend entries (`world/legend.ts`) use only tiles the shared environment set already
paints: `brick-building`, `stilt-house`, green-tinted `house`, `standing-stone`, `fence`,
`prayer-flags`, `flowerbed`, `fountain`, `stairs`, `boardwalk`, `smokestack`, `crane`, `ore-heap`,
`lighthouse` and `observatory-dome`. No new art was drawn.

## Interiors

- **12 hand-drawn service rooms** (`world/interiors.ts` builders; one area file each). Every room
  has its own size, between 9 × 8 and 15 × 11, its own floor and wall tint, its own décor, and a
  local sign:
  - Tethergreen: a cottage with a framed tether rope.
  - Anchorrest: the Wardens' infirmary, with cots and a duty board.
  - Driftmere: an orchard house with planters.
  - Lattice: a stone room with braziers and a heater.
  - Undershore: a plank room with a tide basin, nets and the tide marks.
  - Halo Spire: a hall with pillars and crystals.
  - The stores: a village shop, the Wardens' depot, an apple market, the company store (with a Works
    order slip), a ship's chandlery and a championship shop.
- What a player relies on did not change. The healer and the clerk stand in the gap of a counter
  that runs across the room facing the door. The tile in front of the counter is free, and a
  beaten player wakes there. The NPC ids are the shared ones (`healer`, `visitor`, `resident`,
  `coach`, `shop-clerk`, `shopper`, `regular`).
- **6 new interiors**, one per town: kite loft, watch-house, cider press, bunkhouse, net loft and
  lecture hall. They hold 8 new residents with lines that react to the story flags.
  `SKY_SHELF_HOME_AREAS` in `region.ts` lists them.
- `world/services.ts` now only exports `STORE_REGULAR`. The old shared-store helper is gone.

## Quests (6: one per town, 5 new)

Quest progress shows in the existing side-goal line, through the script engine's `quest` command
and staged objectives. The new quests are built in `world/townlife.ts`: the find-a-person quest
uses `sideQuest`, and the others use a small staged builder with the same giver-script shape.

| Town | Quest | Kind | Giver | Steps | Reward |
|---|---|---|---|---|---|
| Tethergreen | Lio's kite | catch | Kite kid Lio (kite field) | Talk to Kite girl Pim on Meadow Steps. She starts a scripted wild battle with the meadow Kindrel that ran off with the kite string. Only a catch frees the string: a win or a flight lets you try again. Then return to Lio. | keen-orb ×3 |
| Anchorrest | The sink posts (existing, NPC-REGION) | find a person | Post keeper Halde (now at the sink posts) | Find Tam on Meadow Steps, then return | summit-orb ×3 |
| Driftmere | The pickers' word | battle | Gardener Sol (apple rows) | Beat picker Fenn and the picker twins, both placed trainers on Orchard Rise, then return | whole-tonic ×1 |
| Lattice | Too big, too quiet | story step + fetch | Hauler Ida (bunkhouse) | Find out what the Works do (`sky-shelf-lab-core-seen`), then bring a remedy tonic for Pip | rekindle-spark ×2 |
| Undershore | Down the root door | find a person (underground) | Diver Rhys (middle pier end) | Find Apprentice Nell in the hollow core's root, then return | whole-tonic ×1 |
| Halo Spire | The slow way | battle | Scholar Iven (outside the lecture hall) | Beat Bastian, the academy hopeful on the Shattered Isle, then return | summit-orb ×2 |

Economy: no manual (nothing from `CREST_MANUALS`), no travel item and no find. The rewards are the
same consumables the region's gifts already give, in small numbers. Each quest pays once: the done
flag is set in the same script as the `give`.

## Route beats (one or more on every route)

Each beat is a person whose lines change with the story flags (`ROUTE_BEATS` in `townlife.ts`):

| Route | Beat |
|---|---|
| Meadow Steps | Grey coat Fenwick at the Kiln wind lift: the Ministry holds the lift engines. Kite girl Pim and the kite thief (Tethergreen's quest). Surveyor Tam (Anchorrest's quest). |
| Orchard Rise | Recruiter Aurel hands out academy leaflets (Theo signed up). The two picker trainers are the targets of Driftmere's quest. |
| Kiln Atoll | Cutter Brask's academy survey crew, and a survey stake beyond the climb wall: the core is being cut. |
| Lee Scrub | Hermit Oda at the far dead end: the islands tilt, and the sand runs downhill. |
| Frostcap Reach | Hauler Gunn sledges stone to the Works on the ice road. |
| Gravity Falls | Scout Ansel guards the Wardens' marker stone (the story clue site). |
| Shattered Isle | Keeper Oswin on the broken island: what happens if the mining goes on. Bastian is the target of Halo Spire's quest. |
| Hollow core root | Apprentice Nell, who followed the ore carts (Undershore's quest). |

## Merged TOWNLIFE-CORE (claude/townlife-core at 625082d2)

- Merged with no conflicts. Every quest definition now carries `giver`: the staged builder sets
  it, and the find-a-person quest gets it from `sideQuest`.
- The town-life report (`tests/sim/townlife`) lists **no Sky Shelf offender**: no similar town
  pair, no route without a beat, no town without a quest giver, no cloned room.
- Four routes (Orchard Rise, Kiln Atoll, Lee Scrub, Frostcap Reach) had only reacting townsfolk,
  which the check rightly does not count as beats. Each now also has a one-time meeting on the
  path, built with `routeBeat` and exported as `SKY_SHELF_BEATS`: torn academy leaflets, fresh
  core cuts, sand running downhill, and a stone sledge bound for the Works.
- The `BASELINE` in `tests/sim/townlife/config.ts` is lowered to the counts on this tree (65→59,
  35→31, 39→35, 100→88). None was raised.
- Not yet adopted, and left for a follow-up: the CORE quest-chain API, NPC `when` (it would allow
  a real roadblock that clears), the keepsakes, and the `mendingHouseArea` style. The rooms here
  are already hand-drawn in this region's own files.

## Needs from CORE (written before the merge; most are now answered by TOWNLIFE-CORE)

1. **Conditional NPCs.** NPC objects have no `when` (only items do), so a person cannot stand in
   a gap until a story step and then leave. This track therefore built no roadblock that clears
   in-world. Request: `when?: FlagExpr` on `kind: 'npc'` objects.
2. **Catch and show events.** The game emits no script event when a Kindrel is caught, and no
   expression can read the party. A "show me a Kindrel of type X" quest is impossible, so the
   catch quest uses the `caught` branch of a scripted `wildBattle`. Request: emit
   `caught-<family>` (or `caught`) events, or a party predicate.
3. **Keepsakes for Sky Shelf.** Fetch-and-deliver quests with their own key items need entries in
   `content/items/keepsakes.ts`, for example a kite string or Nell's lamp. The fetch here uses an
   existing item (a remedy tonic).
4. **Service exteriors.** `withServices` stamps a fixed 5 × 4 footprint with a south door and the
   shared roof colours, so the two service buildings cannot vary their outside size or roof by
   town. Request: optional `w`/`h` and a roof tint per spot.

## Rulings wanted from the integrator

- **Quest givers read trainer flags in a nested `if`.** The Driftmere and Halo Spire givers check
  `trainer-<id>-defeated` flags inside the script. The top-level `if` reads the quest's own
  `sky-shelf-quest-…-done` flag, as `sideQuest` does. `tests/sim/world/entry-sky-shelf.test.ts`
  checks only the top-level `if` against Sky Shelf flags, and it passes. If the rule is meant to
  cover nested checks too, the battle quests need a Sky Shelf flag, which needs a "report back"
  NPC or a CORE hook.
- **Minor decisions taken** (for `planning/DECISIONS.md`, which is outside this track's paths):
  (a) one extra enterable building per town, not every house, to keep the area count reasonable;
  the other houses keep painted doors.
  (b) The battle quests use existing placed trainers, not new story-only trainers, so trainer
  balance and the story-trainer checks are untouched.
  (c) Four trainers moved tiles, with their ids, teams and lines unchanged: Hobb to the drill yard,
  the Driftmere ticket taker to the gondola platform, Gerda two tiles east (the old tile is now a brick house), and Celandine into the
  plaza.

## Tests run

- `npm run check` (typecheck, lint, layers, purity, namescan, all unit tests): **passed** on the
  final tree after the CORE merge: 303 files, 4484 tests, 1 expected fail, 14 skipped,
  `tests/sim/townlife` included.
- A throwaway engine test (not committed) drove every new quest end to end: ask, the work (a catch
  that only succeeds on `caught`, trainer flags, the story flag plus a fetch that refuses without
  the tonic, the talk find), then the reward once. All 6 cases passed.
- e2e on desktop, phone-portrait and phone-landscape: `tests/e2e/world/sky-shelf.spec.ts` (every
  area loads, the 6 new interiors included), `tests/e2e/campaign/regions.spec.ts` (test starts,
  sky-shelf wild and trainer battles), `tests/e2e/screens/catalog-map.spec.ts` and
  `tests/e2e/world/fast-travel.spec.ts`: **56 passed, 40 skipped**, before and again after the CORE merge. The skips are the specs' own
  project filters. No assertion or timeout was changed.
- Frame rate: requestAnimationFrame sampled for 3 s in each town on this branch and on the base,
  headless Chromium in this container. Base: 51–59 fps. Branch: 50–59 fps. The spread between
  runs of the same build is about ±5 fps, so I see no regression, but this sample cannot rule out
  a small one (medium confidence).
- Screenshots of the six towns and four interiors: no page errors, and the new tiles render.

## Roadside healers (owner decision GDD v0.73; merged claude/integ-w37 at b589d2f3)

Two routes had tiles more than 110 steps from the nearest heal. Their only heal was back in
Driftmere, over a lift or a gondola: Kiln Atoll was 129 steps at (52,9) and Lee Scrub 122 steps
at (52,10). One healer on each route's arrival platform, where travellers land, brings every
route tile within range:

| Route | Healer | Tile | Why there |
|---|---|---|---|
| `kiln-atoll` | Lift medic Hesper (`lift-medic`) | (1, 12), corner of the wind-lift pad | The paved landing is the route's only rest spot. The tile is off the walking lane and out of the basalt trainers' sight lines. |
| `lee-scrub` | Gondola nurse Tamsa (`gondola-nurse`) | (2, 13), on the gondola platform | Off the two-tile path east. Not on scrub (a habitat). |

Both use `T.healFolk` (heal, no `setRespawn`), so neither is a wake-up point. The triggers are in
`ROADSIDE_HEALERS` in `world/townlife.ts`. Sky Shelf's case in
`tests/sim/campaign/heal-coverage.test.ts` is unpinned (`it.fails` → `it`) and passes.

`npm run check` after the integ-w37 merge: typecheck, lint, layers, purity and namescan pass.
Of 5,847 tests, 5,781 passed, 51 were expected fails, 14 were skipped and **1 failed**:
`tests/sim/no-grind/no-grind.test.ts` › "brings the hall team to every hall…" (41 halls Masterful,
42 expected). **The same test fails the same way on the base `claude/integ-w37` b589d2f3 without
this track's changes.** It counts all 47 halls in every region, and its comment points at late
Tidewater and Terrace halls. Not fixed here and not loosened: for the integrator or the no-grind
owner.
