# Track ENDGAME (gap-endgame): status

Branch `claude/gap-endgame`. Scope: GDD §17 (v0.35 formats) and §23 (v0.45 endgame; v0.56 changes
that touch it). Every GDD rule read here is approved text; where it leaves a detail OPEN, the reading
taken is logged below and in `planning/DECISIONS.md`.

## What was done

### 1. The endgame hub: the Horizon Quarter (an area, not a placeholder)
- New area `content/hub/world/horizon-quarter.area.ts` (region `hub`, a town, 30 × 18): eight venue
  doors in two rows, each with its attendant; the grandmaster; a south walk with the Quarter's
  healer (`heal`), a store (`shop campus`), the Atlas board kiosk and the expedition guide;
  Professor Ashdown and two rivals (Cassia, Nadia; wandering) on the plaza; signs.
- Exits: the **Horizon gate** on the campus's west edge (new warp + gate on `campus.area.ts`,
  `opensWhen: hub-epilogue-done`, closed text "opens once the world has a number one"), and the
  **ferry** to the World Arena (script warp).
- People: `content/hub/world/horizonScripts.ts` (17 triggers). Each attendant says what its venue
  asks and opens that venue's panel (`endgame.hub { section: 'facility:<id>' }`); the grandmaster
  opens the trials; the kiosk the whole board; the guide the expeditions.
- The Atlas board (`src/game/endgame/hub.ts`) is rebuilt: sections `all`, `arena`, `expeditions`,
  `trials`, `facility:<id>`; the whole board lists every facility and the trials with Open buttons
  and a Back button. The menu's "Atlas board" entry and the epilogue still open it.

### 2. Facilities: 1 → 8 (`content/endgame/facilities.ts`)
| Venue | Format (§17) | Rules | Rewards (first time a run reaches the streak) |
|---|---|---|---|
| Horizon Spire | singles knockout | 3 entrants, level 420, full heal, sets of 7 | 7/14/21/35/49 |
| Twin Span | doubles knockout | 4 entrants, level 420, sets of 7 | 7/14/21/35 |
| Colossus Court | boss | foes +20 levels, 2 actions a turn, sets of 5 | 5/10/20 |
| Hourglass Keep | survive | last 6 turns vs foes +30 levels | 5/10/20 |
| Warden Ring | guard an ally | doubles; entrant 2 is the ward; foes −30 levels | 5/10/20 |
| Long Road | endurance | HP, status, stamina carry inside a set; items only | 5/10/20 |
| Lantern Archive | restricted | entrants share a type; level cap 420; a rule per set (power ≤ 80 → no combos/Calls → physical+status, no items → all of them) | 7/14/28 |
| Kindred Bridge | cooperative | doubles, 2 entrants beside a rival partner (5 in turn by run), vs two trainers | 5/10/20 |

Engine: `FacilityDef.style` and `entryRule` (contract), `facilityRestriction`, `facilityPartner`,
`foeLevelBonus`, co-op opponents (`second`, `ally`), endurance `carry` (per-mille HP/stamina,
status) with `carryAfterBattle`; the run's carry is dropped at a set's end. Game:
`prepareSpireBattle` applies the style (rules, second trainer, partner, carried state) for any
facility; the generic aliases `prepareFacilityBattle` etc. are exported.

### 3. Grandmaster tactical trials: 0 → 7 (`content/endgame/trials.ts`)
Even Ground (no faints), Against the Clock (≤ 12 turns), The Titans (boss pair, 2 actions), Hold
the Line (survive 10 turns), The Ward (doubles guard), Old Ways (restricted: power ≤ 60, no combos,
no Calls), The Grandmaster (boss, ≤ 20 turns). Set teams on both sides, a fixed seed, no items, a
chain of openings, a hint after two attempts, a one-time reward (manuals and held items). Engine
rules: `src/engine/endgame/trials.ts` (`judgeTrial`, `recordTrial`, `trialOpen`, `trialRules`);
game: `src/game/endgame/trials.ts`; records in the `endgame` slice's optional `trials` field.

### 4. Special formats in real content
| Format | Campaign | Facilities | Trials |
|---|---|---|---|
| boss (2 actions) | every story `boss` battle the game can stage (first-wilds-kael, tidewater-teague, canopy-loom-guardian; checked) | Colossus Court | The Titans, The Grandmaster |
| survive | Canopy council warden's test (`story-survive`, 5 turns) | Hourglass Keep | Hold the Line |
| guard an ally | — (see deferred) | Warden Ring | The Ward |
| cooperative | engine + world path (`battle { ally }`), tested | Kindred Bridge | — |
| restricted | — | Lantern Archive | Old Ways |
| endurance | (High Council, existing) | Long Road | — |

