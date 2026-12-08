# NPC-REGION: Tidewater — status

Branch `claude/npc-tidewater`, based on `claude/npc-core` at 71f4418. Done.

## Counts (before → after)

Counted by the region pack (`regionPacks().get('tidewater')`). "Townsfolk" means role `townsfolk` in
the six towns, their mending houses and stores, and on the eight routes.

| What | Before | After |
| --- | --- | --- |
| Placed trainers with an `after` line | 0 / 64 | 64 / 64 |
| Gifts (`T.gift`) | 0 | 8 (Cradlewater 3, every other town 1) |
| Reacting townsfolk (any flag check, not counting gifts or quest folk) | 8 / 67 (12%), all on `story-done` only | 27 / 83 (33%) |
| … of them reacting to the first crest (Stiltmoor) | 0 | 10 |
| Wanderers | 0 | 15 (2–3 per town) |
| Pickups in the region | 5 (4 travel-item racks and the glow lantern) | 27 (+22: 1 per town, 2 per route) |
| Side quests | 0 | 1 ("Reeds in the gates") |
| Duplicate townsfolk speaker names | 26 people over 7 names ("Visitor", "Resident", "Shopper", "Hall fan", "Child", "Hiker", "Traveller") | 0 |
| "Red roof" lines (not counting the mending house signs) | 4 | 2 (Wren in Cradlewater, the dock crier in Stiltmoor) |

## What was added

- **After lines:** every placed trainer in `trainers/` (routes, halls, factions) has a one-line tip,
  hint or bit of character. The six hall masters name the next hall; the last one names the
  Delta Crown arena. Added through a new optional `after` on the region's `trainer()` spec.
- **Gifts:** Cradlewater: 5 Field Orbs (Orb maker Bette), 3 Mending Salves (Auntie Brae), 3 Keen
  Orbs once Nell Garrow's crest is won (Captain Ysolde). Stiltmoor: 2 Stamina Draughts (battle
  item). Lantern Market: 3 Shore Orbs. Saltreach: 2 Remedy Tonics. Upriver Mill: 2 Rekindle
  Sparks. Delta Crown: 3 Deep Salves.
- **Catching tutor:** Catcher Wendel in Cradlewater: wear it down first; sleep or slow helps;
  Field Orbs to start, Keen Orbs hold better, Shore Orbs suit water Kindrels.
- **Reactivity:** existing folk converted to `react(...)` with 2–3 steps on the crests
  (`hallWon`), `tidewater-guild-met`, `tidewater-rescue-done` and `tidewater-story-done`; 6 new
  reacting folk. Emotes ("!" or "♪") on the big moments (18 steps carry one).
- **Side quest:** Gatekeeper Ilse (Stiltmoor) asks who jams the gates with reeds; the reed cutter on
  Glasswater Flats says they were snapped and tied on purpose; reward: a Weighted Band.
- **Wanderers:** radius 1–3, only on plain townsfolk (never trainers, givers, the quest people or
  healers).
- **Pickups:** visible items on side paths and hidden items in dead ends; mostly early salves and
  orbs. Rare: one Summit Orb (hidden, Leeward Dunes). Damp Moss (hidden, Cinderfen) is a shop item
  from tier 3.

## Checks

- `npx vitest run tests/sim tests/content`: pass. `npm run check`: pass (247 files, 3918 tests).
- The builders test lists no Tidewater trainer without `after`.
- New `tests/sim/world/tidewater-npcs.test.ts` checks the targets above (after lines, gifts,
  30% reacting and 3+ on the first crest, unique names, red roof, wanderers, reachable pickups,
  the tutor, the quest). New folk stand on open ground the player can reach.
- `npm run build:e2e` and `tests/e2e/world/tidewater.spec.ts`: 7 passed, 2 skipped (skips are the
  spec's own, per project).
- Screenshots (`?test=1`, 1280 × 720): `cradlewater-gift.png` (the orb maker's gift, "You received
  Field Orb ×5."), `cradlewater-wander-a.png` / `-b.png` (12 s apart; the child by the nursery has
  moved one tile).

## Notes for the integrator

- The Tidewater demo (`TIDEWATER_NPC_LIFE`) was not on the base. This track's NPC ids differ from
  the HOWTO's examples, so both can merge; keep only one side quest and one `TIDEWATER_QUESTS`
  export (see `planning/DECISIONS.md`).
- `tests/sim/world/tidewater-entry.test.ts` now accepts crest flags (`hall-tidewater-…-won`) on
  townsfolk.
- Not touched: Wren Alder (the greeter), `story/**`, rivals, `content/_lib`, `src/`, other regions.
  Healers and shop clerks keep their role names.
- Reactions read `tidewater-rescue-done` and `tidewater-guild-met` from the current spine. If
  STORY2 renames them, those steps just never fire; the entry test still passes.
