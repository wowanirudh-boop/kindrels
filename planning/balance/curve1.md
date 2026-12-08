# curve1: the first region for a first-time player

Track curve1, after five blind playtests on main e43980e: four speedrunners and HPLAY-2. None got past the first region. Branch claude/curve1, on claude/integ-w21.

**Target.** A first-time player who fights the trainers they meet and catches 1–2 Kindrels reaches each region's first hall at about the right level, and beats it within 2 tries with no more than 10 minutes of grass grinding.

**Owner's follow-up** (via the integrator, after WD-COUNTERS showed every region has catchable 2× answers to its first hall):
- First halls a new player beats with the starter plus one or two catches from the first routes, without long grinding.
- First-hall leaders at most about 2 levels above a team that has done the first route.
- At most 3 Kindrels in each first-hall team.
- Route trainers ramping up to that.

**Met in all five standard regions at k = 0:**
- **Team sizes:** every first-hall trainer fields at most 3 Kindrels. Route trainers field 1 Kindrel up to story position 60, then at most 2.
- **Levels:** a naive player who does no grinding at all arrives within 2 levels of the master's ace (table below).
- **The hall:** won within 2 tries in 87–100% of runs, with 5–15 of the 17-battle grind budget used.

## Why the harness missed it

T25's curve put the simulated player at each hall's own level, with a full team built like a story trainer. A real first-time player arrives under-levelled, with a level-5 starter and 1–2 catches, plays naively, and meets the hall's trainers back to back with no heal. The new **naive-player check** ([`curve1-results.md`](curve1-results.md) §10; `node tools/balance/run.mjs full --only=naive`, 17 s) reproduces the playtests.

