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

### 6. v2: integrator rulings and the remaining gaps
- **(a) Expedition journey**: done (section 5, merged on `origin/claude/gap-legends`).
- **(b) Tournaments.** `content/endgame/tournaments.ts`: the **Crown Circuit**, a 16-trainer
  single-elimination cup on the World Arena's bracket engine (`createBracket`, `drawBracket`,
  `simulateMatch`, `generateEntrants`, `entrantTrainerDef`). Singles, 3 Kindrels at level 420
  (battle copies), entrants generated per cup (same team size as the entry), NPC-only matches by
  the rating model, AI tier rising by round (2, 3, 3, 4), semi-final losers play for third,
  leaving forfeits. Finish = 1st–4th from the final and third-place match, else 5th (out in the
  quarter-final) or 9th (round of 16). First-time rewards by finish (3rd, 2nd, 1st); no money.
  Engine `src/engine/endgame/tournaments.ts`, game `src/game/endgame/tournament.ts`, records in
  the `endgame` slice's optional `tournaments` field. The board gets a Tournaments list and a
  `tournament:<id>` section; the Crown Circuit steward stands in the Quarter at (27, 7).
- **v2.1, cup retune.** The integrator saw "a smart player can win a cup" fail (0 of 24 cups)
  where it passed here (1 of 24). Both are the same finding: at equal levels a cup is four
  near coin-flip battles (about 55% each), so a smart player wins roughly one cup in 20, and
  24 tries can miss. Small floating-point differences between machines change a few seeds'
  battles (the two runs' finish lists match for most saves and differ for a few). No time,
  `Math.random` or shared state was found in the test (it gives the same finishes in default,
  `--pool=forks` and `--no-isolate` runs). Fix, by retuning the cup and not the check: the field
  grows stronger by round, entrants at **330, 355, 385, then 420** in the final
  (`TournamentDef.foeLevelByRound`). Smart-player cups won over the same 24 saves: equal
  levels 1/24; AI tiers lowered 1/24; roles by round 1/24; levels 340–400 4/24; **330–420
  5/24** (chosen); an 8-trainer cup 4–5/24. The test now plays all 24 cups to their end (six
  slices of four saves, each about 1.5–1.8 s against the default 5 s limit) and then checks
  that at least one cup was won.
- **(c) Co-op replacements.** Reading: in a cooperative battle each trainer commands only its own
  Kindrels (§17 v0.35, "cooperative"). The player's co-op side now records who owns each roster
  entry (`SideSetup.owners`); the engine allows a switch or replacement for a slot only from
  that slot's trainer, refills a slot only while its own trainer has an able Kindrel (the other
  slot stays empty otherwise), each Kindrel's view names its `owner`, and `cooperativeAgent`
  shows each controller only its own bench (so the AI, the player's prompt and the replay driver
  all follow). Two opposing trainers share one AI agent, so their side stays unowned, as before.
- **Ruling 3, Warden Ring.** The −30 level handicap is gone. New guard rule **cover**
  (`guardAlly.cover`, engine): once an opponent's single-target hit lands on the ward, further
  opponents' single-target hits aimed at it that turn and the next strike its partner instead
  (spread hits still reach it). Measured win rates, smart player, 60 saves (half the late save's
  own party, half strong finals), first battle:

  | Rule | Wins |
  |---|---|
  | equal levels, no rule (before) | 2/60 |
  | foes −30 levels, no cover (v1) | 5/60 |
  | **equal levels + cover (now)** | **4/60** |
  | cover + foes −10 | 7/60 |

  Cover alone makes it winnable, so no level handicap is used (as ruled). It stays the hardest
  venue; the winnable sim tries up to 60 saves. A tougher ward (a held item) was not needed.

- **Rewards (integrator ruling with ECON, mirrors integ-w30 `61a1d184`):** no facility, trial
  or tournament reward re-awards a campaign manual (ECON's `CREST_MANUALS`; manuals are not used
  up, so a second copy is worthless). The 18 such reward slots (17 facility and trial, 1
  tournament) now give the non-shop held items Sight Lens, Whetstone Chip, Breath Bead, Thrift
  Knot and Kite Feather; the endgame-only manuals (Wildwood Rite, Radiant Mend, Canopy Beam) are
  unchanged. A sim guards it (`tests/sim/endgame/restrictions.test.ts`). Proposal for richer
  postgame rewards: new endgame-only manuals (one per venue) once the moves track can add moves;
  not done here.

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
  expedition → arrive at the site → an approach encounter there → flee the next → ferry back);
  v2 adds a Crown Circuit e2e (steward → enter → first round) on all three viewports and
  `tests/sim/story-runtime/endgame-tournament.test.ts` (4), plus co-op owner and cover-rule sims
  in `endgame-facilities.test.ts`.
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
- v2 (tournament, co-op owners, cover rule; `origin/main` merged, already up to date):
  `npm run check` passes (268 files, 4197 tests, 1 expected fail, 14 skipped); e2e
  `tests/e2e/{endgame,world,story,slice,battle}` on all three viewports: 166 passed, 0 failed,
  86 skipped.
- v2 final (reward fix; `origin/main` with integ-w29 merged, two import conflicts resolved):
  `npm run check` passes (268 files, 4152 tests, 1 expected fail, 14 skipped); e2e
  `tests/e2e/{endgame,world,story,slice,battle}` on all three viewports: 171 passed, 0 failed,
  84 skipped.
- v2.1 (cup retune): `npm run check` passes (268 files, 4158 tests, 1 expected fail, 14
  skipped); e2e `tests/e2e/endgame` on all three viewports: 19 passed, 0 failed, 2 skipped
  (the desktop-only hub spec).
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
- Human difficulty tuning of trials and venues (sims only prove they are winnable).

## Integrator ruling needed
1. **Missing story trainers** (assigned to GAP-STORYIDS). 40+ story `battle` ids are not in `db.trainers` (list from
   `gameStoryData()`; e.g. `iron-capital-kael`, `fjord-hale`, `terrace-ness`, `sky-shelf-strand`,
   `first-wilds-brae`, every `*-championship-final`; GAP-LEGENDS added the tomb guardian,
   the Elder and the Firstborn). Which track maps them to the region's faction trainers (e.g.
   `ic-dominion-marshal-kael`)? Until then those boss battles cannot run as boss-format battles.
2. **Facility formats and rewards** are OPEN in §23; the eight venues above are this track's
   reading (one §17 format each). Confirm or adjust.
3. **Warden Ring**: ruled; replaced by the cover rule (section 6). Confirm the rates are
   acceptable for the hardest venue.
4. **Boss actions in doubles**: the engine applies `actionsPerTurn` only to a single active
   Kindrel; boss facilities and trials are therefore singles. Confirm.
5. **Brief vs code**: the brief said no game path used the boss preset; campaign `boss` battles
   already used it (`presetIdFor('boss')`) where the trainer exists. Now covered by tests.
6. **Expedition journey placement.** Expeditions start from the Atlas board (the guide in the
   Horizon Quarter or the menu) and the player travels by a fade; the GDD names no departure
   point. Confirm, or place a departure NPC per region.
