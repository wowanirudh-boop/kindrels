# NPC-canopy: status

Track NPC-REGION for the Canopy Ruins, on `claude/npc-canopy` (base `claude/npc-core` at 71f4418).
Counts are computed from the content modules (before = 71f4418, after = this branch).

| Measure | Before | After |
| --- | --- | --- |
| Placed trainers with an `after` line | 0 / 67 | 67 / 67 (hall masters point to the next hall or Sunspire) |
| Gifts (`T.gift`) | 0 | 8: Mossgate 3 (3 Mending Salve, 5 Field Orb, Weighted Band), Rootfall 1 (3 Keen Orb, after the Hive Crest), Highbough 1 (3 Clearwater Drops), Reefmouth 1 (3 Shore Orb), Sinkward 1 (2 Remedy Tonic), Sunspire 1 (2 Rekindle Spark) |
| Townsfolk that react to flags | 11 / 70 (two-state, story only) | 30 / 76 (39 %); 12 react to the first crest (Hive Crest); big reactions show `!` or `♪` |
| Wanderers | 0 | 18 (3 in each of the 6 towns; radius 1–2; none are trainers, gift or quest givers, or healers) |
| Pickups (not traversal racks) | 1 | 24: 1 hidden per town, 2–3 per route (visible on side paths, hidden in dead ends); rare: Focus Prism (Lianaway), Sight Lens (reef islet) |
| Side quests | 0 | 1: "The bird count" (Birder Quill, Rootfall → Counter Tamsin, Fernroot Trail; reward 3 Rekindle Spark) |
| Townsfolk speaker names used more than once | 14 names (e.g. Visitor ×6, Kid ×6, Elder ×6, Hiker ×5) | 0 |
| "Red roof" mentions in folk lines | 3 (all in Mossgate) | 1 (Mossgate mending house), plus the arrival scene and signs |

Switching lesson: Coach Haldis in Mossgate (four short boxes on when and why to swap in another
Kindrel; reacts to the Hive and Step crests).

## Not touched

The Mossgate greeter (`ranger-fenn`) and the arrival scene (STARTERS-CORE), `story/**` and the
trainer roster (STORY2), `content/_lib`, `src/` and other regions. New folk live in the
`// NPC-REGION: living NPCs` block at the end of `world/scripts.ts`; renames and reactions were
edited in place.

## Checks

- `npx vitest run tests/sim tests/content`: 152 files, 2661 passed.
- `npm run check`: 246 files, 3907 passed (1 expected fail, 14 skipped, as on the base).
- `npm run build:e2e`, then `tests/e2e/world/canopy.spec.ts` and `canopy-entry.spec.ts`: pass
  (desktop; the phone projects skip these by design). `tests/e2e/world/npc-core.spec.ts` is not
  on the base branch yet, so it was not run.
- Screenshots (`?scene=slice&quiet=1&test=1&area=mossgate`, 1280 × 720): `mossgate-1.png`
  (arrival, the street and the mending house) and `mossgate-2.png` (the gift tinker north of the
  road, the coach, the wandering weaver). Logged positions over 10 s: Young Pim, Gardener Sorrel
  and Weaver Hollis moved; Herbalist Juniper (gift) stayed put. No page errors.

## Limits

- Screenshots do not show a gift being handed over in the browser; the gift logic is covered by
  NPC-CORE's builder tests, and these gifts only use existing item ids.
- The spine does not fix whether the council comes before the Storm Crest. Reactions list the
  council first, so once both hold, the Storm Crest line shows; either order reads correctly.
