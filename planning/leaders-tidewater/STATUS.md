# LEADERS-tidewater status

Branch `claude/leaders-tidewater`, base `main` 9e8795e, **merged with `claude/leaders-core`** (the `TrainerPlan` contract, the plan-aware AI and the skill-gap harness). **This branch must merge after LEADERS-CORE.**

Merged LEADERS-CORE up to milestone 4 (`5feb99af`, authored moves scale with level).

Plan and per-leader design: [PLAN.md](PLAN.md). Decisions: `planning/DECISIONS.md`, 2026-12-09 rows.

## Done

- **Plans for all eight leaders** (`content/regions/tidewater/trainers/leader-plans.ts`, on LEADERS-CORE's contract), carried by authored movesets in `halls.ts`, `factions.ts` and `championship.ts`. The six halls use six different archetypes: speed control, doubles synergy, pivot, stall, Call-driven, set-up sweeper. Teague: speed and accuracy disruption; the champion: combo exam.
- **Every authored move is legal** for its member at the level it is built at (learned, or teachable by the player's own manual rule), at k 0 on every difficulty and at k 1–4 (`tests/sim/regions/tidewater/leaders.test.ts`).
- **Hall trials** (`content/regions/tidewater/world/hall-trials.ts`): a trial guide inside each hall door explains the master's plan and asks how to beat it; the right answer sets `tidewater-trial-<area>-passed`. One import and one spread in `world/scripts.ts`; one NPC object per hall area file. The hall trainers' lines now name a piece of the counter.
- **Skill-gap harness of this track** (`tests/sim/regions/tidewater/skillgap.ts`) and a CI pin (`skillgap.test.ts`); LEADERS-CORE's harness used for the final numbers below.

## v0.77: never-evolving finals not early (2026-12-09)

Merged `claude/integ-w39` (f6bdb6f3). The integrator's reading: none of the 33 never-evolving final forms may be caught, gifted or fielded by a trainer before Tidewater's third hall (story position 400), on any difficulty.

- **Trainers (this track's files): fixed.** Two of my Master-only extra members were early: Garrow's Cosmoflare → Bilgewig (bug, a first stage there) and Vane's Crestwyrm → Bogwhelp (dragon, not final at story 250). No other trainer before hall 3 fields one, on any difficulty. Families stay under their caps; the Tidewater, trainer and difficulty tests pass.
- **Gifts:** none in Tidewater.
- **Wild (not in this track's files, `content/regions/tidewater/habitats/tidewater.ts`): reported, not changed.** Habitats with an early form: `glasswater-lagoon` (aurapuff), `rootwater-reeds` (eavehang), `floodplain-ricegrass` (spurbrawl, cuspecter), `floodplain-ponds` (tombcarp), `fogreed-maze` (ridgetusk), `eveningtide-saltgrass` (cosmoflare), `eveningtide-lagoon` (crestwyrm). Glasswater, the mangrove reeds and the floodplain are on the legs to halls 1 and 2; the maze and Eveningtide span hall 2 to hall 4, so they count where their slots are open before hall 3. Headwater (lockantler) and Cinderfen (roastork) are later and fine. These need the habitats' owner.
- `npm run check`: 7 test files fail, all other regions' skill-gap and difficulty tests after v0.77's stat changes (Canopy, Sky Shelf, Starwell, Iron Capital, Terrace); none Tidewater's. No-grind passes.

## Hard and Master content: live (DIFFICULTY milestone 1, 2026-12-09)

Merged `claude/integ-w38` with DIFFICULTY's v0.76 engine (c072c45e). `TIDEWATER_DIFFICULTY_CONTENT_LIVE` is true; the masters carry their content where they are exported (`halls.ts`). Changes from the first pass below, by DIFFICULTY's authoring rules (`planning/difficulty/STATUS.md`):

- **Alternates only on non-plan members.** A plan member is the lead, a win condition, or a member whose authored moves carry a plan key move. That rules out the earlier alternates for Vane (Bilgewig carries Hold Fast), Quayle's Bowreed (Silk Snare, Hold Fast), Teague (every member carries Hold Fast) and the champion (every member is the lead, the win condition or carries a key move). **Vane, Teague and the champion take no stronger alternate** (reported, nothing changed on Normal); Vane and the early masters still grow on Hard and Master through their extra members.
- Final alternates: Garrow bobspin → brewdash; Pask tinsbill → conduray, flitglow → beamwhelk; Quayle bilgewig → nivisnout; Kerrow cobblecalf → beamwhelk; Wickett roastork → cindrime.
- Extra members (Hard 6, 6, 6, 6, 8, 8; Master 8), after the every-difficulty members. Garrow's Elmsprig became Brookskip and his Master-only Brookskip became Cosmoflare: Elmsprig was at its cap (14 against 13 with other regions' v0.76 additions).
- **No Hard- or Master-only trainers.** DIFFICULTY's content-only table shows no Tidewater shortfall on Hard or Master; the six estimated earlier are removed.
- Tidewater removed from `PINNED_BY_DIFFICULTY` in `tests/sim/trainers/hall-master-ladder.test.ts`.
- **Shared test fixed, not loosened:** `hall-master-ladder.test.ts` counted every authored member as the master's size, so a master with Hard and Master members failed the Casual/Normal ladder. It now counts the Normal team (`teamOnDifficulty(master, 'normal')`, as DIFFICULTY's STATUS asks of region tests), in the ladder case and the "adding members changes no level" case. With that, Iron Capital's pin there (waiting for milestone 1) passed as an `it.fails`, so it is removed.
- Region tests read the Normal team (`trainers.test.ts`: `trainerOnDifficultyTeam(d, 'normal')`); the move-legality check builds each difficulty's own team.
- Casual and Normal: DIFFICULTY's digests (`tests/sim/difficulty/casual-normal.test.ts`) pass.
- `npx vitest run tests/sim/regions tests/sim/trainers tests/sim/difficulty`: 770 passed, 53 expected fail, 7 failed, none Tidewater's: Iron Capital (plan members on Hard, authored moves, stages), and the repetition checks of First Wilds, Sky Shelf and Terrace on aurapuff (13 against 12; the integrator attributes it to Iron Capital and asked for no compensation, though Pask's Master-only Aurapuff is one of the 13) and asterfist.
- Still red in `tests/sim`, not Tidewater: `tests/sim/difficulty/v076.test.ts` "fields every plan member … on every difficulty" fails on Iron Capital's alternates (being fixed there).

## Hard and Master content, first pass (before milestone 1)

Merged `claude/integ-w38` (4a7f31c5: the `difficulties` contract on trainers and team members). Content: `content/regions/tidewater/trainers/difficulty.ts`; checks: `tests/sim/regions/tidewater/difficulty.test.ts`.

**Not live yet.** The engine does not filter by `difficulties` until DIFFICULTY's milestone 1, so a tagged member would also be fielded on Casual and Normal. The content is applied only when `TIDEWATER_DIFFICULTY_CONTENT_LIVE` (in `difficulty.ts`) is true; it is false. Casual and Normal are unchanged: every authored team and the trainer list are as before. The Hard and Master trainers are behind a function (`tidewaterHardTrainers()`), because the campaign reads every trainer-shaped value a region module exports. **When milestone 1 lands: set the switch to true, run DIFFICULTY's per-difficulty size and content-only checks, adjust the trainer count to its table, and unpin Tidewater.**

The tests apply the content and filter it by difficulty as the contract says (a filtered-out member leaves no gap: the alternate takes its base member's place in the order, so its level is the base member's on the ladder). They check: the Casual and Normal view equals today's teams exactly; Hard masters field 6, 6, 6, 6, 8, 8 and Master 8; the lieutenant and champion keep their size; one to three alternates per leader, never a plan member, each sharing a type with what it replaces; every difficulty's team builds, with every authored move learnable at the member's level (k 0, 1, 4); the Hard and Master trainers stand on open, free tiles with catalog-safe families; and Tidewater stays within its repetition baseline (70 overlapping teams) and every family under its cap, with all of this content counted.

### Alternates (authored member on Casual and Normal → stronger member on Hard and Master)

| Leader | Alternates | Why stronger |
|---|---|---|
| Garrow (hall 1) | bobspin → brewdash | water; base total 342 → 351 at stage 1 |
| Vane (hall 2) | bilgewig → brookskip (keeps Hold Fast, the second guard) | bug; 439 → 516 |
| Pask (hall 3) | tinsbill → conduray; flitglow → beamwhelk | electric 492 → 507; light 425 → 516 |
| Quayle (hall 4) | bowreed → brookskip (keeps Silk Snare and Hold Fast); bilgewig → nivisnout | bug 415 → 516; bug 439 → 514 |
| Kerrow (hall 5) | cobblecalf → beamwhelk | rock-side wall; 501 → 516 |
| Wickett (hall 6) | roastork → cindrime | fire; 481 → 521 |
| Teague (lieutenant) | coronip → chimarrow (keeps the poison set); bitternook → cowlwhip | poison 499 → 502; dark 496 → 509 |
| Sallow (champion) | bowreed → bilgewig; brazflit → boilcalf | bug 515 → 539; fire 513 → 517 |

No plan had to refuse an alternate: every leader has at least one non-core member.

### Extra members (halls 1–4)

| Master | Hard (`hard`, `master`) | Master only |
|---|---|---|
| Garrow | usnipede, brookskip, bowreed (→ 6) | boughkin, cosmoflare (→ 8) |
| Vane | bellowpip, brawlkin, bristlepig (→ 6) | crestwyrm, cirrip (→ 8) |
| Pask | (already 6) | aurapuff, cuspecter (→ 8) |
| Quayle | (already 6) | brazflit, usnipede (→ 8) |

### Hard- and Master-only route trainers (three Kindrels each)

An estimate until DIFFICULTY's per-hall table lands: one before halls 3 and 4, two before halls 5 and 6.

| Trainer | Before | Where | Team |
|---|---|---|---|
| Sabine, night trader | hall 3 (Lantern Market) | Lantern Market (19, 4) | chasmole, conduray, bloomote |
| Oren, pan foreman | hall 4 (Saltreach) | Saltreach (19, 26) | cindrime, cloakit, bogwhelp |
| Ailsa, cliff warden | hall 5 (Headwater) | Headwater Pass (31, 13) | clackpip, cogwhorl, boughkin |
| Dunstan, sluice mechanic | hall 5 (Headwater) | Headwater Pass (33, 27) | eavehang, ridgetusk, aurapuff |
| Maren, vent watcher | hall 6 (Cinderfen) | Cinderfen (23, 17) | bonfox, crestwyrm, tombcarp |
| Ivo, tube runner | hall 6 (Cinderfen) | Steamvent Tubes (9, 17) | cuspecter, thrasaur, boughkin |

None of them repeats another Tidewater team (each shares at most one family with any team, none with a two-member team).

## Hall masters grow through the region: 3, 3, 6, 6, 8, 8 (GDD v0.72, owner decision, 2026-12-09)

Merged `claude/integ-w37` (00d327fb). v0.72 replaces v0.71's eight. Tidewater's masters now field, in hall order:

| Master | Size | Team (plan core first) |
|---|---:|---|
| Garrow (Stiltmoor) | 3 | bullfry (lead, Tide Pull), nookfern (win condition, Sticky Sap and Burnish), bobspin |
| Vane (Upriver Mill, doubles) | 3 | bullfry (guard), charlug (striker, Kindle), bilgewig (guard) |
| Pask (Lantern Market) | 6 | cymbolt (lead), tanglevolt, tinsbill, revclick, cablefry (Static Hum), flitglow |
| Quayle (Saltreach) | 6 | spurbrawl (lead), chimarrow, bowreed, coronip, nettlepuff, bilgewig |
| Kerrow (Headwater) | 8 | as under v0.71 |
| Wickett (Cinderfen) | 8 | as under v0.71 |

- Every plan keeps its lead, win condition and key pieces; both three-member plans still work (speed control: two Speed droppers and the Burnish win condition; guard and strike: two guards and a striker).
- Garrow returns as a championship entrant again (three members, all catalog-safe); Merle goes back to being a route trainer only.
- Pask's sixth is Flitglow: Lampip, picked first, is now over its family cap (23 against 22, after other regions' additions).
- Repetition: Tidewater stays at 70 overlapping teams (the baseline); no family over its cap.
- Levels on the ladder's default spread; no compensating change. The k 0 first-leg cut no longer changes Garrow (he fields three anyway).

