# TOWNLIFE-terrace: status

Branch `claude/townlife-terrace`, from `main` at 9e8795e. Owner direction 2026-12-09 (towns that
differ, story on the roads, varied buildings, quests). The audit is in `AUDIT.md`.

Touched only `content/regions/terrace/**`, `planning/townlife-terrace/**` and two Terrace tests
(`tests/sim/world/terrace.test.ts`, `tests/sim/world/terrace-entry.test.ts`), which gained
coverage for the new rooms and people (no assertion loosened, see "Tests").

## What changed, town by town

Every town map is redrawn by hand (`world/<town>.area.ts`); buildings are drawn in the map, not
stamped. Roofs are derived from the drawing (`world/build.ts` `roofsOver`), and the service
doors keep the shared ids, interiors and signs (`serviceDoors`), so healer, clerk, respawn and
fast travel work as before. Map sizes, seams, the hall doors' links, the Barleygate arch and the
Stepvale west seam are unchanged.

| Town | Shape and theme | Landmarks | Enterable buildings |
|---|---|---|---|
| Barleygate (gate village) | The straight gate road splits a threshing village: north the green, south the fields | Steam-pool green with flowerbeds; threshing floor ringed by standing stones; fenced barley plot; goat pen | Mending house (6 × 4, by the arch), store (4 × 4, narrow), **bakery**, **granary** |
| Stepvale (first hall) | A staircase: three terraces cut into the valley side, dry-stone walls between, stone stairs up and ledges to hop down | Hall with a pillared forecourt on the top terrace; irrigation channel, mill wheel, plank bridge, sluice pond; rope-warden's yard under the cliff | Mending house (6 × 3, west entrance), store (4 × 4, bottom terrace), **mill**, **harvest elder's house** |
| Mistcloister (monastery) | Enclosed and concentric: pilgrims' stair → forecourt → walled cloister → moss court | Elder grove (cloud trees around the Patience Stone cairn); bell tower; lanterns; the hall by the pilgrims' arrival (south-east, not at the top) | Mending house (7 × 3), store (5 × 3, up a lane north-east), cellar stair, **scriptorium** |
| Ropehang (bridge village) | Vertical, clinging to a ragged gorge rim; plank walkways out over the drop | Great rope bridge; stilt houses over the gorge; wind reader's lookout; rope walk; hot spring; basket platform; the hall below the rim, its door facing the gorge wind, reached round its side | Mending house (5 × 3, bridgehead), store (4 × 3), **rope works**, **warden's stilt house** |
| Saltstair (lake harbour) | A stair: three salt terraces stepping down to the quay; a long pier into the lake | Salt pans on every step; drowned quay steps (the lake has risen seven steps); boat-hand's counter | Mending house (6 × 3), store (4 × 3), **salt house**, **harbour office** |
| Mirrormere (court town) | A ring around a frozen pond, spokes out to the edges, a brazier stair north to the court | Mirror pond with fishing holes; brazier-lined court stair; packed-snow streets, ice roads | Mending house (6 × 4), store (5 × 4), **tea house**, **ice fisher's hut** |

New legend entries (`world/legend.ts`): brick, adobe and stilt houses; the red and blue service
buildings drawn by hand; fences, flowerbeds, crop rows, mill wheel, standing stones, braziers,
lamps, salt pans, packed snow, ice road, moss tiles. All existing tile keys of the art kit; no
new art.

## Interiors

All 12 service rooms are hand-drawn (`world/rooms.ts`, `careRoom` / `storeRoom`), each with its
own size (from 8 × 10 to 14 × 8), floor (stone, planks, tiles, ice), furniture and layout. The
healer stands at a desk facing the door, the clerk beside a counter, so both read at a glance.
Each room has one local detail (a sign: the gatewarden's wall map, Stepvale's tally of hall
challengers, Saltstair's flood line, ...). The NPC ids are the shared ones (`SERVICE_NPCS`).

Eleven other rooms (`room(...)`): Barleygate bakery (Baker Rue moved in) and granary (quest);
Stepvale mill (Miller Aldo moved in) and the harvest elder's house (Hilde, Marta's
grandmother); Mistcloister scriptorium (Brother Anselm, Copyist Brin); Ropehang rope works
(Spinner Nell) and the warden's stilt house (Holt moved in); Saltstair salt house (Boiler
Hedda) and harbour office (Captain Rask moved in); Mirrormere tea house (Solveig moved in, Oskar)
and the ice fisher's hut (Knitter Grim). Their people: `TERRACE_ROOM_FOLK` in `world/scripts.ts`.

## Quests (giver, steps, reward)

