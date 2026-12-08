# NPC-REGION: iron-capital — status

Branch `claude/npc-iron-capital`, based on `claude/npc-core` at 71f4418. Done.

## Counts (before → after)

| What | Before | After |
|---|---|---|
| Placed trainers with an `after` line | 0 / 73 | 73 / 73 (builders test lists none for iron-capital) |
| Gifts (`T.gift`) | 0 | 10: Cinder Gate 3 (one held back until Marta Kessel's crest), one in each of the other 7 towns |
| Reacting townsfolk (flag branches) | 21 of ~87, all on story-done or metro (one step) | 41 `react(...)` folk of 102 named townsfolk (40%), 2–4 steps each |
| Folk reacting to the first crest (`hallWon('iron-capital-metal')`) | 0 | 10 (tutor, hall fan, scout, granny, smith, courier, gate warden, kid, welder, plus the old smith's gift) |
| Wanderers | 0 | 24 (3 in each of the 8 towns) |
| Pickups (`pickup` / item objects) | 6 loose items (+5 key-item crates) | 35 loose items: 1 per town, 1–3 per route; 2 rare (Summit Orb in the Deep Mines, Bright Rekindle in the bunkers), both hidden |
| Side quests | 0 | 1 ("Word from Bolt": Foundry Ward → kennel keeper on Depot Row → reward Breath Bead) |
| Speaker names shared by two or more townsfolk | 9 names (Shopper ×8, Regular ×8, Kid ×5, Traveller ×4, Hiker ×4, Neighbour ×3, Visitor ×3, Sailor ×2, Miner ×2) | 0 |
| "Red roof" mentions in Cinder Gate | 4 (greeter ×2, porter, mending-house neighbour) | 2, both the greeter's (left alone: STARTERS-CORE owns it) |

Emotes: crest reactions that matter most use `!`; the story-done kennel keeper and granny use `♪`.

## What was added

- **Tutorial**: Tutor Ilka in Cinder Gate (by the notice board) explains the Strong, Even and Weak
  move words and points to the Type chart beside the Bag and Map; after the first crest she
  reminds the player to check the chart before Canal Ward. The word "menu" is banned by the
  story tone lint, so she names the screen by its neighbours.
- **Hall masters' after lines** name the next hall's town and type, and Aurel Brand points to the
  Citadel.
- **Side quest** (`BOLT_QUEST`, `IRON_CAPITAL_QUESTS`): ties into the lottery story (Bolt is the
  kid's sister's Kindrel taken to the depots).
- New people: `cinder-tutor`, `cinder-lift-keeper`, `cinder-apothecary`, `cinder-old-smith`,
  `foundry-mother`, `foundry-apprentice`, `canal-tinker`, `quarter-bookseller`,
  `grainhold-dairymaid`, `quarry-medic`, `portwatch-fishwife`, `timberfall-kiln-hand`,
  `depot-keeper`. All are static (no `wander`).

## Coordination

- Greeter Wren and the Cinder Gate welcome are untouched (STARTERS-CORE).
- No `story/**` change; no trainers added or removed. Trainer files only gained `after` fields,
  plus an optional `after` field on the region's `trainer()` helper, `RouteSpec` and `Grunt`.
- New code in `world/scripts.ts` sits in the `// NPC-REGION: living NPCs` block at the end (and a
  short crest-constant block after the story flags). Renames and `react` conversions were made
  in place.
- One shared test changed: `tests/sim/world/towns.test.ts` now accepts the region's own crest
  flags (`hall-<region>-…`) in townsfolk scripts, as the NPC-CORE HOWTO allows. See
  `planning/DECISIONS.md`.

## Verification

- `npx vitest run tests/sim tests/content`: 152 files, 2661 passed, 14 skipped.
- `npm run check`: typecheck, lint, layers, purity, namescan and 246 test files pass.
- `npm run build:e2e`, then `tests/e2e/world/iron-capital.spec.ts`: passed on desktop (the spec
  skips the phone projects by design).
- Screenshots (`?test=1`, Cinder Gate): the baker wanders between frames (9,19 → 10,19 → 9,20),
  the apothecary gift NPC is in view, and the tutor stands by the notice board.

## Not done / limits

- Healers and shop clerks keep their role names ("Healer", "Shopkeeper"); they are services, not
  townsfolk.
- I checked pickup tiles against the map text and trainer spots only, not in play. The town tests
  check that new NPCs can be reached; no test checks pickup reachability. The Tideway Cut quay
  pickups need the skiff, as the route itself does.