**How the naive player plays** (`tools/balance/naive.ts`, the integrator's script):
- **Moves:** always its first affordable damaging move; no items, no Calls.
- **Catches:** the first two new wild species it knocks under 40% HP (assumed caught; a party of three).
- **Route:** every placed route trainer of the region's first leg in story order, with 2 wild battles before each.
- **Healing:** only at the start, after a whiteout and at the hall's door.
- **Losses:** after a loss, 4 wild battles of grinding, then it tries again. 17 grind battles in all, about 10 minutes of grass; a route trainer is walked past once that is spent.
- **Hall:** juniors then the master.
- **Setting:** each standard region as the first (k = 0), each starter, 20 runs (60 per region). Normal difficulty. XP from the game's own `applyBattle`.

## Results (naive player, first hall)

| Region | Within 2 tries: before | After | Won on try 1: before | After | Level at the hall: before | After | Hall master ace: before | After | Route losses: before | After | Grind battles: before | After |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| tidewater | 0% | **90%** | 0% | 65% | 8.5 | 7.8 | 10.0 | 7.7 | 3.1 | 1.9 | 16.0 | 9.2 |
| terrace | 5% | **100%** | 2% | 100% | 9.5 | 9.1 | 8.0 | 7.0 | 4.8 | 3.9 | 16.8 | 13.0 |
| starwell | 13% | **87%** | 2% | 85% | 9.8 | 9.1 | 10.8 | 9.8 | 6.4 | 4.2 | 17.0 | 14.8 |
| fjord | 0% | **98%** | 0% | 63% | 6.9 | 6.8 | 8.0 | 7.0 | 0.9 | 0.8 | 11.4 | 4.9 |
| canopy | 32% | **93%** | 27% | 78% | 6.8 | 6.6 | 6.4 | 5.4 | 1.9 | 1.3 | 11.4 | 6.0 |

**The same player with no grinding at all** (grind budget 0; a probe, not a harness section):

| Region | Level at the hall | Master ace | Gap | Within 2 tries |
|---|---:|---:|---:|---:|
| tidewater | 6.7 | 7.7 | 1.0 | 52% |
| terrace | 7.9 | 7.0 | −0.9 | 100% |
| starwell | 8.0 | 9.8 | 1.8 | 87% |
| fjord | 6.2 | 7.0 | 0.8 | 85% |
| canopy | 6.1 | 5.4 | −0.7 | 83% |

"Level at the hall" is the party's highest level, averaged over runs.

- **Before** is claude/integ-w21 (the build the playtesters used, plus FIX1 and the other w21 merges), with the same harness section and seeds.
- **Grind** stays within the budget of about 17 wild battles (10 minutes) everywhere. Starwell uses the most: ten route trainers come before its first hall.
- **Intermediate step** (the first commit of this track: AI tier, ×0.9 levels and the hall heal, before the team caps): within 2 tries was 78 / 100 / 87 / 97 / 92%, with grind of 12.3 / 14.9 / 16.2 / 5.7 / 8.3 battles.

**Diagnosis**, from the sim with the levers switched one at a time (`tools/balance/.probe` runs, recorded in `planning/decisions/curve1.md`):

| Lever | Effect on the first hall |
|---|---|
| AI tier of the first-hall master (tier 2, Smart) | **The main wall.** With trainer levels cut by 40%, hall masters still won from two levels below. At tier 1, first-hall wins rose in every region. |
| No heal between hall battles | **The second wall.** Each junior wore the party down for the master. A heal after each junior lifted every region. |
| Levels | Help a little. ×0.9 is the best trade-off; ×0.8 for route trainers cut route losses slightly but cost XP, and fewer first halls were won. |
| Team sizes (after the owner's follow-up) | A first hall cut to 3 and routes ramping 1 → 2 cut route losses by a fifth to a third and grind by a quarter to a half, and raised tidewater's hall from 78% to 90%. Route levels ×0.8 on top was tried and cost hall wins again. |
| Items and Calls, bench XP (0.3 → 0.5), an XP floor against weaker foes | No measurable effect. Not changed. |

## What changed

1. **First leg eased** (engine, `src/engine/trainers/buildTeam.ts`).
   - **Which trainers:** at k = 0, on Casual and Normal, every trainer up to story position 200, i.e. every region's first hall and the routes before it, since any region can be first.
   - **AI tier:** at most 1 (Basic).
   - **Levels:** ×0.9.
   - **Team sizes:**
     - first-hall trainers (juniors and master) field at most 3 (`FIRST_LEG_TEAM_MAX`);
     - route trainers field at most 2 (`FIRST_LEG_ROUTE_TEAM_MAX`), and 1 up to story position 60 (`FIRST_LEG_OPENING_POS`), met before the player can have caught anything.
   - **How a team is cut:** it keeps its ace (the highest level), then members of the hall's type, then the rest, in team order. The game and the harness pass the hall's identity (`keepType`). The authored teams are unchanged, so the halls validator's 4–8 rule for masters still holds for the data.
   - **Unchanged:** Hard and Master, other k, type identities, names.
   - **Tests:**
     - `npcAiTierOf`, `npcLevelAt` and `npcTeamSize` expose the rule, and the region tests read them;
     - `tests/sim/campaign/firstLeg.test.ts` checks the caps, the ace and the hall's type in every region, and that Hard fields the authored team.
2. **Heal after each hall junior** (game, `SliceGame` post-battle): "The hall steward patches up your team." The master fight starts at full health. No healer is placed in the world (no area edits).
3. **Tidewater's first hall** (data): master at band position 190–200 (was 220–240), juniors a step below, hall window 130–200. Tidewater is where a new game starts, and its route is short (four trainers). This took it from 58% to 78% within two tries.
4. **Travel desk:** each available region shows its real start, "levels X–Y to the first hall" (the first walking habitat's lowest wild level, up to the first hall master's ace with the first-leg ease), instead of the whole band ("levels 1–40").
5. **Capture:**
   - odds ×1.3 at or below 25% HP;
   - a missed throw says its odds and how to improve them: "That throw had about N% to catch: weaken it first, or try when it is low or asleep."
6. **Money levers prepared, OFF on this branch:** `LOSS_FEE_CAP` and `WILD_WIN_MARKS` in `src/engine/economy/settle.ts`. Track WD-CORE (claude/wd-core) has since switched `LOSS_FEE_CAP` on (200) by owner direction v0.62. This branch leaves the whiteout and money code alone, so the two branches do not clash.
   - **Why off:** they reverse parts of owner answer M6 (a loss costs the full prize; wild battles pay nothing). That is the owner's call, or the integrator's provisional one.
   - **To switch on:** set `LOSS_FEE_CAP = 200`; a loss then costs at most 10% of the wallet and never more than 200 marks.
   - **And** set `WILD_WIN_MARKS = 20`; a won wild battle then pays 20 marks at k = 0, scaled by region. A basic orb costs 100, so five wild wins buy one.
   - **Already wired:** the game already settles wild battles and says "You found N marks." The M6 owner tests pass while the levers are off.

**Checks:**
- `npm run check`: 241 files, 3,674 tests passing.
- `npm run build:e2e` + Playwright slice and campaign (desktop): 26 of 27 passed in the full run. "tidewater: a trainer battle with a placed trainer" timed out on its post-battle lines while the harness was loading the CPU; rerun alone it passed 2 of 2.

## The harness rerun

The difficulty curves, early routes and naive check are rerun in [`curve1-results.md`](curve1-results.md): full scale, 0 errors, with curves and naive after the team caps. The first-leg ease only touches k = 0 trainers up to story position 200, so only the k = 0 first-hall rows move.

- **Tidewater hall 1, from P6 to now:**
  - foe AI tier: 2 → 1;
  - levels: 10/10 → 8/8;
  - the master fields 3.
  
  The sim player (fielding eight, at the hall's level) wins it 92–100% on Normal and Casual. On Master, which is not eased, it wins 33%.
- **The harness player is not cut.** It is built with the NPC team builder, so it is passed `firstLegCut: false`. One rerun without that cut the player to 3 as well and showed hall 1 at 50–58%.
- **The TC9 summary is identical to P6's** ([`p6-results.md`](p6-results.md)):
  - Normal, strategist: halls 3 of 8, championship 0 of 24.
  - Normal, expert: halls 6 of 8, championship 7 of 24.
  - Casual on Casual: 6 of 32.
  - Casual on Master: 0 of 8.
  
  The championship shortfalls reported for P6 are unchanged and outside this track.
- **Early routes (§9):** 57 of 312 starter-against-wild matchups are still flagged. That check measures wild battles one on one, which this track did not change. The naive player gets through those habitats with its two catches and the grind budget.

## Not solved, for the integrator

- **Some route trainers still beat the naive player on the first try,** with 2 Kindrels against a party one or two levels higher. Worst (10 runs per starter):
  - tidewater's Merle: 80%;
  - terrace's Wen: 77%; Liesl: 60%;
  - starwell's kite flier: 67%; herder: 63%.
  
  Tidewater's Ada (now 1 Kindrel) no longer appears. The naive player only ever uses its first damaging move, so this is partly how weak that model is. It recovers within the grind budget.
- **Upriver Mill Hall** (tidewater hall 2, a doubles hall at level 11–13) can be entered without the first crest. That is a gating question for the world and story tracks.
- **Healer placement** near hall entrances (world data) is not done. The hall heal covers the hall itself.
- **Starwell's grind** is the highest: 14.8 of 17 battles, from its ten route trainers before the first hall.
- **Regions after the first:** per GDD §3, a hall takes only Kindrels caught in its own region. This track eases k = 0 only, as asked; later first halls keep their curve.