Built with `world/quests.ts` (`localQuest`): the same pieces as `content/_lib/sideQuest.ts` (the
`quest` command, two flag-objective stages, shown by the goal tracker), plus battle, catch and
story-gated finds. All flags are `terrace-quest-<id>-*`, except battle finds, which read the
game's `trainer-<id>-defeated`.

| Quest | Kind | Giver | Steps | Reward |
|---|---|---|---|---|
| Word from the ridge (existing) | find a person | Flag weaver Sefa, Barleygate | Talk to Emeric on Prayer-Flag Ridge → back | Wool Scarf |
| The granary nibbler | catch | Granary keeper Wim, Barleygate granary | Catch the nibbler (a wild Dimnook) in the back bins → back | Meadow Orb × 3 |
| Fake crests | battle | Hall fan Corra, Stepvale | Beat Bastian the boaster on Barley Terraces (new trainer) → back | Stamina Draught × 2 |
| The herbalist's pouch | fetch | Herbalist Juno, Mistcloister | Find the pouch (Clearwater Drops, hidden) in Cloudwood by the hatch → hand it back | Bell Earring |
| Down the gorge | find a person + clear the way | Basket weaver Rook, Ropehang | Find apprentice Linnea in the Cinder Gorge, drive off the wild Roastork on her path → back | Damp Moss |
| The warden's marker | story step (opens after the Continuum is met) | Retired warden Holt, Ropehang stilt house | Read the marker stake on the Icefall Pass: the ice dam is moving → back | Clearwater Drops × 3 |
| Skiffs gone astray | battle | Captain Rask, Saltstair harbour office | Beat Orrin, the doctor's hired oarsman, on the Glacier Lake (new trainer) → back | Deep Salve × 2 |
| What the crates hold | story step + find out (opens after the keepers) | Tea brewer Solveig, Mirrormere tea house | Ask Ivar, a porter for the doctor in the ice caves, what the crates hold (the lenses that melt the caves) → back; Mirrormere starts watching its lake | Remedy Tonic |

Economy: rewards are shop goods (orbs, healing, held items), which cannot be sold back, so no
reward touches the find sale cap; no manual (none of `CREST_MANUALS`); one or two of an item at a
time. The fetch quest takes the found drops back before it pays.

## Route beats (every route has at least one)

| Route | Beat |
|---|---|
| Barley Terraces | Bastian the boaster sells fake hall tips (new trainer, the Stepvale quest) |
| Prayer-Flag Ridge | Emeric (existing quest); a visiting scholar measuring the wind with lenses, whose lines follow the story (the Ascendancy's hand in the doctor's lenses) |
| Cloudwood | The herbalist's hidden pouch (quest find) |
| Broken Aqueduct | Stonemason Grete reacts to the flood: the evacuation came up this road, and she rebuilds the pier |
| Cinder Gorge | Apprentice Linnea cut off by a wild Kindrel (quest, a scripted wild battle) |
| Dustwind Plateau | The Continuum's supply carter hauling glass and copper to the caves; lines follow the story |
| Icefall Pass | Holt's marker stake (story-step quest); the Continuum porters already there |
| Glacier Lake | Orrin the hired oarsman with Saltstair's skiffs (new trainer, quest) |

Trainers moved for the new maps: Dena (Mistcloister, now at the moss court's edge), Wen
(Saltstair, now on the east jetty), Petra (Mirrormere, now on the court stair). New trainers:
`te-barley-bastian`, `te-glacier-orrin` (`trainers/routes.ts`).

## Roadside healers (owner decision GDD v0.73)

Base merged: `claude/integ-w37` @ b589d2f3. Two roadside healers (`T.healFolk`: they heal and
never set the respawn), `TERRACE_ROADSIDE_HEALERS` in `world/scripts.ts`, bring every Terrace
route tile within `LONG_STRETCH_STEPS` (110) of a heal:

| Route | Healer | Where | Covers |
|---|---|---|---|
| Dustwind Plateau | Herders’ medic Sanna | The herders' camp mid-plateau (22, 18), on the open sand, off the grass | the whole dead-end plateau (was 158 steps) |
| Icefall Pass | Climbers’ nurse Aksel | The rest ledge below the frozen falls (15, 24), a 14 × 2 open floor | the pass (was 152), and with it Prayer-Flag Ridge (124) and Glacier Lake (117) |

Barley Terraces was 113 steps only at its far south-east corner (6 tiles). A healer there
failed the heal-hint check (from the route's entry, Stepvale's mending house is nearer) and
would have changed the first leg's balance, so instead a rockfall (rock tiles) now fills that
corner; the farthest tile is within 110.

`tests/sim/campaign/heal-coverage.test.ts`: Terrace's case unpinned (`it.fails` → `it`), green.
`tests/sim/world/terrace-entry.test.ts` also lints the healers' lines.

First-leg count (`tests/sim/balance/starwell-first-hall.test.ts`, base integ-w37 @ 5e41aaa3):
Terrace's number is now 8, the trainers placed in the two healers' areas: Dustwind Plateau
`te-dustwind-zora`, `te-dustwind-caspar`, `te-dustwind-leif`; Icefall Pass `te-icefall-frode`,
`te-icefall-alba`, `te-icefall-vasil`, and the Continuum's `te-continuum-brenn` and
`te-continuum-tove`. None is on Terrace's first leg (Stepvale, Barley Terraces, Broken Aqueduct,
Saltstair), so the first hall's balance numbers do not move.

