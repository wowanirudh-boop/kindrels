# P6, provisional: championship difficulty (track T25c)

**Status: stopped at the acceptance check.** The integrator's provisional ruling is implemented, and three of the five acceptance targets are met. The championship target is not met. Meeting it needs changes outside the ruling, so I stopped and report the numbers below, as the ruling asks.

**Basis.**
- Branch claude/T25c, on claude/integ-w18. The latest integ-w18 is merged in, including 2c849f2c, which moves clackpip to Eveningtide.
- Tables: [`p6-results.md`](p6-results.md), from `node tools/balance/run.mjs full --only=curves,early`, seed 20261207.
- **Before** is T25b's real-trainer run ([`results.md`](results.md), REPORT.md).
- AI tiers stand in for the player: expert = 3, strategist = 2, casual = 1. Halls are played at even level. Curve cells use 12 runs (±16–28 points), and the hall verdicts also use 40-run checks.

## What was changed

1. **Champions (all eight regions).**
   - Each fields six Kindrels: the first six of its authored team (fjord drops one, the others two). Names and dialogue are unchanged.
   - The ace sits at band position 930 (`REGIONAL_CHAMPION_BAND_POS`). That is the highest position that stays at most 2 levels above the player's expected ace (band position 900, the harness assumption) at every k from 0 to 8; the gap is +1 or +2.
   - No top-of-band stacking: iron-capital's champion now uses the normal 30‰ step down per member instead of its flattened ladder.
   - The AI tier is unchanged, since it follows the champion role.
   - The global championship keeps `CHAMPION_BAND_POS` = 1000, because the ruling covers regional champions.
   - The competition engine rates a regional champion at the new position.
2. **Bracket.** `S_FROM_ROUND = 4` in the draw check (`src/engine/competition/seeding.ts`). A draw is rejected if an S entrant sits in the player's block of 8 slots, which holds every opponent the player can meet in rounds 1–3. With four S entrants in separate quarters this is always satisfiable. A test covers 300 draws plus a forced bad draw.
3. **Outlier halls.** Retuned by levels and team size. Type identity, authored names and dialogue are kept. A new per-member level offset is available in the tidewater, terrace and first-wilds team formats (`~-60`, per mille of the band); iron-capital's `ladder` now takes a climb per member.

   | Hall | Change | Expert even-level win rate, 40 runs: before | After |
   |---|---|---:|---:|
   | tidewater lantern-market | members 2–5 at −30, −30, −50, −50‰ | 35% | 68–73% |
   | terrace saltstair | members 2–7 at −30 to −70‰ | 40% | 65% |
   | sky-shelf mindforge | 5 → 4 Kindrels (jagbastion out), members at −60/−60/−90‰ | 35% | 68–78% |
   | first-wilds reedmouth | 7 → 6 (arcfledge, electric, out), members at −40 to −80‰ | 30% | 68% |
   | iron-capital doubles | 7 → 6 (tinsbill out), ladder 10 → 40‰ per member | 20% | 65% |
   | iron-capital dark *(not in the ruling)* | 7 → 6 (sablepinch out), ladder 40‰ | 35% | 57% |

   - **Why levels alone weren't enough:** offsets only fixed lantern-market and saltstair. Mindforge stalled at 50–57% and the doubles hall at 43% even with members 10–38 levels below the ace, so those two also lost a Kindrel.
   - **Iron-capital's dark hall** had to drop to six, because the region requires hall teams never to shrink in hall order (dark comes before doubles). Reedmouth at six still fits first-wilds' rule (mirror-lake 6, rootgather 8). Sky-shelf has no such rule.
   - **Tests:** region tests that encoded the old champion convention (band top, eight Kindrels, champion above the council) now check the ruling. All 383 region, competition and campaign tests pass.
4. **Economy prices:** untouched.
5. **Harness.**
   - **Bracket stage scoring fixed.** It now counts the top three advancing (GDD v0.51): win rounds 1–4, then the semifinal, or lose it and win the third-place match. The final's result does not matter. T25 and T25b had scored the bracket as six wins in a row, which was too strict.
   - **Single-opponent runs:** `filter` lets a curve run one opponent with many runs.
   - **Early-route check:** now §9 of the run (`--only=early`).

## Acceptance

| Target | T25b (real trainers) | T25c | Met |
|---|---:|---:|---|
| Expert, Normal: halls within 2 tries | 2 / 8 | **6 / 8** | yes |
| Expert: championship stages within 3 tries | 2 / 24* | **7 / 24** | **no** (target ≥ 12) |
| Strategist: championship stages within 3 tries | 0 / 24 | **0 / 24** | **no** (target > 0) |
| Casual on Master: regions cleared | 0 | **0** | yes |
| Expert kit affordable by k = 5 | never | **from k = 3** | yes |

