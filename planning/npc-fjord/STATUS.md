# NPC-REGION fjord: status

Track NPC-REGION for the Fjord Isles, on `claude/npc-fjord` (base: `claude/npc-core` at 71f4418).

## Counts (before → after)

Measured from the loaded region pack (`regionPacks().get('fjord')`) and the compiled areas.

| What | Before | After |
| --- | --- | --- |
| Placed trainers with an `after` line | 0 / 71 | 71 / 71 |
| Gifts (`T.gift`) | 0 | 8 (Gullwick 2, Harrowhaven 2, one in each other town) |
| Reacting townsfolk (`react(...)` or the old two-state shape, on story flags or crests) | 11 / 64 | 27 / 75 (36%), all with 2–4 steps |
| Townsfolk reacting to the first crest (Squall Crest, `hall-harrow-hall-won`) | 0 | 9 (8 townsfolk plus Skipper Dorte's gift, held for that crest) |
| Wandering NPCs | 0 | 18 (3–4 per town) |
| Pickups (items lying in the world) | 5 (travel items only) | 32: 27 new, 15 of them hidden |
| Side quests | 0 | 1 ("A word for Eirik") |
| Townsfolk speaker names shared by two NPCs | 1 ("Climber" ×2) | 0 |
| "Red roof" lines | 1 trigger (the gate greeter) plus the intro | unchanged (both are the greeter's; see below) |

## What was added

- **After lines.** Every placed fjord trainer (route, hall, Liberation Front and Copperhold) has an
  `after` tip, hint or bit of character. Each hall master points to the next hall; the last one
  points to the arena gate. `TrainerSpec` in `trainers/define.ts` gained an optional `after`. The
  builders test lists no fjord trainer.
- **Gifts.** Gullwick: Gran Hilde (5 Field Orbs), Nurse Dagny (3 Mending Salves). Harrowhaven:
  Dockhand Pell (2 Stamina Draughts, the battle item), Skipper Dorte (3 Keen Orbs, only once the
  Squall Crest is won). Pinecrest: Wise woman Sigga (2 Remedy Tonics). Beaconholm: Oil seller Gerd
  (2 Rekindle Sparks). Steamholt: Old Torun (2 Deep Salves). Northsound: Cheer captain Sol (1 Whole
  Tonic).
- **Reactivity.** 27 townsfolk react to the story flags (`fjord-arrived`, the lighthouse, the mine,
  the clue, the lieutenant, Hale, the story's end) and to the six crests. Big moments show an emote
  ("!" or "♪").
- **Side quest.** Old Maren in Harrowhaven asks the player to tell her son Eirik, a shepherd on
  Heather Moor, to walk home (no ferry, no post). Reward: a Sight Lens (held: moves 10% more
  accurate). A talk find, so there is no item to lose.
- **Doubles tutor.** Coach Ingrid in Gullwick, the first town, teaches pairs battles: two Kindrels
  each, a move and a target for each, moves that hit both foes or help the partner, and combos.
- **Wanderers.** 3–4 per town (radius 1–2), all existing plain townsfolk; no trainer, gift or quest
  giver, healer or clerk wanders.
- **Pickups.** One per town; two or three per route (ten routes and caves). Mostly orbs, salves,
  tonics and sparks. Two rare items: the Sight Lens (hidden, sea caves) and a Whole Tonic (hidden,
  Basalt Flats).
- **Names.** Every generic townsfolk name in a town got a personal touch ("Baker Sunna", "Angler
  Finn"); no two townsfolk share a speaker name.

## Checks

- `npx vitest run tests/sim tests/content`: 152 files, 2661 passed, 14 skipped.
- `npm run check`: passed (typecheck, lint, layers, purity, namescan; 246 test files, 3907 passed, 1 expected fail, 14 skipped).
- `npm run build:e2e`, then `tests/e2e/world/fjord.spec.ts` (desktop): passed.
- Browser run (`?test=1&region=fjord`, a new game): walked to Gran Hilde in Gullwick and talked
  to her: "You received Field Orb ×5." The baker moved between the two screenshots.
  Screenshots: `gullwick-wanderers.png`, `gullwick-gift-2.png` in this folder.

## Notes and limits

- The gate greeter's "red roof" line and the intro's "red-roofed house" are left as they are: the
  greeter and the welcome belong to STARTERS-CORE. No other fjord line mentions a red roof.
- `tests/sim/regions/fjord/entry.test.ts` let town folk read only `fjord-…` flags. It now also
  allows the six fjord crests (`hall-<id>-won`), as the NPC-CORE house rules do, and checks the new
  folk and the quest folk too.
- Trainers in the Fjord Isles get their tiles at run time (`campaignPlacements`); the wanderers'
  radius is kept small (1–2) so they stay near their authored tiles.
- Not verified in the browser: the crest-gated gift and the quest (covered by the sim tests of the
  NPC-CORE builders and the region's tone and flag tests).