Pre-existing, not this track's: `tests/sim/no-grind/no-grind.test.ts` ("Masterful at 42 of
47") fails on `claude/integ-w37` @ b589d2f3 itself (41 of 42), with or without these changes.

## Layout patterns avoided

The integrator's audit (main 9e8795e) found that halls sit in the top third with a straight path
down to an east–west road band. Here: Mistcloister's hall is by the pilgrims' arrival
(south-east) and Ropehang's below the gorge rim, entered from the side; Saltstair's is on the
top salt terrace, reached along the terrace, not down a path; Stepvale's stays on the top
terrace on purpose (the endurance hall is the climb's reward), reached by a stair off to the
side. Road bands remain only where the seams and the theme fix them: Barleygate's gate road
(the entry test walks it), Stepvale's middle terrace and Ropehang's bridge approach.
Mirrormere (a ring) and Stepvale (a staircase) no longer share an arrangement.

Not done here (not this track's): rival scenes at route exits (the rival schedule places
rival beats), a region-wide route gimmick needing engine work (wind, fog).

## Needs from CORE

1. **NPC presence by flag** (`when` on `npc` objects, like items have): needed for a roadblock
   that a story step clears, for people who leave or come home (Linnea back in Ropehang, Ivar
   back in Mirrormere, Orrin gone from the lake), and for a real escort quest.
2. **Keepsake items** in `content/items/keepsakes.ts` for town quests (Juno's herb pouch is
   Clearwater Drops for now).
3. **A party check for scripts** ("has a Kindrel of form or type X") for show-a-Kindrel quests.
4. **Variable service footprints in `withServices`**: Terrace now draws its buildings itself
   (`world/build.ts`); other regions doing the same may want this in `content/_lib/services.ts`.
5. **Multi-step quests (TOWNLIFE-CORE)**: when CORE's quest API lands, `world/quests.ts`
   (`localQuest`) maps onto it one to one (talk, defeat a trainer, catch, bring an item, story
   flag); and CORE's per-town interior/exterior API can take over `world/build.ts` and
   `world/rooms.ts` (the rooms are already per town).
6. **Design document**: record that town quests may use battle, catch and story-gated finds
   (`localQuest`), if other regions should follow the pattern.

## Rulings needed from the integrator

- None blocking. Minor decisions taken here (record in `planning/DECISIONS.md` on merge; this
  track may not edit it from a parallel branch without conflicts): quest finds that are scripted
  wild battles count a win as "cleared" for the escort quest but only a catch for the catch
  quest; quest givers moved indoors keep their lines.

## Tests

Test edits (coverage only, nothing loosened or skipped):
- `tests/sim/world/terrace.test.ts`: the item-free reach list now names the six new rooms in
  the three open towns (bakery, granary, mill, elder's house, salt house, harbour office).
- `tests/sim/world/terrace-entry.test.ts`: the people checks (lines, tone lint, own flags,
  reachability, one trigger each) now also cover `TERRACE_TOWNLIFE_FOLK`, `TERRACE_ROOM_FOLK`
  and `TERRACE_ROUTE_EVENTS`.

Runs on the final code:
- `npm run check` (typecheck, lint, layers, purity, namescan, all unit tests): exit 0;
  297 files, 4440 passed, 1 expected fail, 14 skipped (the same skips as `main`).
- `npm run build:e2e`, then `npx playwright test` on desktop, phone-portrait and
  phone-landscape for `tests/e2e/world/terrace.spec.ts`, `world/terrace-entry.spec.ts`,
  `world/fast-travel.spec.ts`, `campaign/regions.spec.ts`, `story/region-story.spec.ts` and
  `story/rival-battle.spec.ts`: 28 passed, 50 skipped (desktop-only specs skip on phones by
  design), 0 failed.
- Browser look (`?scene=slice&area=…`, all six towns and two rooms): every area draws, no page
  errors.