### Measurements (40 runs each, k 0 Normal unless stated)

| Master (size) | Tier 4, counter-picked team (≥ 70%) | Masher, random party of 8 (reported) | Difficulty curve, expert, per try |
|---|---:|---:|---:|
| Garrow (3) | 100% | 100% | 100% |
| Garrow (3), k 1 | 100% | 100% | |
| Vane (3) | **33% (misses; pinned `it.fails`)** | 35% | 75% |
| Vane (3), k 1 | 100% | 70% | |
| Pask (6) | 80% | 10% | **28%** |
| Quayle (6) | 100% | 75% | 93% |
| Kerrow (8) | 100% | 55% | 85% |
| Wickett (8) | 100% | 68% | 90% |

Teague (faction boss) and Sallow (champion) keep their sizes and are not re-measured.

- **Vane misses the tier-4 target at k 0** with three members in doubles (33%); at k 1 it is 100%. Pinned with `it.fails` in `skillgap.test.ts`. Nothing tuned.
- **Pask's expert curve rate is 28% per try**, below curve1's band (87–100% within two tries, about 64% per try). Tier 4 with a counter team wins 80%. Reported; nothing tuned.
- **No-grind passes** (6 of 6): natural play reaches Headwater at 32 (limit 33), Masterful unchanged. The v0.71 conflict reported below is gone.

