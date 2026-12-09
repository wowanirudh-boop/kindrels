# TOWNLIFE-iron-capital: minor decisions (for `planning/DECISIONS.md`)

| Decision | Rationale |
| --- | --- |
| Region-local interior helpers (`world/interiors.ts`) instead of editing `content/_lib/services.ts` | Shared code is CORE's; the shared ids keep triggers, heal and respawn working. |
| One file per town for extra rooms (`world/rooms-<town>.ts`) | Parallel work on towns without touching `region.ts` or `scripts.ts` each time. |
| Halls moved out of the top third, roads bent (no full-width band) | The integrator's audit found these two patterns in almost every town of every region. |
| Hall rooms keep their trainer spots; only walls and props change | Varies the rooms without moving trainer data or story positions. |
| Quest opponents are script-only trainers (`IRON_CAPITAL_QUEST_TRAINERS`) | Keeps "three per route, one per town" placements; the battle happens only while its quest is open. |
| The catch quest finishes on a win or a catch, stays open on a flee | Lets players without spare orbs finish it; a catch is a bonus with its own thanks line. |
| Rewards: consumables or plain held items, at most three | Never a crest manual; no sale-cap pressure. |
| Cinder Gate's quest scouts the road instead of checking on a relative | That shape repeats in five regions. |
| Route beats as optional enterArea scenes (like the existing town arrivals) | Plays once, never blocks the spine, uses the existing hook mechanism. |
| Moved town trainers: Foundry Ward (Milos) to (32, 18), Portwatch (Ferenc) to (24, 15), Grainhold (Ottokar) to (40, 28), Timberfall (Ursel) to (13, 8); Quarrytown's Anton faces left | Their old tiles became buildings or faced rock. |
