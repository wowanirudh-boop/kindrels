# NPC-REGION: Starwell — status

Branch `claude/npc-starwell`, based on `claude/npc-core` at 71f4418. Built with the NPC-CORE
builders (`react`, `hallWon`, `T.gift`, `sideQuest`, `pickup`, `wander`).

## Counts (before → after)

| What | Before | After |
| --- | --- | --- |
| Placed trainers with an `after` line (no rivals are placed in Starwell yet) | 0 / 71 | 71 / 71 |
| Gifts (`T.gift`) | 0 | 8 |
| Reacting townsfolk (any flag check, gifts and quest giver excluded) | 10 / 72 (14 %) | 31 / 81 (38 %) |
| … of which react to the first crest (Canyonmouth) | 0 | 10 |
| … of which show an emote on a big reaction | 0 | 14 |
| Wanderers | 0 | 18 (3 per town) |
| Consumable pickups (travel-item crates not counted) | 0 | 23 (17 on routes, 1 per town) |
| Side quests | 0 | 1 |
| Speaker names shared by two or more townsfolk | 9 | 0 |

These counts come from the loaded region pack (`regionPacks()`) and the compiled areas, not from
reading the source by hand. The before reacting NPCs all used the old two-state shape (one story
flag). After: 30 use `react(...)` with 2–4 steps, plus the quest's brine reader.

## What changed

1. **After lines.** `trainers/_helpers.ts` takes an optional `after`, and all 71 placed
   trainers have one. Hall masters name the next hall in `STARWELL_HALL_ORDER` (Canyonmouth →
   Grassreach → Nightwatch → Fogwharf → Ember → Starwell). The last one names the arena.
   `tests/sim/npc-core/builders.test.ts` lists no Starwell trainer.
2. **Gifts.**
   - Wayspring, the first town (3): 5 Field Orbs (Wayfarer Kasia), a Sight Lens and the
     held-item lesson (Tamsin), and 2 Stamina Draughts as the battle item (Herbalist Noa).
   - One each in the other towns: Oasis Rest gives 3 Mending Salves, Grassreach 2 Deep Salves,
     Fogwharf 3 Shore Orbs, and Starwell 3 Star Orbs.
   - Canyonmouth's rock carver gives 3 Keen Orbs, gated on the first crest
     (`hallWon('starwell-canyonmouth')`).
3. **Reactivity.**
   - Steps key on `starwell-caravan-met`, `-claim-met`, `-observatory-met`, `-guardian-woke`,
     `-guardian-calmed`, `-clue`, `-story-done` and `-championship-complete`, and on the six
     crests.
   - Emotes (`!`, `♪`, `…`) mark the big moments.
4. **Side quest: "The well reading".** Well digger Amsel in Oasis Rest asks the player to get
   this year's salt lake reading. Brine reader Talia on the salt lake shore gives it. The reward
   is 5 Dune Orbs. It is a talk errand, so it needs no new key item.
5. **Wanderers.** Three per town, radius 1–3. None is a trainer, a gift or quest giver, or a
   healer. The gate warden (the greeter) does not wander.
6. **Pickups.**
   - Each route has 2–3 and each town has 1: visible ones in side corners, hidden ones in dead
     ends and corners.
   - Two are rare, both held items in hidden spots: Damp Moss in an Ember Fields alcove and a
     Wool Scarf in a corner of the Observatory Range.
7. **Variety.**
   - Every generic speaker has a personal name (for example "Shopper Kemi" or "Hiker Rosa").
   - "Red roof" now appears once in Grassreach and once in Starwell, and 0 times in the other
     towns outside the mending-house signs.
   - Wayspring keeps 2 mentions: the intro warden and the gate warden. Both are the greeter, which
     STARTERS-CORE owns, so I did not edit them.
   - The route lines on the Steppe Road and the Fog Coast no longer say "red roof".
8. **Tutorial.** Tamsin, a named NPC in Wayspring, explains held items: one per Kindrel, they
   work on their own, and how to give one. She hands over a Sight Lens.

New and gift folk are in one block at the end of `world/scripts.ts`
(`// NPC-REGION: living NPCs`). Renames and reactions were edited in place.

## Checks

- `npx vitest run tests/sim tests/content`: passed (154 files) after the two test updates below.
- `npm run check`: passed (typecheck, lint, layers, purity, namescan; 246 test files, 3907 tests).
- `npm run build:e2e`: passed. `tests/e2e/world/starwell.spec.ts` and
  `starwell-entry.spec.ts` passed on desktop. (`tests/e2e/world/npc-core.spec.ts` does not
  exist on this base yet.)
- Screenshots in the real game (`?test=1&start=oasis-rest,20,17`):
  - `oasis-rest-wanderers.png` shows the wanderers; over 9 s, all three wanderers moved one tile.
  - `oasis-rest-gift.png` shows Date cook Farah's gift box. The script then said "You received
    Mending Salve ×3.", and the page had no errors.
  - The "Win the crest at Stiltmoor Hall" goal pill comes from the test start URL, which always
    books Tidewater; this work did not cause it.

## Test changes (recorded in `planning/DECISIONS.md`)

- `tests/sim/world/towns.test.ts`: town folk may read the region's own crest flags
  (`hall-<region>-…-won`), as the HOWTO allows.
- `tests/sim/world/starwell.test.ts`: the walking-order test now checks that every travel item
  lies in the region and ignores consumable pickups. Before, it required the map's items to be
  exactly the travel items.

## Known gap (for the owner / a `src/` track)

**The bag cannot give held items yet.** Tamsin says "Open your bag and pick the item. Then
choose a Kindrel to give it to." The engine has `giveHeldItem` (`src/engine/progression/items/use.ts`),
but the in-world bag (`src/game/slice/menu.ts`) shows a "Use" button for healing items only.
Until a "Give" action is wired there, the tutorial describes a step the player cannot do. This
track may not edit `src/`.

## Coordination

- I did not touch the greeter or welcome (gate warden, `STARWELL_INTRO`), `story/**`, or the
  trainer list. Trainer files only gained `after:` fields.
- Wayspring's area file gained three NPCs, a pickup and `wander` on three folk. These are
  appended or in-line edits, so a merge with STARTERS-CORE should stay small.