\* Recomputed with the corrected bracket rule; T25b's report said 1 / 24 under the old six-wins rule.

**Expert per k: chance to clear in one try, bracket / council / final (champion and rival).**

| k | T25b | T25c |
|---|---|---|
| 0 | 2 / 0 / 0 | 9 / 0 / 0 |
| 1 | 0 / 0 / 0 | 0 / 0 / 0 |
| 2 | 11 / 0 / 0 | 12 / 0 / **44** |
| 3 | 15 / 16 / 2 | 13 / 16 / **39** |
| 4 | 22 / 5 / 0 | 22 / 5 / 21 |
| 5 | 26 / 24 / 0 | 31 / 24 / **45** |
| 6 | 24 / 3 / 7 | 26 / 3 / **35** |
| 7 | 41 / 44 / 13 | **60 / 44 / 63** |

Bold marks a stage cleared within 3 tries (one-try chance of at least 33%).

**Strategist per k, same order:**

| k | T25c |
|---|---|
| 0 | 2 / 0 / 0 |
| 1 | 3 / 0 / 0 |
| 2 | 2 / 0 / 6 |
| 3 | 2 / 3 / 2 |
| 4 | 4 / 0 / 8 |
| 5 | 5 / 4 / 14 |
| 6 | 2 / 0 / 19 |
| 7 | 6 / 22 / 19 |

**Halls, weakest per region (12 runs):**

| k | Expert | Strategist |
|---|---:|---:|
| 0 | 50% | 75% |
| 1 | 58% | 50% |
| 2 | 42% | 17% |
| 3 | 83% | 50% |
| 4 | 83% | 42% |
| 5 | 58% | 42% |
| 6 | 42% | 17% |
| 7 | 58% | 25% |

## Why the championship target is not met (the stop)

**The champion is no longer the wall.** The final stage went from 0–13% to 21–63% for the expert player at k ≥ 2.

**The stages are chains with no healing in between.** The council is one endurance stage of four battles with no healing or reconfiguration between them, and the final stage likewise (GDD v0.10, approved). The bracket is six rounds with a top-three exit. So clearing within three tries (a one-try chance of at least 33%) needs per-battle win rates of about:
- **76% against every councillor** (0.76⁴ ≈ 0.33);
- **about 80% in every bracket round.**

The expert player wins:

| Opponent | Expert win rate |
|---|---:|
| Councillors at k ≥ 2 | 8–75%; seats 2–3 are 8–33% in most regions |
| Bracket rounds with S entrants (qf to the final) | 17–75% |

The strategist wins 0–58% per battle, so its stages stay under 25%.

Reaching 12 / 24 for the expert, and anything for the strategist, would need one of the following. Each is outside this ruling and is owner-level:
1. **Weaker championship opponents across the board:**
   - the High Council's band positions (960–990 today, now above the champion's 930) or team sizes (6–8);
   - entrant kit (the T25 option: A 4 + k, S 5 + k) or S team size (8).
2. **Fewer battles per stage, or healing between them.** Both change approved rules: the 64-entrant bracket (v0.51) and the endurance stages (v0.10).
3. **A different reading of TC9.** For example, measure the championship with a player above the band position assumed here (900). A human who trains to the council's level would face even-level councils.

**Note, a new inversion:** the council (960–990) now out-levels the champion (930) by 2–5 levels. If the owner keeps the champion rule, the council positions probably need the same treatment, which is option 1.

## Halls outside the ruling that are still walls

Expert win rate at even level, 40 runs:

| Hall | Region | Expert win rate |
|---|---|---:|
| fighting | iron-capital | 25% |
| electric | iron-capital | 48% |
| nightwatch | starwell | 33% |

Iron-capital and starwell are the two regions that miss the halls target. The fix that worked above would apply: a 40‰ ladder for iron-capital (its hall teams are flattened to within 10‰ per member), and level offsets for nightwatch. Not done, because not ruled.

## Economy (no price changes)

T28's income, kit and prices are unchanged. Simulated loss penalties and the balance at the end of each region:

| k | Expert penalties: T25b | T25c | Expert balance at end: T25b | T25c | Strategist balance at end: T25c |
|---|---:|---:|---:|---:|---:|
| 0 | 52,778 | 45,735 | 0 | 0 | 0 |
| 1 | 81,872 | 77,289 | 0 | 0 | 0 |
| 2 | 68,204 | 41,923 | 0 | 0 | 0 |
| 3 | 70,664 | 31,136 | 0 | **22,184** | 0 |
| 4 | 75,845 | 62,688 | 0 | **31,396** | 0 |
| 5 | 101,753 | 35,979 | 0 | **73,138** | 0 |
| 6 | 176,729 | 109,683 | 0 | **69,536** | 0 |
| 7 | 128,650 | 36,755 | 0 | **145,192** | 0 |