Engine work: restricted battles (`BattleRules.restriction`, `restrictSetup`, applied in
`simulateBattle`); cooperative play end to end (`PreparedBattle.ally`, the driver composes the
player with the partner's agent through `cooperativeAgent`, the view passes it on;
`SliceGame.prepare` gives an `allyTrainerId` its own `ally:<id>` controller instead of
overwriting the foe's agent). Script `battle` takes `preset` and `ally`
(`setPieceBattle` helper in `content/story/hub/script.ts`). No triples.

### 5. Rare expeditions as a journey (integrator addition; on track LEGENDS' sites)
`origin/claude/gap-legends` is merged (one import conflict in `src/contracts/endgame.ts`,
both sides kept).
- **Start** on the Atlas board (from the expedition guide or the menu) closes the board and takes
  the player, with a fade, to the legendary's site area (`LegendarySiteDef.siteArea`, its arrival
  tile). If the player already stands there (LEGENDS' `&expedition=` test start), the board stays.
  An expedition under way shows **Travel to the site** when the player is elsewhere.
- **On the site**, every 5 steps (`EXPEDITION_STEPS`) meet the expedition's next encounter: the
  approach battles (LEGENDS' site habitats), then the legendary with its one throw. The area's own
  wild rolls pause on the site while the expedition is under way (a `stepEncounter` hook on
  `WorldSystems`, asked before the wild roll). Code: `src/game/endgame/journey.ts`; wiring:
  `src/game/slice/play.ts` (command `endgame.expeditionEncounter`).
- **Return**: when the expedition ends (caught, failed, lost or fled), the expedition guide
  offers the ferry back to the Horizon Quarter (beside the ferry pilot) or to stay.
- The board's Continue still plays the next encounter from the board, as before (LEGENDS' e2e
  uses it).

## Numbers
- Facilities 1 → 8; trials 0 → 7; hub area 0 → 1 (17 people, 2 exits, 2 services).
- New tests: `tests/sim/endgame/restrictions.test.ts` (11), `tests/sim/endgame/hub-area.test.ts`
  (4), `tests/sim/story-runtime/endgame-facilities.test.ts` (15: each format's rules and that
  each venue is winnable by a smart player), `tests/sim/story-runtime/endgame-trials.test.ts` (3:
  every trial solvable on its fixed seed, reward once, opening chain and hint),
  `tests/sim/story/set-pieces.test.ts` (3: boss battles act twice and are winnable, the survive
  set piece is winnable, co-op prepare), one interpreter test; e2e
  `tests/e2e/endgame/quarter.spec.ts` (3 tests × desktop, phone-portrait, phone-landscape: hub
  area, a Colossus Court boss battle, a trial) and `tests/e2e/endgame/journey.spec.ts` (start an
  expedition → arrive at the site → an approach encounter there → flee the next → ferry back).
- Journey sim: `tests/sim/story-runtime/expedition-journey.test.ts` (steps, approach then
  legendary, ordinary steps after the end). `tests/e2e/endgame/hub.spec.ts` now follows Start's
  journey (reopens the board from the menu to leave).
- Trial solvability (fixed seeds, smart AI tier 4 / 3 / greedy): every trial cleared by tier 4
  except The Titans (tier 3 and greedy clear it; tier 4 loses on that seed).

## Checks run (after merging `origin/main`)
- `npm run check` (after the gap-legends merge): passes (267 test files, 4190 tests, 1 expected
  fail, 14 skipped).
- e2e, desktop + phone-portrait + phone-landscape: `tests/e2e/{endgame,world,story,slice,screens,touch}`:
  306 passed, 0 failed, 153 skipped (project-specific skips already in those specs).
- After the gap-legends merge and the journey: e2e `tests/e2e/{endgame,world,story,slice}` on
  all three viewports: 103 passed, 0 failed, 86 skipped.
- Shared helper change: `fightToEnd` (tests/e2e/helpers.ts) now answers the switch offer with
  "Keep going" and rests when no move is usable; before, both waited until the test timed out.

## Deferred
- **Guard-an-ally and co-op in the campaign story.** The region trainer data already authors
  faction battles of these kinds (`*_FACTION_BATTLES`: `guard`, `coop`/`coopRival`, `twoOnOne`,
  `endurance`, with `allyRivalId`), but the story spines do not use those trainers: most story
  `battle` trainer ids (e.g. all of Iron Capital's, Fjord's, Terrace's, Starwell's, Sky Shelf's,
  `first-wilds-brae`, `first-wilds-firstborn`) are **not in the game's trainer database**, and no
  rival partner trainer def exists to stand beside the player. Wiring them needs the story ↔
  trainer id mapping first (see ruling 1). The engine and world path is ready
  (`setPieceBattle(..., { preset: 'story-guard-ally', format: 'doubles', ally })`).
- Tournaments (bracket events) as a facility kind: §23 names "facilities and tournaments"; the
  eight venues are streak venues. A bracket venue can reuse the World Arena's engine.
- Human difficulty tuning of trials and venues (sims only prove they are winnable).
- Co-op replacements: in the Kindred Bridge the player's replacement prompt may offer the
  partner's benched Kindrel (the engine's replacement options are per side).

## Integrator ruling needed
1. **Missing story trainers.** 40+ story `battle` ids are not in `db.trainers` (list from
   `gameStoryData()`; e.g. `iron-capital-kael`, `fjord-hale`, `terrace-ness`, `sky-shelf-strand`,
   `first-wilds-brae`, every `*-championship-final`; GAP-LEGENDS added the tomb guardian,
   the Elder and the Firstborn). Which track maps them to the region's faction trainers (e.g.
   `ic-dominion-marshal-kael`)? Until then those boss battles cannot run as boss-format battles.
2. **Facility formats and rewards** are OPEN in §23; the eight venues above are this track's
   reading (one §17 format each). Confirm or adjust.
3. **Warden Ring foes −30 levels**: equal-level guard battles were not winnable in sims (the AI
   focuses the ward). Confirm the handicap or prefer a different guard rule (e.g. a tougher ward).
4. **Boss actions in doubles**: the engine applies `actionsPerTurn` only to a single active
   Kindrel; boss facilities and trials are therefore singles. Confirm.
5. **Brief vs code**: the brief said no game path used the boss preset; campaign `boss` battles
   already used it (`presetIdFor('boss')`) where the trainer exists. Now covered by tests.
6. **Expedition journey placement.** Expeditions start from the Atlas board (the guide in the
   Horizon Quarter or the menu) and the player travels by a fade; the GDD names no departure
   point. Confirm, or place a departure NPC per region.
