# NPC-REGION: sky-shelf — status

Branch `claude/npc-sky-shelf`, based on `claude/npc-core` at 71f4418.

## Counts (before → after)

Measured with the region pack the game loads (`regionPacks()`), same script on both trees.

| Item | Before | After |
|---|---|---|
| Placed trainers with an `after` line | 0 / 64 | 64 / 64 (builders test lists none of ours) |
| Gifts (`T.gift`) | 0 | 7 (Tethergreen 2, Anchorrest 1 gated on the Starstone crest, Driftmere 1, Lattice 1, Undershore 1, Halo Spire 1) |
| Reacting townsfolk (switch on a story flag or crest) | 14 / 75 (19%) | 32 / 85 (38%), 2–4 steps each |
| …reacting to the first crest (`hall-starstone-hall-won`) | 0 | 6 (plus the crest gift) |
| Wanderers | 0 | 18 (3 in each of the 6 towns, radius 1–2) |
| Pickups (not counting the 5 travel-item racks and the survey pick) | 0 | 20: 1 per town (6, hidden), 2 per route (14: 7 visible, 7 hidden). Rare: 2 (whole tonic, Kiln Atoll; bright rekindle, Shattered Isle) |
| Side quests | 0 | 1: "The sink posts" (Anchorrest → Meadow Steps talk errand; reward Summit Orb ×3) |
| Duplicate townsfolk speaker names | 10 names shared (Visitor ×6, Resident ×6, Shopper ×6, Lift Warden ×6, Hiker ×4, Forager ×3, Traveller ×3, …) | 0 |
| "red roof" lines | 3 | 1 (the greeter's, left alone for STARTERS-CORE) plus the mending house sign |

Evolution tutor: Tutor Maren in Tethergreen (how Kindrels evolve, points from battling, exploring
and travelling, optional, stones used up). She reacts later to the Lattice Works and the ending.

Emotes on big reactions: "!" on crest reactions, "…" and "♪" on story beats.

## Files

- `content/regions/sky-shelf/trainers/after.ts` (new) and one line in `trainers/common.ts`.
- `content/regions/sky-shelf/world/scripts.ts`: renames and `react(...)` in place; new block
  `// NPC-REGION: living NPCs` at the end (`SINK_POST_QUEST`, `SKY_SHELF_QUESTS`,
  `SKY_SHELF_NPC_LIFE`).
- 13 area files: `wander` on existing folk; new NPCs and pickups in one marked block at the top of
  each `objects` list.
- `tests/sim/world/entry-sky-shelf.test.ts`: covers the new block; allows crest switches.
- Not touched: the greeter (`gate-warden`) and intro, `story/**`, trainer entries, `_lib`, `src/`.

## Checks

- `npx vitest run tests/sim tests/content`, `npm run check`: see the commit; all passed when committed.
- `npm run build:e2e` and `tests/e2e/world/sky-shelf.spec.ts` (desktop): passed.
- Wanderers confirmed moving in the browser (`npcPosition` sampled every 4 s in Tethergreen and
  Anchorrest: kite kid, courier, forager, kite flyer, gardener, challenger all changed tiles).
- Screenshots: `tethergreen-gifts.png` (the quartermaster gift NPC north of the warden),
  `tethergreen-wanderers.png` (after 10 s).

## Limits

- The `?scene=slice` teleport does not run region townsfolk triggers, so a gift dialogue could not
  be shown in a screenshot; the gift, quest and reaction scripts are covered by the sim tests
  (builders and the region's people test), not by a browser run.
- Hall flags use the hall ids `starstone-hall` … `wyrmrest-hall`; if T24 renames hall ids, the
  crest steps must follow.