- **Expert player:** the kit is affordable from k = 3. At k = 5 the kit is 59% of income net of penalties.
- **Strategist player:** penalties still exceed income in every region, so its balance stays at 0. That follows from its 0 / 24 stages and its 17–50% weakest halls.

## Early routes (integrator addendum)

**Method.**
- **Habitats and starters:** each region's first two walking habitats in authored order; each starter (brimbub, dripseed, puffwick) one on one against every species there, 40 battles each.
- **Level:** the slot's middle level; the starter at that level, but never below the starting level 5.
- **Who plays:** the casual persona (AI tier 1, one heal item) against the Wild tier, under wild-battle rules. Both Kindrels are built as the game builds them (`createKindrel`).
- **Which regions:** standard regions as the opening region (k = 0, stage-1 starters, since several regions offer the starters); advanced regions at their own k with the final forms.

**57 of 312 matchups are under 50%** (full list in [`p6-results.md`](p6-results.md) §9). Weighted by encounter share:

| Region / habitat | Starter | Encounter share lost | Flagged species (starter win rate) |
|---|---|---:|---|
| fjord / kelp-islet (level 10) | dripseed | 83% | kirkskate 25%, inkwisp 0%, limbopus 8% |
| fjord / kelp-islet | brimbub | 66% | kirkskate 3%, lithgaze 0%, limbopus 23% |
| fjord / kelp-islet | puffwick | 66% | kirkskate 30%, lithgaze 0%, limbopus 38% |
| canopy / savanna-grass | brimbub | 57% | onyxcoil 13%, loamsnout 35%, fieldbore 30%, threnwhelp 13%, ridgetusk 18% |
| canopy / fernroot-undergrowth | dripseed | 48% | mulchip 15%, mortwig 0%, exojab 0%, asterfist 30% |
| terrace / barley-lower-meadow | puffwick | 48% | dukehop 5%, folihop 0%, drumspade 18%, eonfern 13% |
| terrace / barley-grass | dripseed | 47% | fodderpip 2%, fenstilt 28%, dynaflit 15% |
| tidewater / glasswater-saltgrass | puffwick | 41% | boughkin 32% |
| terrace / barley-grass | puffwick | 40% | furlcoil 25%, ryefawn 8%, dawnsprig 10% |
| terrace / barley-lower-meadow | dripseed | 39% | cloakit 8%, dimnook 15%, torchkin 0%, zincoil 0%, illumite 42% |
| starwell / glass-dunes-scrub | puffwick | 35% | hurlbur 5% |
| canopy / fernroot-undergrowth | puffwick | 32% | nookfern 28%, oakshoot 0% |
| starwell / glass-dunes-scrub | dripseed | 30% | gnashnip 0% |

The rest are 9–27% of encounters, including tidewater rootwater-reeds (26% for puffwick and for dripseed) and the advanced regions at 7–14%.

**Reading these flags.**
- At levels 4–5 the stats are tiny and nearly equal, and the casual AI never uses status moves. So a resisted type, or a one-point Speed or Attack edge, decides a battle almost every time; that's why many flags are 0%.
- A human with the heal item, a switch or a second Kindrel would win many of these.
- The flags that most resemble clackpip (one species, heavily weighted, walling one starter):
  - **tidewater glasswater-saltgrass:** boughkin against puffwick, 41% of encounters;
  - **starwell glass-dunes-scrub:** hurlbur against puffwick (35%) and gnashnip against dripseed (30%);
  - **fjord kelp-islet:** walls every starter at level 10, so it reads as a level or placement question, not a weight question.

**No data edits were made** for these flags. The ruling allows only in-region weight changes, and the list is long enough that which disadvantages to keep is a design call. If wanted, the candidates for a weight cut are boughkin in glasswater-saltgrass, and hurlbur and gnashnip in glass-dunes-scrub.

## Other notes

- **e2e:** rerun with `npm run build:e2e` (my earlier plain `npm run build` produced the chapter-0 symptom; the integrator was right). Slice and campaign: 23 of 24 pass. The remaining failure ("a real wild battle in the flats → a catch": no encounter) also fails on plain claude/integ-w18 with `build:e2e`, so it is not from T25c.
- **The generated rival** in the harness now stands at the champion's position (930), as T25 assumed. No rival is authored yet.
- **Decisions** are logged in `planning/decisions/T25b.md` (T25c section).
