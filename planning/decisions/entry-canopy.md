# ENTRY-canopy: a friendly way into the Canopy Ruins

Owner feedback on Canopy: the hub's south arch opened straight into Rootfall, a hall town with no
healer; people were missing, the dialogue was hard to follow and there was no introduction to the
region. This track fixes the entry and the towns. Branch `claude/entry-canopy`, from `main` at 9b58fbf.

## What changed

- **Mossgate, a new gate village** (`content/regions/canopy/world/mossgate.area.ts`, 34 × 24). The hub's
  `canopy-arch` and `canopy-gate` now lead here (the only edit in `content/hub`), and so does the region's
  `hubArea`. No hall, no wild grass, no trainers. A rest house with the healer, a shop at a counter, the
  gate ranger and seven village folk, a pond and signs. The trail runs east into Rootfall by a seam;
  Rootfall's old hub-gate warp is gone and its west edge is that seam.
- **A healer and a shop in every town**: Mossgate, Rootfall, Highbough, Reefmouth, Sinkward and Sunspire
  (the venue). Canopy had none. Each shop clerk stands in a gap in a counter in front of a house, as at
  Oasis Rest; each healer stands in front of a house with a "Rest house" sign.
- **At least six townsfolk in every town** (eight in Mossgate) and **a traveller on each of the eight
  routes**, all as `T.folk` lines in `CANOPY_TOWNSFOLK`. The lines say where the healer is, where to
  catch Kindrels, where each hall is and what beats its type, the region's trouble and some local colour;
  several change with the story flags (before and after the Loom stops).
- **The region intro.** On the first entry to Mossgate: a one-second beat in the village, a fade to a
  title card ("The Canopy Ruins" and one line of flavour), a fade back, and Ranger Fenn walks from the
  post to the player (C1b's `moveActor`). The arrival scene is now the greeting, in six boxes of at
  most two lines: welcome, what the region is like, the trouble (the late migration, the sinkhole), the
  rest house, the first hall (Rootfall, Bug and Grass; Fire and Air hit both), and the goal ("head east
  to Rootfall and try the hall … then the council at Highbough"). The card runs once behind
  `canopy-intro-seen`; the scene behind its own `canopy-arrival-seen`.
- **Dialogue pass**: every story beat now ends on where to go next (council → east deck to Reefmouth;
  river → north road through the scrub to Sinkward; dig → lantern, cellar stair; guardian → back up to
  the rim; migration → north over Frostcap to Sunspire). Objective lines say the route, not only the
  goal. Gift lines say what each travel item is for. All Canopy boxes are at most two lines (a test).
- **No silent people**: the warden lodge keeper and the venue gatekeeper spoke only while their scene
  could play. `CANOPY_STORY_FOLK` gives them lines at all other times, gated on the scenes' `-seen`
  flags so the two never both fire.

Hall order, hall trainers, teams and level bands are untouched (T25c owns them).

## Decisions (minor, recorded here and in `planning/DECISIONS.md`)

1. **The arrival scene moves to Mossgate** (hook `canopy-arrive-mossgate`, new). It already was the
   region's greeting by the gate ranger; Rootfall keeps its (empty) arrival hook. The objective
   "Meet the gate ranger in Mossgate" points there.
2. **The title card is a dialogue box over a black fade**, with the region's name as the speaker label.
   The engine has no title-card command, and adding one is outside this track's paths.
3. **A one-second `wait` before the fade.** Found in the browser: the world's entry fade-in, started at
   the end of its shader warm-up, force-overrides a fade-out started in the same moment, so the
   fade-out's completion never fires and the script hangs. The wait lets the entry fade finish. An
   engine-side fix (a fade that cannot be orphaned) belongs to the world track.
4. **Hall types named in lines follow the playable data** (`trainers/halls.ts`, the hall signs, the
   interiors): Rootfall bug and grass, Highbough electric, Sinkward terra, Pyramid ruin dragon.
   `content/story/arc.ts` still lists an older order (Rootfall electric, Highbough bug and grass); it is
   not what the player meets. If T25c changes a hall's type, the lines in `world/scripts.ts`, the
   arrival scene and the Mossgate signs must follow.
5. **Hall masters are not named in town lines**, since T25c may retune halls.
6. **Shop stock** is the shop system's (by town tier); clerks name only tier-1 and tier-2 goods (Field
   Orbs, Mending Salve, Canopy and Shore Orbs) or say "orbs and salves".
7. **No new walking townsfolk.** C1b's walking support is used for the greeter; idle wandering would need
   an engine feature this track does not own.

## Checks

- `npm run check`: green (typecheck, lint, layers, purity, name scan, 228 test files).
- New `tests/sim/regions/canopy/entry.test.ts`: the arch leads to Mossgate; no hall and no encounter
  tiles there; per town a healer (heal and respawn), a shop at a counter, at least six townsfolk, every
  person and sign on a dry walkable reachable tile of its own and off trainer tiles; a traveller on
  every route; the intro's order (wait, fade, card, fade, walk to the tile beside the arrival point);
  the greeting's four to six boxes and their topics; two-line boxes, tone lint and name scan on every
  Canopy line.
- Updated: `tests/sim/world/canopy.test.ts` (six towns, Mossgate in the no-item set and arrival hooks),
  `tests/sim/story/canopy.test.ts` (the arrival now opens with the title card, then the ranger).
- New e2e `tests/e2e/world/canopy-entry.spec.ts`: a new game in Canopy opens in Mossgate, shows the
  card, then the ranger, who stands at (2, 12) beside the player; the intro sets its flags once.
  Passed with `canopy.spec.ts` (area tour) and `region-story.spec.ts`.

## Shots

- `planning/regions/canopy/entry-2026-12-08.png`: Mossgate, west half (gate, rest house, healer).
- `planning/regions/canopy/entry-2026-12-08-east.png`: Mossgate, east half (shop counter, the trail on).
- `planning/regions/canopy/entry-2026-12-08-map.png`: the whole village, 24 px per tile (blue people, pink
  healer, orange clerk, white signs, red gate and seam, light blue the ranger's walk).
- `planning/regions/canopy/entry-2026-12-08-intro-title.png`, `…-intro-greeter.png`: the intro.

## Limits

- The other towns' services sit in front of existing houses; no new buildings or interiors.
- Not play-tested by a person; the browser checks cover the intro path, not every conversation.
