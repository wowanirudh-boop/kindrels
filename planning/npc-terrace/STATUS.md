# NPC-REGION: Terrace Highlands — status

Track NPC-REGION for `terrace`, built on the NPC-CORE builders (`planning/npc-core/HOWTO.md`).
Base: `claude/npc-core` at 71f4418. Branch: `claude/npc-terrace`.

## Counts (before → after)

Counted by a throwaway script over `content/regions/terrace/**`. "Townsfolk" means every trigger
with role `townsfolk` (town folk, mending-house and store visitors, route travellers, gift givers,
the tutor and the quest folk). Healers, clerks and the four traversal-item counters are not counted.

| Measure | Before | After |
| --- | --- | --- |
| Placed trainers with an `after` line | 0 / 69 | 69 / 69 (rivals are in `story/`, not touched) |
| Gifts (`T.gift`) | 0 | 8 (Barleygate 3, Stepvale 1 crest-gated, Mistcloister 1, Ropehang 1, Saltstair 1, Mirrormere 1) |
| Reacting townsfolk | 12 / 69 (two-state, mostly at region end) | 28 / 77 = 36 % (`react`, 2–3 steps) |
| …of which react to the first crest (`hall-terrace-stepvale-won`) | 0 | 11 (10 folk + the crest gift) |
| Wanderers | 0 | 23 (Barleygate 4, Stepvale 4, Mistcloister 4, Ropehang 3, Saltstair 4, Mirrormere 4) |
| Pickups | 0 | 23 (1 hidden per town; 2–3 per route on 8 routes); 2 rare (Breath Bead, Whole Tonic, both hidden) |
| Side quests | 0 | 1 ("Word from the ridge") |
| Duplicate townsfolk speaker names | 9 names (Visitor ×6, Resident ×6, Shopper ×6, Youngster ×4, Pilgrim ×3, Farmer, Flag weaver, Goat herder, Glacier guide ×2) | 0 |
| "Red roof" lines | 1 (Barleygate greeter, owned by STARTERS-CORE) | 1 (unchanged) |

## What was added

- **After lines.** Every hall junior, hall master, Continuum member and route trainer has an
  `after` line (a tip, a hint or a bit of character). Hall masters name the next hall in order:
  Stepvale → Mistcloister → Icefall → Ropehang → Cinder → Saltstair → Mirrormere's court.
  Done as an optional `after` on the trainer rows in `trainers/{halls,factions,routes}.ts`.
- **Gifts.** Barleygate: Seed keeper Alma (Field Orb ×5), Aunt Brisa (Mending Salve ×3),
  Runner Tavi (Stamina Draught ×2, the battle item). Stepvale: Harvest elder Tomas (Keen Orb ×3,
  only after the first crest). Mistcloister: Sister Moira (Clearwater Drops ×2). Ropehang: Charm
  seller Vida (Rekindle Spark). Saltstair: Net mender Agna (Shore Orb ×3). Mirrormere: Ice fisher
  Aud (Frost Orb ×3).
- **Status tutor.** Herbalist Maud in Barleygate explains burn, frostbite, poison, venom,
  paralysis and sleep, and the cures (Clearwater Drops, a mending-house rest). The numbers match
  `src/engine/battle/effects/statuses.ts` (burn halves physical hits, frostbite special ones;
  sleep 1–3 turns; venom grows each turn).
- **Reactions.** Steps keyed on the Stepvale, Mistcloister, Ropehang and Saltstair crests and on
  `terrace-keepers-met`, `terrace-evacuated` and `terrace-story-done`; big moments show `!` or `♪`.
- **Side quest.** Flag weaver Sefa (Barleygate) asks after her brother Emeric, a flag tender on
  Prayer-Flag Ridge (west side). Talk to him, go back: Wool Scarf (held: no frostbite), useful for
  the snowy second half.
- **Wanderers** (radius 1–3) only on plain or reacting folk, never on trainers, gift or quest
  givers or healers, and away from trainers' sight lines.
- **Names.** Every townsperson has a personal name ("Farmer Jory", "Young Tam", "Captain Rask").

## Coordination

- Barleygate greeter and welcome sequence untouched (STARTERS-CORE).
- No edits under `story/**`; no trainers added or removed (STORY2).
- New folk sit in one block at the end of `world/scripts.ts` (`// NPC-REGION: living NPCs`);
  existing `T.folk` entries were edited in place for names and reactions. The Barleygate flag
  weaver, Saltstair net mender and Mirrormere ice fisher moved into that block (quest giver, gifts).
- `tests/sim/world/terrace-entry.test.ts` now also counts `TERRACE_NPC_LIFE` and
  `TERRACE_QUEST_FOLK`, and accepts Terrace crest flags.

## Verification

- `npx vitest run tests/sim tests/content`: 152 files, 2661 passed, 14 skipped.
- `npm run check` (typecheck, lint, layers, purity, namescan, all tests): 246 files, 3907 passed,
  1 expected fail, 14 skipped; exit 0.
- `npm run build:e2e`: built. `tests/e2e/world/terrace.spec.ts` and `terrace-entry.spec.ts`:
  2 passed on desktop (phone projects skip these by design).
- Screenshots (`?test=1`, Barleygate): `barleygate-1.png`, `barleygate-2.png`, 6 s apart. The
  farmer and goat herder have moved between them (wanderers); Seed keeper Alma (gift) stands
  above the road and Herbalist Maud (status tutor) below it. No page errors.
