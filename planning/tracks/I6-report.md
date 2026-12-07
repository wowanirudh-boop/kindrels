# I6 report: whole game (regions, travel, halls, championships)

Branch `claude/I6`, merged with `main` at 3ecb6d1 (I7 and the creature renames). Minor decisions are in
`planning/decisions/I6.md` (18 entries).

## Results (local, this branch)

| Check | Result |
|---|---|
| `npm run check` (typecheck, lint, layers, purity, namescan, vitest) | pass: 205 files, 2744 tests passed, 1 expected fail, 14 skipped |
| `npm run build` | pass |
| `npm run build:e2e` | pass |
| `tests/e2e/campaign` (desktop) | 18/18 passed, none skipped: a wild battle and a trainer battle in each of the 8 regions, plus the two k-clamp checks. The phone projects skip this file by design (long walks). |
| `tests/e2e/{endgame,slice,story,world}`, `saves.spec.ts`, `smoke.spec.ts` (all projects) | all passed, except `world.spec.ts` › "runs a loop at 60 fps" (desktop): 46–56 fps against a 58 floor. It fails on `main` in this container too (52.9 fps), so it is the machine, not this branch. |

## Done (goal by goal)

1. **Region loader** (`src/game/campaign/regions.ts`, `extract.ts`). All eight regions'
   `RegionDef`, habitats, world triggers and T24 trainer data are read from
   `content/regions/<r>/`. `CONTENT` holds no region packs, and the eight lanes wrote eight
   shapes, so one reader recognises trainers, spots, placements, halls, hall order, High
   Council, champion, returning entrants and roster families by their shape. A sim test checks
   every region. The slice's stand-in trainers Wren and Pell step aside now that Tidewater has
   its T24 trainers. The Fjord Isles place trainers by area only, so the game stands them on a
   free tile it finds. Starwell exports no roster families, so the game builds them from the
   region's catalog.
2. **Travel desk** (`desk.ts`). It books any region the region order rules allow and shows
   the band each would get (k fixed at entry). It also offers revisits, with no new booking
   while an expedition is under way. All eight hub towns already had a return warp to campus.
3. **Trainers and halls** (`trainers.ts`, `halls.ts`). Every placed trainer is an NPC with an
   interact trigger and is beaten once. Prizes and losses go through the settle hub. Hall
   masters battle in story order with the hall party (only Kindrels caught in that region)
   and award the crest, saved as the flag `hall-<id>-won`.
4. **Regional championship** (`championship.ts`, `championshipRun.ts`). The registrar at
   each venue stands on a computed free tile. Talking to them generates the 64-entrant field
   once, then runs the bracket, the High Council and the final one battle at a time, saving
   after each. Bracket losses redraw. Winning the final completes the region, so k advances.
5. **Wild encounters** come from every region's own tables, catalog forms only. A filter
   guards this; since #102 every region's tables pass it in full.
6. **Save**: the `championship` slice (T19's) was added to the game's slices. This is
   additive: an older save loads with no championships. Crests and desk state live in the
   existing `world` and `flags` slices.
7. **Test hook** (`testStart.ts`, test builds only). `?test=1&region=<id>&k=<n>`, then New
   game, starts in that region with a generated party caught there. k is clamped to a state
   the travel rules can reach. `&spot=grass|trainer` starts on the spot.

**Acceptance sim** (`tests/sim/campaign/campaign.test.ts`): new game, book Tidewater, take
the partner, take Tidewater's first hall, then the rest of its halls. Play its championship to
the end, so the region completes and k = 1. Book the Canopy, take its first hall, then play
its championship's first bracket battle. Every battle is real, with a save and reload between
steps. The party is topped up with strong region Kindrels after the partner; this is test
setup, so the sim checks wiring, not balance.

## Placeholder / not done

- **Final stage:** it is the champion alone. Rivals need the rivals runtime (I7).
- **Leaving the venue:** "Leave for now" during the High Council or final stage only ends the
  talk; nothing stops the player leaving the venue.
- **Hall door:** there is no hall door screen. The hall party is the eligible party members, in
  order; storage is not drawn from.
- **Healers:** regions place none yet. A beaten player wakes at the region's hub town, healed.
  The slice's two healers stay.
- **Faction story battles** that start from scenes are I7's. Placed faction trainers battle
  like route trainers.

## Shared files touched

- **After merging I7:** `play.ts` keeps I7's story runtime and endgame port next to the campaign inputs. `RIVALS_SLICE` joins the game's slices (with `CHAMPIONSHIP_SLICE`), and `nextBattleSeed` and `mintUid` are public, as I7 asked. I7's `&chapter=`, `&storyRegion=` and `&endgame=1` hooks are untouched; their e2e passes.

- **`src/game/slice/play.ts`:** a call into `campaign/play.ts` (`campaignWorldInputs`,
  `registerCampaign`), plus `campaignWake` and `campaignAreaEntered`, each kept in its own
  function.
- **`src/game/slice/game.ts`:** `CHAMPIONSHIP_SLICE` in the slices, `registerTrainer`,
  `battleParty` (the hall party), and region trainers in the db.
- **`src/game/slice/world.ts`:** the stand-ins step aside once Tidewater has T24 trainers.
- **`src/game/boot/title.ts`:** the test hook.
- **`tests/sim/slice/{loop,story}.test.ts`:** use Tidewater's own route trainers in place of
  Wren and Pell.
- **`PLAYTEST.md`:** a Regions section, and the slice's trainer lines updated.

## Proposals (not done; outside the owned paths)

- `content/regions/fjord/trainers`: give each placed trainer a tile, as the other regions do,
  so the game need not pick one.
- `content/regions/starwell/trainers`: export roster families like the other regions.
- `CONTENT` registry: register region packs so the game can drop its shape reader.
