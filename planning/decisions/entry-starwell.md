# ENTRY-starwell: decisions

Track ENTRY-starwell (branch `claude/entry-starwell`, base `main` 9b58fbf). Owner feedback: every region needs a friendly starting town, a proper intro, more people, and clearer dialogue.

## What changed

- **Wayspring, a new gate village** (`content/regions/starwell/world/wayspring.area.ts`, 32 × 28, arid town). Oasis Rest holds the Nightwatch Hall door, so the brief called for a new village between the hub arch and Oasis Rest. Wayspring has no hall, no wild grass and no trainers. It has a rest house with a healer, a store at a counter, a spring under palms, four signs and nine townsfolk, including the gate warden. Wayspring and Oasis Rest share a seamless road (rows 12–14). The old `hub-gate` warp and gate moved from Oasis Rest to Wayspring.
- **Hub:** only `starwell-arch` and `starwell-gate` in `content/hub/world/campus.area.ts` were re-pointed (`oasis-rest` → `wayspring`). Nothing else in `content/hub` changed.
- **Region:** `hubArea` is now `wayspring`, so it becomes the respawn point on arrival. Wayspring is listed first in `STARWELL_AREAS` and is in the arid climate map. Hall order, trainer teams and level bands are untouched (T25c owns those).
- **Region intro** (`STARWELL_INTRO` in `world/scripts.ts`):
  - It plays once on entering Wayspring, gated by `once` and the `starwell-intro-seen` flag.
  - It opens with a fade and a title card: the region's name as the box heading, plus one line of flavour.
  - The gate warden then walks over (`moveActor`, C1 walking NPCs) and says six boxes of at most two lines each: what the desert is like, the trouble (the wells drying up from the crater blasting), where the rest house is, the first hall (Canyonmouth, Rock types; Grass and Water moves work well), where to catch a Grass type, and the first goal.
  - A narrator box closes the intro: "Goal: head east to Oasis Rest and meet the oasis keeper."
- **People:** every town has a healer, a shop and at least six townsfolk (oasis-rest +3, canyonmouth +4, grassreach +4, fogwharf +3, starwell +3). Each of the eight routes has at least one traveller with tips. Existing healers and shops were kept.
- **Dialogue pass:**
  - Townsfolk boxes are at most two lines, in plain words, with useful facts: where to rest, where to catch, the halls and their styles.
  - Each story beat now names where to go next: the salt lake south of Oasis Rest; the Ember Fields up the slot canyon, with a grapple line from Canyonmouth; Starwell north up the range; the tomb stair by the salt lake, with a Grassreach lantern; the starfall vault on the range; the dais in the sun tombs; and the arena after the charter.
  - Objective texts name places in the same way.

## Minor decisions (with rationale)

1. **The intro rides with the story's world triggers** (`starwellStoryTriggers` in `story/world.ts`), not with the region pack. The region loader (`src/game/campaign/regions.ts`) keeps only `interact` triggers from `world/scripts.ts`. Changing that loader would touch shared game code that the other ENTRY tracks also need. The story triggers already reach the game with `enterArea` intact. A test checks that `gameStoryTriggers()` contains the intro.
   - *Integrator note:* if every ENTRY track hits the same filter, a one-line loader change would be cleaner: keep `enterArea` triggers whose script is non-empty, since story hooks are always empty. This track left the loader alone.
2. **A `starwell-arrive-wayspring` story hook was added** (empty, as hooks must be), because the world test requires one per town. No scene binds it. The intro is a world trigger, not a story scene, because it uses `fade` and `moveActor`, which the story engine's lint does not take.
3. **The first hall named is Canyonmouth (Rock).** It is first in `STARWELL_HALL_ORDER`, and its master's team is rock, rock/astra, fighting/rock and terra/normal. The catch tip points to the Glass Dunes scrub (grass `hurlbur`, 35% of slots, levels 3–6) and the Steppe Road tall grass (fighting `gaitling`). Both are effective against Rock in `content/types/chart.ts`.
4. **The resolution scene's last boxes were merged** (the foreman's report, then one Moreno box) so the new arena pointer fits the story test's six-box budget. "“S.”" still appears there.
5. **Tests were adapted, not loosened.** `tests/sim/world/starwell.test.ts` now expects six towns, `hubArea` set to `wayspring`, and the hub arch leading to Wayspring. It also checks the Wayspring–Oasis Rest seam both ways. New: `tests/sim/world/starwell-entry.test.ts`, covering the village, the intro, people per town and route, and where people stand. Also new: `tests/e2e/world/starwell-entry.spec.ts`, which checks the intro plays once in the browser.
6. **TOWNS2 was not rebased.** TOWNS2 (459f1b0) touches Iron Capital halls and adds `tests/sim/world/spawns.test.ts`, and none of those files are touched here. The entry test checks the same rule for this region: no person on a solid or water tile.

## Screenshots

- `planning/regions/starwell/entry-2026-12-08.png`: Wayspring around the road (desktop, zoom 2).
- `planning/regions/starwell/entry-2026-12-08-intro.png`: the title card and the warden's boxes.
- Caveat: the shots were taken entering from Oasis Rest, because a test start cannot open the hub gate mid-expedition. The warden therefore stands off-screen at the gate post. The sim test proves the warden walks to stand right above a player arriving through the arch.
