# NPC-REGION: First Wilds — status

Base: `claude/npc-core` at 71f4418. Branch: `claude/npc-first-wilds`.

## Counts (before → after)

Counted from the loaded region pack (`regionPacks()`), the compiled areas and `placedTrainers()`.

| What | Before | After |
|---|---|---|
| Placed trainers with an `after` line | 0 / 74 | 74 / 74 (builders test lists none) |
| Gifts (`T.gift`) | 0 | 8 (Wayhearth 3, one gated on the Kindling Crest; 1 in each other town) |
| Reacting townsfolk (any flag branch) | 17 / 66 (26%) | 34 / 77 (44%), all `react(...)` with 2–4 steps |
| … reacting to the first crest (`hall-first-wilds-emberroot-won`) | 0 | 15 |
| Wanderers | 0 | 18 (3 per town) |
| Pickups (excluding the traversal-item racks) | 2 | 33 (1 per town; 1–3 per route and cavern; 2 rare: Bright Rekindle, Sight Lens) |
| Side quests | 0 | 1 (“The quiet apprentice”) |
| Speaker names shared by 2+ townsfolk | 9 names (Visitor ×6, Resident ×6, Shopper ×6, Hall watcher ×4, Traveller ×4, Kid ×3, Order warden ×3, Forager ×2, Hiker ×2) | 0 |
| Townsfolk saying “red roof” | Wayhearth 3, routes 3 | Wayhearth 1 (the greeter, not edited), routes 3 (one each) |

## What changed

- **After lines:** `trainers/after.ts` (map by slug), read in `trainers/defs.ts` `row()`. Hall
  masters name the next hall and its counters; Elder Maelis points to the World Arena.
- **Gifts:** Wayhearth: Quartermaster Fenna (Summit Orb ×5), Herbalist Ama (Remedy Tonic ×3),
  Gran Hesper (Whole Tonic ×2, after the Kindling Crest). Emberroot: Kiln-smith Doro (Ember Orb ×4).
  Stonecircle: Camp cook Berit (Deep Salve ×4). Mirror Lake: Knitter Signe (Wool Scarf, before the
  Ice hall). Reedmouth: Fish smoker Ida (Summit Orb ×3). Rootgather: Moss presser Wilf
  (Rekindle Spark ×3).
- **Storage tutorial:** Keeper Tamsin in Wayhearth (28, 7): team → “To storage”, Storage →
  “Add to team”, and that halls here take only Kindrels caught in the Wilds.
- **Reactions:** existing townsfolk converted in place to `react(...)` on the crests
  (`CREST.*`), `nest-held`, `alliance`, `fossils-read`, `rootstock-found` and `story-done`.
  Big moments show an emote (`!` or `♪`).
- **Side quest:** Tale-keeper Orsolya (Stonecircle) asks after Apprentice Joachim, who is
  copying fossils at the Fossil Cliffs (28, 12). Reward: Bright Rekindle ×2.
- **Wanderers:** 3 per town, radius 1–2, only on plain townsfolk (never trainers, gift or quest
  givers, healers, or the greeter, whose intro walk stays clear).
- **New code** sits in one block at the end of `world/scripts.ts` (`// NPC-REGION: living NPCs`):
  `FIRST_WILDS_NPC_LIFE`, `APPRENTICE_QUEST`, `FIRST_WILDS_QUESTS`, `FIRST_WILDS_QUEST_FOLK`.
  The greeter, the intro and `story/**` are untouched; no trainers added or removed.

## Checks

- `npx vitest run tests/sim tests/content`: 152 files pass.
- `npm run check`: typecheck, lint, layers, purity, namescan, 246 test files pass.
- `npm run build:e2e` + `tests/e2e/world/first-wilds.spec.ts`: 2 passed (desktop; phone
  projects skip by design). The intro still plays once with the wanderers around.
- In the real game (`?test=1&region=first-wilds`), Quartermaster Fenna's gift shows
  “You received Summit Orb ×5.” (`wayhearth-gift.png`); the kid, catcher and hall fan stroll and
  the quartermaster stays put (`wayhearth-wanderers.png`, positions sampled through the test API).

## Known limits

- Trainer `after` lines are joined into one line by the engine (`afterLine`), so each is kept
  short (two short sentences at most).
- Healers and clerks still share the names “Healer” and “Shopkeeper” across towns.
- Pickup tiles were chosen from dead ends and side pockets of the tile maps; they were not each
  walked to in the browser.