### Shared checks not yet on v0.72

- **`HALL_LEADER_TEAM_MIN` is still 4** in `src/engine/halls/halls.ts` (LEADERS-CORE's), so the halls engine's region check rejects Stiltmoor's and Upriver Mill's declared size of three. `tests/sim/regions/tidewater/trainers.test.ts` ("passes the halls engine's region checks") fails on this until the minimum is three. The data declares the true size rather than four.
- **`tests/sim/trainers/hall-masters-eight.test.ts`** still expects eight; Tidewater stays in its `PINNED` list (its known-miss case still fails, as it should) until LEADERS-CORE moves it to the v0.72 sizes.

## Superseded: hall masters field eight (GDD v0.71)

Merged `claude/integ-w37` (7b6d0714). Every Tidewater master now fields exactly eight; levels stay on the ladder (default spread, no added offsets); the plan members keep their places; hall trainers and route trainers keep their sizes; the k 0 first-leg ease is unchanged (Garrow is cut to three at k 0 Casual/Normal).

| Master | Added (fits the plan and hall type) | Hall type after |
|---|---|---|
| Garrow (Stiltmoor) | brewdash, nacrab (water), usnipede, elmsprig (grass) | water 4 of 8 |
| Vane (Upriver Mill, doubles) | bellowpip, bristlepig (bulky partners), brawlkin, crestwyrm (strikers) | doubles |
| Pask (Lantern Market) | lampip, aurapuff, flitglow (light answers that punish a stay-in) | electric 5 of 8 |
| Quayle (Saltreach) | bilgewig, brazflit, usnipede (bugs) | poison 4 of 8 |
| Kerrow (Headwater) | chillcurl, cobblecalf (wall) | ice 7 of 8 |
| Wickett (Cinderfen) | roastork, brazflit | fire 8 of 8 |

- **Garrow no longer returns as a championship entrant; Merle (tier C) does.** Only three Water families stay in the catalog at an entrant's final stage (bullfry, bobspin, brewdash), so four Water of eight needed Nacrab, which branches out. Swapping the returning trainer keeps Stiltmoor a Water hall (its art and sign unchanged) and the returning list at twelve. The first-leg cut now keeps bullfry, bobspin and brewdash; the curve1 first-halls pin passes.
- **Repetition:** Tidewater stays at 70 overlapping teams (the baseline). Vane's first striker pick (bladedart) newly flagged Greer, so it is crestwyrm. Elmsprig is at its cap, so the route trainer Merle's elmsprig became brookskip to make room for Garrow's. No family goes over its cap.
- **LEADERS-CORE's shared "every master fields eight" check** is not on this branch yet, so there is no Tidewater pin to remove.

### Skill gap with eight (this track's harness, 40 runs, k 0 Normal; masher with a random party of 8, tier 4 with a counter-picked team)

| Leader | Tier 4, counter-picked (≥ 70%) | Masher, random (reported) | Before (4–6 members) |
|---|---:|---:|---|
| Garrow, k 0 Normal (eased: three) | 100% | 100% | 100 / 100 |
| Garrow, Hard (eight) | 100% | 50% (meets hall 1's ≤ 50%) | 100 / 80 |
| Vane | **63% (misses; pinned `it.fails`)** | 0% | 90 / 20 |
| Pask | 93% | 8% | 100 / 13 |
| Quayle | 98% | 45% | 100 / 88 |
| Kerrow | 100% | 55% | 100 / 83 |
| Wickett | 100% | 68% | 100 / 85 |
| Teague (not a master; unchanged) | 100% | 35% | 100 / 35 |
| Sallow (champion) | 100% | 100% | unchanged (revised champion spread pending) |

Eight members cut the masher's wins at every hall master (by 13 to 100 points) and cost the prepared player only at Vane (doubles: 90% → 63%). Vane is pinned with `it.fails` in `skillgap.test.ts`; nothing was added to fix it.

### No-grind check: one assertion fails (v0.71 conflict, needs a ruling)

`tests/sim/no-grind/no-grind.test.ts`: Masterful is not the problem (Tidewater's halls grade 3, 3, 3, 2, 1, 2, as before except Headwater). **"Brings the hall team to every hall from 4 under the ace to the Solid limit" fails at Headwater: natural play arrives at 34 against Kerrow's ace of 25, one over the limit of 33** (it was 32 before the eight). Lantern Market and Saltreach rise by one as well. Cause: the hall team now beats eight Kindrels at each of halls 2–4 instead of four or five, at levels the ladder fixes, so the route's XP rises. Swapping added members for lower-yield forms (middle stages) did not move it. Levels may not be lowered and masters must field eight, so this is left for the integrator and the NO-GRIND owner (for example, the XP the extra members yield, or Headwater's position on the ladder). `npm run check` fails on this one assertion only (350 files: 1 failed, 5,751 passed, 30 expected fail, 14 skipped). Masterful (the 42-of-47 assertion) still passes.

## Results before v0.71 (masters of 4–6)

**Rulings applied.** The hall masher target is structural: a random party of eight beats masters of four to six at equal level whatever the plan (LEADERS-FJORD's re-measure; hall party size is an owner question). Until it is answered: do not chase the masher with numbers; meet the tier-4 target with a counter-picked team; keep the curve1 bands and `champion8`; make plans readable with trials that teach the counter; report the masher honestly. Hall 1 is measured off the eased first leg.

So every leader now uses the **default level spread** (the masher-chasing member offsets are removed). The one offset kept is the Vane twins' Bilgewig, which makes Hold Fast legal at level 15.

Measured with this track's harness (`tests/sim/regions/tidewater/skillgap.ts`): party of 8; the masher with a **random** team; tier 4 with a **counter-picked** team (the eight region families with the best type matchups against the leader's fielded team; LEADERS-CORE's counter-picked harness had not landed); plans passed to the leader's AI. 40 runs each (about ±8 points), k 0 Normal.

| Leader | Plan | Tier 4, counter-picked (binding, ≥ 70%) | Masher, random team (reported) |
|---|---|---:|---:|
| Garrow (hall 1) | speedControl | 100% | 100% (k 0 eased; 100% at k 1, 80% on Hard) |
| Vane (hall 2) | doublesSynergy | 90% | 20% |
| Pask (hall 3) | pivot | 100% | 13% |
| Quayle (hall 4) | stall | 100% | 88% |
| Kerrow (hall 5) | callDriven | 100% | 83% |
| Wickett (hall 6) | setupSweeper | 100% | 85% |
| Teague (lieutenant) | speedControl (disruption) | 100% | 35% |
| Sallow (champion) | combo | 100% | 100% (waits for the revised champion spread) |

CI pin: `tests/sim/regions/tidewater/skillgap.test.ts` plays the binding target (tier 4, counter-picked team, ≥ 70%) for halls 2–6 and Teague, 10 seeded runs each.

**Reading the masher column.** The plans that beat the masher at equal levels without extra numbers are the ones whose core punishes "hit the nearest foe with the biggest move": the doubles guard-and-strike (Vane) and the pivot with Static Hum (Pask). The guard-and-drop plans (Quayle, Kerrow, Wickett) only held the masher down with their whole team at the ace's level; at the default spread the masher's eight outlast them. Teague sits between.

## Earlier measurements (before the rulings, with member offsets)

Random team for every player. This track's harness, party 8, 60 runs (masher / expert / tier 4): Garrow 98/100/100, Vane 17/55/62, Pask 60/92/85, Quayle 78/92/90, Kerrow 18/73/77, Wickett 52/75/72, Teague 20/73/70, champion 100/100/100. LEADERS-CORE's harness, party 6, 40 runs (masher / master): 98/100, 18/60, 28/48, 38/55, 5/30, 23/48, 10/23, 100/100.

## Integrator scope additions (2026-12-09)

- **Duplicate teams (audit problem 9):** done for the region's own trainers. With the audit's measure (family Jaccard ≥ 0.5 between teams of 2+), the region had 11 near-identical own trainers; now 0, pinned in `leaders.test.ts`. Changed: Rook, Sorrel, Cinder (hall juniors), Merle and Pim (first-leg route trainers; the curve1 pin still passes), the Order sentry. The 15 remaining matches are rival career slots (LEADERS-CORE's content).
- **Light plan tags for route trainers and juniors (audit problem 1):** not done. LEADERS-CORE's light-plan contract and repetition validator have not landed.
- **Hall 1's signature mechanic:** Garrow keeps a real speed-control plan (Tide Pull, Sticky Sap, Burnish); see the table for the targets.

## Checks

- After v0.76 content (not live): `npm run check` exit 0, 357 files, 5,811 tests passed, 46 expected fail, 14 skipped. The halls engine region check passes again (`integ-w38` lowered the master minimum).

- After v0.72 (3, 3, 6, 6, 8, 8): typecheck, layers, purity and namescan pass. Vitest: 355 files, 1 failed, 5,771 passed, 47 expected fail, 14 skipped; the one failure is the halls engine region check (`HALL_LEADER_TEAM_MIN` still 4, see above). `npm run check`'s lint step fails on the formatting of `tests/sim/trainers/hall-masters-eight.test.ts` as it arrived from `integ-w37` (LEADERS-CORE's file, left untouched). No-grind: 6 of 6 pass.

- After v0.71 (eight per master): `npm run check` fails only on the no-grind Headwater assertion above; the Tidewater world and regions e2e specs pass on all three projects (26 passed, 40 skipped, 0 failed).

- `npm run check` on the final head: exit 0, 303 files, 4,846 tests passed, 1 expected fail, 14 skipped. Includes `champion8`, the Tidewater region tests, LEADERS-CORE's plan-content validator, and this track's leader, trial and skill-gap tests.
- E2E after `npm run build:e2e` (stale `vite preview` killed): `tests/e2e/world/tidewater.spec.ts` and `tests/e2e/campaign/regions.spec.ts` on desktop, phone-portrait and phone-landscape: 26 passed, 40 skipped (per-viewport skips in the specs), 0 failed.

## Not done and open

- **Re-measure with LEADERS-CORE's counter-picked harness** when it lands; the table above uses this track's approximation.
- **Re-measure the champion** after the revised champion spread.
- **Light plan tags** for route trainers and juniors (waiting on LEADERS-CORE's contract).
- **Masher figures** above 25% (Quayle, Kerrow, Wickett, Teague, Garrow, the champion) are reported, not chased, per the ruling; hall party size is an owner question.
- **Hall juniors** keep provider moves: they are route-role trainers at kit 0, so authored moves do not apply; their teams and lines preview the master's plan.
- **Weather and hazards** are not Tidewater plans: at k 0 levels no setter is legal except Gale (one family). Regions entered higher in the band are better homes.
- The message to the integrator session could not be sent from this session (it needs a trusted device); this file is the report.
