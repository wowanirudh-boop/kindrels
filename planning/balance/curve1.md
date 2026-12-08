# curve1: the first region for a first-time player

Track curve1, after five blind playtests on main e43980e: four speedrunners and HPLAY-2. None got past the first region. Branch claude/curve1, on claude/integ-w21.

**Target.** A first-time player who fights the trainers they meet and catches 1–2 Kindrels reaches each region's first hall at about the right level, and beats it within 2 tries with no more than 10 minutes of grass grinding.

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

| Region | Within 2 tries: before | After | Won on try 1: before | After | Level at the hall: before | After | Hall master ace: before | After | Grind battles: before | After |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| tidewater | 0% | **78%** | 0% | 62% | 8.5 | 8.2 | 10.0 | 7.7 | 16.0 | 12.3 |
| terrace | 5% | **100%** | 2% | 100% | 9.5 | 9.2 | 8.0 | 7.0 | 16.8 | 14.9 |
| starwell | 13% | **87%** | 2% | 78% | 9.8 | 9.3 | 10.8 | 9.8 | 17.0 | 16.2 |
| fjord | 0% | **97%** | 0% | 45% | 6.9 | 6.8 | 8.0 | 7.0 | 11.4 | 5.7 |
| canopy | 32% | **92%** | 27% | 72% | 6.8 | 6.8 | 6.4 | 5.4 | 11.4 | 8.3 |

- **Before** is claude/integ-w21 (the build the playtesters used, plus FIX1 and the other w21 merges), with the same harness section and seeds.
- **Route losses** are about the same as before: 3.1 / 4.6 / 5.9 / 0.8 / 1.9 per leg after, against 3.1 / 4.8 / 6.4 / 0.9 / 1.9 before. See "Not solved" below.
- **Grind** stays within the budget of about 17 wild battles (10 minutes) everywhere. Starwell uses nearly all of it.

**Diagnosis**, from the sim with the levers switched one at a time (`tools/balance/.probe` runs, recorded in `planning/decisions/curve1.md`):

| Lever | Effect on the first hall |
|---|---|
| AI tier of the first-hall master (tier 2, Smart) | **The main wall.** With trainer levels cut by 40%, hall masters still won from two levels below. At tier 1, first-hall wins rose in every region. |
| No heal between hall battles | **The second wall.** Each junior wore the party down for the master. A heal after each junior lifted every region. |
| Levels | Help a little. ×0.9 is the best trade-off; ×0.8 for route trainers cut route losses slightly but cost XP, and fewer first halls were won. |
| Items and Calls, bench XP (0.3 → 0.5), an XP floor against weaker foes | No measurable effect. Not changed. |

## What changed

1. **First leg eased** (engine, `src/engine/trainers/buildTeam.ts`).
   - **Which trainers:** at k = 0, on Casual and Normal, every trainer up to story position 200, i.e. every region's first hall and the routes before it, since any region can be first.
   - **AI tier:** at most 1 (Basic).
   - **Levels:** ×0.9.
   - **Unchanged:** Hard and Master, other k, team sizes, type identities, names.
   - **Tests:** `npcAiTierOf` and `npcLevelAt` expose the rule, and the region tests read them.
2. **Heal after each hall junior** (game, `SliceGame` post-battle): "The hall steward patches up your team." The master fight starts at full health. No healer is placed in the world (no area edits).
3. **Tidewater's first hall** (data): master at band position 190–200 (was 220–240), juniors a step below, hall window 130–200. Tidewater is where a new game starts, and its route is short (four trainers). This took it from 58% to 78% within two tries.
4. **Travel desk:** each available region shows its real start, "levels X–Y to the first hall" (the first walking habitat's lowest wild level, up to the first hall master's ace with the first-leg ease), instead of the whole band ("levels 1–40").
5. **Capture:**
   - odds ×1.3 at or below 25% HP;
   - a missed throw says its odds and how to improve them: "That throw had about N% to catch: weaken it first, or try when it is low or asleep."
6. **Money levers prepared, OFF:** `LOSS_FEE_CAP` and `WILD_WIN_MARKS` in `src/engine/economy/settle.ts`.
   - **Why off:** they reverse parts of owner answer M6 (a loss costs the full prize; wild battles pay nothing). That is the owner's call, or the integrator's provisional one.
   - **To switch on:** set `LOSS_FEE_CAP = 200`; a loss then costs at most 10% of the wallet and never more than 200 marks.
   - **And** set `WILD_WIN_MARKS = 20`; a won wild battle then pays 20 marks at k = 0, scaled by region. A basic orb costs 100, so five wild wins buy one.
   - **Already wired:** the game already settles wild battles and says "You found N marks." The M6 owner tests pass while the levers are off.

**Checks:**
- `npm run check`: 240 files, 3,659 tests passing.
- `npm run build:e2e` + Playwright slice and campaign (desktop): 27 of 27 passing.

## The harness rerun

The difficulty curves, early routes and naive check are rerun in [`curve1-results.md`](curve1-results.md) (full scale, 2,151 s, 0 errors). The first-leg ease only touches k = 0 trainers up to story position 200, so only the k = 0 first-hall rows move:

- **Tidewater hall 1, from P6 to now:** foe AI tier 2 → 1, levels 10/10 → 8/8. The sim player's win rate stays at 92–100% (it already arrived at the hall's level).
- **The TC9 summary is identical to P6's** ([`p6-results.md`](p6-results.md)):
  - Normal, strategist: halls 3 of 8, championship 0 of 24.
  - Normal, expert: halls 6 of 8, championship 7 of 24.
  - Casual on Casual: 6 of 32.
  - Casual on Master: 0 of 8.
  
  The championship shortfalls reported for P6 are unchanged and outside this track.
- **Early routes (§9):** 57 of 312 starter-against-wild matchups are still flagged. That check measures wild battles one on one, which this track did not change. The naive player gets through those habitats with its two catches and the grind budget.

## Not solved, for the integrator

- **Route trainers still beat the naive player 30–70% of the time on the first try.** Worst: tidewater's first trainer Ada (2 Kindrels against a lone level-5 starter, about 67%), starwell's dunes runner, and terrace's Tamo, Liesl and Ferro.
  - The naive player recovers within the grind budget.
  - The fix that would work is data: one-Kindrel teams for each region's first 1–2 trainers, or placing a healer before them. Not done, because it changes authored teams in all five regions.
- **Upriver Mill Hall** (tidewater hall 2, a doubles hall at level 11–13) can be entered without the first crest. That is a gating question for the world and story tracks.
- **Healer placement** near hall entrances (world data) is not done. The hall heal covers the hall itself; the 3–4 minute walk back after a whiteout remains.
- **Money:** see 6 above. The dead end (no orbs, no marks) remains until the levers are switched on.
- **Starwell's grind** is at the edge of the 10-minute budget (16 of 17 battles): ten route trainers before the first hall.
