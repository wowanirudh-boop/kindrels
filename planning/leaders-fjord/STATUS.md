# LEADERS-fjord status

Branch `claude/leaders-fjord` (base `main` 9e8795e, with `claude/leaders-core` merged in for the `TrainerPlan` contract and harness, so this lands after LEADERS-CORE). Design: [PLAN.md](PLAN.md). Decisions: [`planning/decisions/leaders-fjord.md`](../decisions/leaders-fjord.md).

## Done

- **Eight plans, eight archetypes:**
  - Sigrun Vale: rain weather.
  - Halvard Mott: stall and status.
  - Brynja Fell: speed control.
  - Torvald Rask: entry hazards and walls.
  - Ottilie Brann: set-up sweeper.
  - Jens and Maren Arvik: doubles synergy.
  - Tamsin Hale: pivoting.
  - Ragna Solberg: status then combos.
- **What the plans are made of:**
  - authored movesets from each form's own learnset, checked by level at k = 3 and k = 4;
  - a `TrainerPlan` on each leader;
  - region species only, at the story stage, with no level changes.
- **Hall trainers:** each of the 18 shows one piece of its master's plan, and its after-battle line names the counter.
- **Trials:** `content/regions/fjord/world/hall-trials.ts`. In each hall a teacher NPC gives the lesson, then asks a three-way question about the counter. The right answer sets `fjord-trial-<hall>`. Trials never gate the master. They are registered with one line in `world/scripts.ts`.
- **Tests:** `tests/sim/regions/fjord/leaders.test.ts` checks:
  - learnset by level;
  - held items;
  - distinct plans;
  - plan consistency;
  - the build-up through the hall trainers;
  - the trials: placement, branches and tone.
- **Harnesses:** `tests/sim/regions/fjord/skillGap.ts` is this track's own harness (a party of eight, like the curve). It was used until LEADERS-CORE's landed.

## Results

### LEADERS-CORE harness

`tests/sim/balance/skillGap.ts`: k = 3, a party of six, 12 paired battles per row, seed 20261209. The champion row uses player position 1000.

12 battles give about ±14 points of noise.

| Leader | Masher (≤25%) | Masher, no plan | Masher +5 levels | Smart (tier 2) | Master (tier 4, ≥70%) | Targets |
|---|---:|---:|---:|---:|---:|---|
| Sigrun Vale (hall 1) | 100% | 100% | 100% | 100% | 100% | masher ✗ |
| Halvard Mott (hall 2) | 17% | 33% | 33% | 50% | 42% | master ✗ |
| Brynja Fell (hall 3) | 25% | 17% | 25% | 42% | 67% | at the edge |
| Torvald Rask (hall 4) | 67% | 75% | 67% | 75% | 67% | ✗ |
| Ottilie Brann (hall 5) | 50% | 67% | 83% | 92% | 92% | masher ✗ |
| Arviks (hall 6, doubles) | 17% | 17% | 42% | 50% | 67% | at the edge |
| Tamsin Hale | 0–11% | 0–6% | 8–17% | 0–6% | 25–39% | master ✗ |
| Ragna Solberg (champion) | 0% | 8% | 0% | 8% | 17% | master ✗ |

Hale's ranges come from two runs: 12 battles and 18 battles.

### Curve-style harness

This track's harness: a party of eight, expert = tier 3, 20 battles per row.

| Hall | Expert, main | Expert, this branch |
|---|---:|---:|
| 1 | 100% | 100% |
| 2 | 95% | 80% |
| 3 | 75% | 80% |
| 4 | 95% | 100% |
| 5 | 100% | 95% |
| 6 | 85% | 85% |

The curve1 band is 87–100%. Pinecrest (hall 2) regressed below it; Windroost and Northsound were below it on main already.

### Other checks

- **First-time player, Fjord first at k = 0** (naive player, 60 runs): won within two tries 95%, first try 85%. Main: 98% / 92%. Target 87–100% ✓.
- `tests/sim/balance/champion8.test.ts` passes, and so does LEADERS-CORE's `skill-gap.test.ts`.
- **e2e,** `world/fjord.spec.ts` and `campaign/regions.spec.ts` on desktop, phone-portrait and phone-landscape: 20 passed, 40 skipped by the specs themselves, 0 failed.

## Targets not met, and why (no test was loosened)

1. **Today's AI barely plays field and set-up moves.** On main, before LEADERS-CORE's plan-aware AI, in 20 battles per leader:
   - Rain Chant was used 3 times;
   - Favouring Wind 0 times;
   - Shard Scatter 2 times;
   - Kindle 5 times.
   
   Plans that depend on them (rain, hazards, Kindle) cannot punish a masher until the AI plays them. LEADERS-CORE's own notes list renewing weather, set-up turns and ally guards as milestone 2.
2. **Hall 1 at the band level is decided by the format, not the plan.** The hall is at story position 100, so its team is stage-1 forms against a full party of evolved Kindrels at the same level. Every persona wins 100%. The masher target is unreachable without bigger numbers, which the owner ruled out.
3. **The two harnesses disagree on the champion.**
   - champion8 pins the curve's expert (tier 3, a party of eight) at a 0.70–0.80 mean across regions. Here the Fjord champion gives that expert 63%.
   - LEADERS-CORE's harness (a party of six) gives the tier-4 player 17%.
   
   Making Ragna easy enough for the second target would move champion8. I left her where champion8 passes and report the conflict for LEADERS-CORE and the integrator.
4. **Hale has no team size that meets both targets.**

   | Members | Masher | Tier 4 |
   |---:|---:|---:|
   | 6 | 0–5% | 17–30% |
   | 5 | 0–11% | 25–39% |
   | 4 | 42% | 58% |

   Her difficulty comes mostly from the faction-leader role scaling (AI tier 4, kit 8, combos), which belongs to the engine.
5. **Torvald and Ottilie stay masher-friendly (67% and 50%).** Plate Up and Kindle are rarely used, as in point 1, and their walls resist only part of a random party.

## For LEADERS-CORE

- **Filter authored moves by learn level.** `npcMoves` uses authored moves from kit tier 2 regardless of the member's level. A k = 0 player would meet moves learned 50 levels above the team; this track worked around it for hall 1 only.
- **Make the AI value field and set-up moves:** weather, hazards, Following Wind, Kindle and Plate Up. Then re-measure halls 1, 4 and 5 with the plans in place.
- **Agree one harness convention with the integrator:** party size, and tier 3 versus tier 4 as the "smart" player. The champion's two targets conflict today.

## Not done

- **Gunnar Slag and Edda Krag (faction admins) are unchanged.** They are not leaders in the brief's sense.
- **The skill-audit report** (`planning/skill-audit/REPORT.md`) had not landed when this track finished. The genre research was read: the trials follow its "trial with a battle lesson" pattern (a lesson, then the hall trainers showing the mechanic in a smaller form). No franchise teams or events were copied.

## Addendum: skill-audit scope (integrator, 2026-12-08)

- **(a) Hall 1's signature mechanic.** Rain is now the plan and every member carries Rain Chant. The masher still wins 100% at the band level.
  - **Tried:** six rain members in place of four. Masher 75%, tier 4 100% (12 battles), with the k = 0 first hall unchanged by the first-leg cut.
  - **Reverted.** It only adds numbers, and it still misses the target.
  - **Why it's stuck:** story position 100 fields stage-1 forms against a full party at the same level. This needs an owner or integrator ruling on hall 1's format (party size or the band position), not more kit.
- **(b) Light plan tags for route trainers and hall juniors.** Waiting for LEADERS-CORE milestone 3, which has not landed. The hall juniors already author a piece of their master's plan (a test checks it).
- **(c) Repeated teams.**
  - **Result:** near-identical teams in the Fjord Isles (family Jaccard ≥ 0.5, the audit's measure) went from 16 of 75 multi-Kindrel trainers (21%) to 0. Exact duplicates were already 0.
  - **Validator:** `leaders.test.ts` pins `NEAR_IDENTICAL_MAX = 0`.
  - **Changed teams:** route trainers Oddvar, Petter and Nils; hall trainers Osvald and Tora; Halvard Mott (Threnwhelp replaces Kirkskate); Edda Krag; Gunnar Slag.
  - **Not touched:** the council's teams (LEADERS-CORE's). They no longer collide with any Fjord team.
  - **Halvard Mott after the change** (12 battles): masher 8%, tier 4 33%.
- **Owner decision on loaned teams:** respected. The trials lend nothing. They are NPC lessons, plus battles against the hall trainers with the player's own party.

## Re-measured under the provisional harness convention (integrator ruling 2026-12-09)

`claude/leaders-core` at 565ecd78 is merged. That brings:
- the plan kits;
- weather renewal;
- Brace protection;
- authored moves filtered by level;
- the new harness convention.

Settings: party of 8; the masher plays a random team, tier 4 a counter-picked team. For hall masters, the player's families come from the Fjord Isles. k = 3, 12 paired runs.

| Leader | Masher, random | Tier 4, random | Masher, counter | Tier 4, counter | Targets |
|---|---:|---:|---:|---:|---|
| Sigrun Vale (hall 1; ≤ 50%, ≥ 80%) | 100% | 100% | 100% | 100% | tier 4 ✓, masher ✗ |
| Halvard Mott | 67% | 92% | 100% | 100% | tier 4 ✓, masher ✗ |
| Brynja Fell | 50% | 100% | 100% | 100% | tier 4 ✓, masher ✗ |
| Torvald Rask | 92% | 92% | 100% | 100% | tier 4 ✓, masher ✗ |
| Ottilie Brann | 83% | 100% | 100% | 100% | tier 4 ✓, masher ✗ |
| Arviks | 58% | 100% | 75% | 100% | tier 4 ✓, masher ✗ |
| Tamsin Hale | 8% | 67% | 0% | 100% | **both ✓** |
| Ragna Solberg (champion) | 0% | 50% | 8% | 42% | masher ✓, tier 4 ✗ (champion8 wins the conflict) |

### Pinecrest's regression below the curve1 band: fixed

- **Measure:** curve-style harness (tier 3, party of 8, 30 runs, with the plan passed to the leader's AI, as the difficulty curve now does).
- **Result:** the expert went from 80% back to **87%**. Main is 95%.
- **Cause:** the de-duplication had swapped Kirkskate for Limbopus, a single-stage final form much stronger than the hall's stage-1 ghosts. That was a numbers change, not a plan change.
- **The fix:**
  - Kirkskate is back.
  - Threnwhelp (Regal Poise) is the win condition.
  - Two Kindrels confuse, not four.
  - The team is still under the duplicate threshold against the council (Jaccard 0.43).

### Curve-style expert band on halls (30 runs, plan-aware)

| Hall | Expert | In the 87–100% band |
|---|---:|---|
| Harrow | 100% | ✓ |
| Pinecrest | 87% | ✓ |
| Windroost | 87% | ✓ |
| Beaconholm | 90% | ✓ |
| Steamholt | 100% | ✓ |
| Northsound | 97% | ✓ |

All six are now inside the band.

### Other checks

- **First-time player at k = 0:** won within two tries 97%, first try 88% (main: 98% / 92%).
- **Hall 1** keeps its full rain kit now that the engine filters moves by level.

### What remains

- **The masher still beats every hall (50–100%)** with a random team of 8, against masters of 4–6 at the same level.
- **Held items moved the masher by about 8 points** and cut the expert's margin, so they were reverted. They are numbers, not a plan.
- **Closing the masher gap without leaving the expert band** needs either smaller player parties at the hall (the hall rule) or more AI plan depth. An integrator or owner ruling is needed.

## Hall masters field eight (owner decision, GDD v0.71; integrator 2026-12-09)

Base: `claude/integ-w37` at 7b6d0714. My branch is a fast-forward of it (no force-push).

### The eight

Every Fjord hall master now fields exactly eight Kindrels, and the test in `leaders.test.ts` checks it.

- **What is unchanged:**
  - levels (`relLevel`);
  - the lead, the win condition and every key member and move of each plan.
- **How the new members get their moves:** the level moveset, plus the plan's key moves where the form learns them (`planKitMoves`). No held items were added.
- **How they were chosen:** each fits the hall's plan and type, and each family stays under the cap of 12.
- **Repetition:** Fjord's overlap count stays at its baseline of 72, and the family caps hold (`repetition.test.ts`).

| Hall | Plan | Added |
|---|---|---|
| Harrowhaven | rain | Nacrab (Water/Rock, Rain Chant), Newtflick (Water/Ghost), Eiderpuff (Ice/Air), Hoarsprig (Ice) |
| Pinecrest | stall | Inkwisp, Jinxnip, Limbopus (Ghost), Quobwrack (Grass; sleep, heals) |
| Windroost | speed | Tizzhawk, Lullmoth, Aerosilk (fliers with Favouring Wind) |
| Beaconholm | hazards and walls | Clackpip, Cogwhorl (Metal walls), Cragpup (Rock, Shard Scatter) |
| Steamholt | Kindle sweeper | Knotnymph (Kindle, Furnace Breath), Quagback (Terra; Fire moves) |
| Northsound | doubles | Lunswell (Water), Quidstorm (Normal), Foliscythe (Air/Grass, immune to Fault Line) |

- **Steamholt:** no Fire family has room under the family cap (Charlug 27, Oasthatch 21, Logcub 17). The two additions carry Fire moves, and Knotnymph also carries Kindle.

### Measured

Settings: LEADERS-CORE harness, party of 8, k = 3, 30 battles per row, seed 20261209.

| Leader | Masher, random (≤ 25%; hall 1 ≤ 50%) | Tier 4, counter-picked (≥ 70%; hall 1 ≥ 80%) | Curve expert, tier 3, party of 8 (≥ 87%) |
|---|---:|---:|---:|
| Sigrun Vale (hall 1) | 60% ✗ | 100% ✓ | 100% ✓ |
| Halvard Mott | 13% ✓ | 93% ✓ | 27% ✗ |
| Brynja Fell | 3% ✓ | 97% ✓ | 7% ✗ |
| Torvald Rask | 33% ✗ | 100% ✓ | 43% ✗ |
| Ottilie Brann | 23% ✓ | 37% ✗ | 43% ✗ |
| Jens and Maren Arvik | 0% ✓ | 57% ✗ | 13% ✗ |
| Tamsin Hale | 20% ✓ | 97% ✓ | n/a |
| Ragna Solberg (champion) | 3% ✓ | 33% ✗ (champion8 wins the conflict) | n/a |

**What moved:**
- **Eight members fixed the masher side,** as expected: it is now met at six of eight leaders (before: one).
- **Both skill targets (masher and tier 4) are met at Pinecrest, Windroost and Hale.**
- **The curve's expert** (tier 3, a random party of 8) now falls below curve1's 87% band at five of six halls. Before the change it was 87–100% at every hall.
  - The curve band was set when masters fielded 4–6.
  - The owner's decision makes every hall an even fight of eight on eight at the same level. A random team at tier 3 now loses most of them.
  - Per the integrator's rule, I did not offset this with levels, items or members. Whether curve1's 87% band still applies to an eight-on-eight hall is a question for the integrator or the owner.

**Pinned:** every miss is an `it.fails` row in `tests/sim/regions/fjord/skill-gap-*.test.ts`, with the ids listed in `skillGapRows.ts`. A row that starts to pass fails its `it.fails`; move its id to the meeting list.

**Other checks:**
- `tests/sim/no-grind/no-grind.test.ts` passes, with Masterful at 42 of 47, the same as without this change.
- champion8 passes.
- First-time player at k = 0, Fjord first: hall 1 won within two tries 97%, first try 78%. Before this change it was 97% / 88%.
  - The first-leg cut still fields three Kindrels.
  - It now picks from eight, keeping the ace and the hall's type, so the three can be stronger.
  - Still inside curve1's target of 87–100% within two tries.
- LEADERS-CORE's shared check, `tests/sim/trainers/hall-masters-eight.test.ts` (on `claude/integ-w37` eaefac68, merged), now passes for the Fjord Isles. Fjord is removed from its `PINNED` list.
- Provisional integrator ruling: the eased first leg still cuts the first region's hall-1 master to three at k = 0 on Casual and Normal. Masters are measured at k ≥ 1; all the rates above are at k = 3.

## Masters grow 3, 3, 6, 6, 8, 8 (owner decision, GDD v0.72; supersedes the eight above)

Base: `claude/integ-w37` 00d327fb (contains 690699d0), merged; no force-push. Levels, plans and the champion's and Hale's sizes are unchanged.

### Sizes

| Hall | Size | Team | Plan core kept |
|---|---:|---|---|
| Harrowhaven | 3 | Kelpcalf, Kvalfin, Kipscut | Yes: the rain caller lead and both Kindrels the plan wins with. Langlet and the v0.71 additions are out. |
| Pinecrest | 3 | Lurewisp, Threnwhelp, Kirkskate | Yes. Lurewisp leads with sleep and confusion; Threnwhelp is the Kindrel the plan wins with; Kirkskate drains and heals. All three key moves stay. Newtflick and Limbopus are out. |
| Windroost | 6 | The original five + Tizzhawk | Yes. |
| Beaconholm | 6 | The original five + Cragpup | Yes. |
| Steamholt | 8 | Unchanged from v0.71 | Yes. |
| Northsound | 8 | Unchanged from v0.71 | Yes. |

Both three-member plans still work. No plan had to be reported as unworkable at three.

### One shared-code change

**What changed:** `HALL_LEADER_TEAM_MIN` 4 → 3 in `src/engine/halls/halls.ts`.

**Why:** the hall validator's old 4–8 range contradicted the owner's three-member halls. This is the rule itself, not a loosened test.

**For LEADERS-CORE:** please confirm it, or take it over.

### The shared eight-member check

**What it does now:** `tests/sim/trainers/hall-masters-eight.test.ts` on this base still checks for eight. LEADERS-CORE's v0.72 version had not landed.

**What I did:** pinned the Fjord Isles there again. Unpin Fjord once the check follows v0.72.

**Region test:** `leaders.test.ts` checks 3, 3, 6, 6, 8, 8.

### Measured

Settings: party of 8, k = 3, 30 battles per row, seed 20261209.

| Leader | Size | Masher, random | Tier 4, counter | Curve expert (tier 3, party of 8) |
|---|---:|---:|---:|---:|
| Sigrun Vale | 3 | 100% ✗ (≤ 50%) | 100% ✓ | 100% ✓ |
| Halvard Mott | 3 | 97% ✗ | 100% ✓ | 100% ✓ |
| Brynja Fell | 6 | 37% ✗ | 100% ✓ | 63% ✗ |
| Torvald Rask | 6 | 60% ✗ | 100% ✓ | 83% ✗ |
| Ottilie Brann | 8 | 23% ✓ | 37% ✗ | 43% ✗ |
| Jens and Maren Arvik | 8 | 0% ✓ | 57% ✗ | 13% ✗ |
| Tamsin Hale | 5 | 20% ✓ | 97% ✓ | n/a |
| Ragna Solberg | 8 | 3% ✓ | 33% ✗ | n/a |

**What it shows:** the ladder trades one target for the other. Three-member halls are won by anyone. Eight-member halls stop the masher but also stop the counter-picked tier 4 at Steamholt and Northsound, and the curve's expert. As instructed, nothing was tuned.

### Pins

**`it.fails` rows** (`skillGapRows.ts`):
- **Masher:** halls 1–4.
- **Tier 4:** Steamholt, Northsound and the champion.
- **Curve expert:** halls 3–6.

**Changed sides since v0.71:** Pinecrest's curve-expert row now passes (unpinned). Pinecrest's masher row now misses (pinned), as do the masher rows of Windroost and Beaconholm.

### Other checks

- **no-grind:** passes, Masterful at 42 of 47 (unchanged).
- **First-time player at k = 0:** won within two tries 97%, first try 78%.
- **npm run check:** passes.

## Route trainers for the content-only no-grind check (owner decision v0.75; integrator)

Base: `claude/integ-w37` 3ca2e760 or newer, merged; no force-push.

**Merge housekeeping:**
- `hall-masters-eight.test.ts` was replaced upstream by `hall-master-ladder.test.ts`.
- The Fjord Isles are now unpinned there: their masters match 3, 3, 6, 6, 8, 8.
- The `HALL_LEADER_TEAM_MIN = 3` conflict resolved to the upstream version.

### New route trainers

| Trainer | Where | Band position | Team |
|---|---|---|---|
| Ragnfrid, Herbalist | Pinecrest town | 250–260 | Kalfrost, Aerofuzz, Zirbud |
| Torbjorn, Lamp Mender | Pinecrest town | 250–260 | Lullmoth |
| Eyvind, Rope Maker | Cliff Walk | 320–355 | Hoopcoil |

Ragnfrid and Torbjorn come between Harrowhaven and Pinecrest. Eyvind comes before Windroost and Beaconholm.

**What did not change:** existing teams, XP rates and hall levels.

**Repetition:** Fjord stays at its baseline of 72.
- No family nears the cap of 12. The highest new use is Zirbud, now 7 trainers.
- Ragnfrid's families appear elsewhere in Fjord only in teams of three or more, so no two-Kindrel team is flagged.
- The two single-Kindrel trainers are not counted by the check.

**First attempt, reverted:** five unused families in the catalog (Quillumen, Kragtitan, Quallveil, Kystglim, Kaurelle) turned out to be story legendaries, which route trainers may not field (`legendaries.test.ts`).

**Placement:** trainers are placed by area. The game puts each on a free tile there (`src/game/campaign/trainers.ts`); I did not pick tiles, since the area files are TOWNLIFE-fjord's.

### One placement band widened

**What changed:** Pinecrest town's trainer band went from [170, 240] to [170, 260] (`places.ts`).

**Why:** the content-only player's top Kindrel already reaches level 114, the old ceiling (band position 240). Under the XP rules, foes at or below its level give it next to nothing.

**What I tried first:**
- Trainers inside the old band raised the team's mean level (96.7 → 97.7), but Pinecrest stayed at +0.
- Single Kindrels at 250–260 reached only +1.

**Where the new band sits:**
- below the Pinecrest hall trainers (230–270);
- below the master (300);
- below Pine Isles (up to 280).

**Revert option:** if the integrator prefers not to widen it, revert `places.ts` and the two Pinecrest trainers' bands. Pinecrest then returns to +0 or +1.

### Content-only gaps

Measured with `contentOnlyCampaign`, seed 20261209. Gap = content-only arrival minus (ace − 4).

| Hall | Arrival | Ace | Gap before | Gap after |
|---|---:|---:|---:|---:|
| Harrowhaven | 109 | 111 | +2 | +2 |
| Pinecrest | 116 | 118 | +0 | **+2** |
| Windroost | 123 | 125 | +1 | **+2** |
| Beaconholm | 129 | 131 | +1 | **+2** |
| Steamholt | 144 | 142 | +6 | +6 |
| Northsound | 151 | 147 | +7 | +8 |

### Checks

- **No-grind's natural upper side holds:** no hall is over the Solid limit, and Masterful stays at 42 of 47.
- **Heal coverage:** the campaign tests pass, including `heal-coverage.test.ts` and `healPoints.test.ts`.
- **The first-time player's hall 1** is unchanged: 97% within two tries.

## Hard and Master (owner decision GDD v0.76, section 20; integrator) — live

**Base and files:**
- Base: `claude/integ-w38` c072c45e, which has DIFFICULTY's milestone 1, merged; no force-push.
- Data: `content/regions/fjord/trainers/difficulty.ts`.
- Checks: `tests/sim/regions/fjord/difficulty.test.ts`.

**How it is wired:** the leaders are built with `withDifficulties` where they are defined (`halls.ts`, `factions.ts`, `championship.ts`), so only one version of each trainer exists. Hard/Master-only members come after the every-difficulty ones, and each alternate sits next to the slot it replaces. `HallDef.leaderTeamSize` counts the Normal team.

**Correction to my previous report:** I called the first round "staged". The leaders' alternates and extra members were indeed not live, but the six Hard/Master route trainers were. The game collects every exported trainer from `trainers/index.ts` by its shape, and `index.ts` re-exported that module. Those six therefore existed on every difficulty until milestone 1, and their Aurapuff and Asterfist pushed those families over the cap in other regions' checks. They are now replaced by the trainers DIFFICULTY's table asks for (below), and that overage is gone.

### Stronger alternates

The left member stays on Casual and Normal; the right one replaces it on Hard and Master.

| Leader | Casual / Normal → Hard / Master | Base total |
|---|---|---|
| Torvald Rask (Beaconholm) | Cragmantle → Kuprocoil (a Terra wall, same stage) | 497 → 521 |
| Jens and Maren Arvik (Northsound) | Kvaldrake → Kryofang | 497 → 539 |
| | Quidstorm → Lazeberg (both final, third stage) | 513 → 521 |
| Tamsin Hale | Lithmurk → Kolossaur | 517 → 543 |

**Alternate rules:** every alternate is at least as evolved as the member it replaces (`v076.test.ts`), and none replaces a plan member.

**No alternate:**
- **Sigrun Vale and Halvard Mott:** each fields three, all of them plan members.
- **Brynja Fell:** every member but Tizzhawk carries the plan, and no stronger Air family has room under the cap.
- **Ottilie Brann:** no stronger Fire family has room under the cap.
- **Ragna Solberg (champion):** the champion builder adds two region families after the authored six, and `championTeam.test.ts` counts every authored member. An alternate pair would leave her Normal team one short. This needs the champion builder (DIFFICULTY or CHAMP) to read `difficulties`.

### Extra members

| Hall | Normal | Hard: + `['hard','master']` | Master: + `['master']` |
|---|---:|---|---|
| Harrowhaven | 3 | Nacrab, Hoarsprig, Kryokit (6) | Quarrox, Kalfrost (8) |
| Pinecrest | 3 | Limbopus, Jinxnip, Inkwisp (6) | Quobwrack, Kerafrill (8) |
| Windroost | 6 | none (6) | Aerosilk, Lulliris (8) |
| Beaconholm | 6 | none (6) | Clackpip, Fossipinch (8) |
| Steamholt, Northsound | 8 | 8 | 8 |

Fjord is removed from `PINNED_BY_DIFFICULTY` in `tests/sim/trainers/hall-master-ladder.test.ts`.

### Hard- and Master-only route trainers (DIFFICULTY's table)

**Where and how many:** eleven, all on Harrow Strand, before the first hall. The table asked for this many:
- Hard: 5 battles before Harrowhaven.
- Master: 11 before Harrowhaven. The count is cumulative, so it also covers Pinecrest (11), Windroost (6) and Beaconholm (3).

**Levels:** band position 130–140. That builds to about 114 on Hard (floor 113) and about 119 on Master (floor 118).

| Difficulties | Trainers (team) |
|---|---|
| `['hard','master']` | Brynhild (Knotnymph, Quarrox, Lullmoth); Kolbjorn (Knotnymph, Kalfrost, Leamling); Asgerd (Kizzgrub, Quarrox, Leamling); Vemund (Kizzgrub, Kalfrost, Lullmoth); Gunvor (Jadebud, Fenstilt, Aerofuzz) |
| `['master']` | Olve (Jadebud, Lycespin, Zirbud); Ragnvald (Fenstilt, Zirbud, Lindhelm); Ivarr (Lycespin, Aerofuzz, Lyngdrone); Hallgeir (Itchspin, Lindhelm, Fifecada); Signy (Itchspin, Lyngdrone, Lodestride); Audun (Lodestride, Thrasaur, Fifecada) |

**How the families were chosen:** by search, under four rules:
- No new team shares two families with any team of three or more on that difficulty, or any family with a two-family team.
- No two new teams share two families.
- Every family stays at 10 or fewer game-wide uses on Master, leaving room for other regions' staged content.
- Families other regions are near the cap on are avoided: Twigjab, Chasmole, Cablefry, Eiderpuff, Newtflick and Cogwhorl, plus Aurapuff and Asterfist.

**Result:** Fjord's overlap count stays at 72 on every difficulty.

### Content-only gaps

Measured with `contentOnlyCampaign(2026_12_09, d)`. Gap = arrival minus (ace − 4).

| Hall | Normal | Hard | Master |
|---|---:|---:|---:|
| Harrowhaven | +2 | **0** | +2 |
| Pinecrest | +2 | **0** | +1 |
| Windroost | +2 | +4 | +4 |
| Beaconholm | +2 | +3 | +4 |
| Steamholt | +6 | +7 | +7 |
| Northsound | +8 | +8 | +7 |

**Result:** every Fjord hall meets its floor on Hard and Master; Harrowhaven and Pinecrest on Hard sit exactly on it. Fjord's four `MISSES` in `tests/sim/no-grind/no-grind.test.ts` are removed: Hard natural and content, Master natural and content. The natural upper side (the Solid limit) holds.

Normal is unchanged: same arrivals, same teams. The Fjord region tests and the Fjord skill-gap rows pass as before.

### Shared-test changes I had to make (for DIFFICULTY and LEADERS-CORE)

These are in `tests/sim/trainers/hall-master-ladder.test.ts`:
- **The ladder check's size:** it counted all authored members. It now counts `teamOnDifficulty(master, 'normal')`, as DIFFICULTY's "Authoring fields" prescribe. The "adding members changes no member's level" case changed the same way.
- **Iron Capital's pin:** with the corrected count, Iron Capital's case passes, so its pin was removed. Vitest fails a passing `it.fails`.

### Not mine, still red on this base

1. **`tests/sim/difficulty/v076.test.ts`, "fields every plan member on every difficulty":** four Iron Capital trainers (Kael, Kessel, Fenk, Marrow) on Hard and Master. It is red on c072c45e without my changes.
2. **Terrace's and Tidewater's `difficulty.test.ts` cap checks:** Ridgetusk at 13. Live content alone fields it 12 times on Hard and Master, with or without my changes. The thirteenth comes from those regions' own Hard content. Before this commit, my misplaced trainers' Aurapuff and Asterfist were the first offenders there.
3. **Iron Capital's `leader-plans.test.ts` (two cases) and `trainers.test.ts` (story-position stage):** red on the base.

## Never-evolving finals kept out of the early legs (owner decision v0.77, GDD §12; integrator)

Base: `claude/integ-w39` f6bdb6f3, merged; no force-push.

**Rule:** the integrator's provisional reading (`planning/decisions/integrator.md`, "Early"). None of the 33 listed forms may be caught in the wild, gifted, or fielded by a trainer before Fjord's third hall: the legs to Harrowhaven and Pinecrest (story position 250 or less), on any difficulty.

**Found:** eight trainer slots and two wild slots.

### Wild

| Family | Before | After |
|---|---|---|
| Aurapuff | Strand tide pools | Kelp Sound's open water (`kelp-water`, coast; after the second hall) |
| Ridgetusk | Moor peat | Pine Isles' forest floor (`pine-floor`; its brief allows forest and plains, not underground) |

Weights and rarity are kept.

### Trainers

| Where | Before | After |
|---|---|---|
| Tora, a Pinecrest hall trainer (every difficulty) | Limbopus | Newtflick: a Ghost, not final, with the same Soul Siphon and Steady Breath lesson |
| Halvard Mott, Hard extra | Limbopus | Newtflick |
| Harrow Strand trainers (Hard/Master only): Ragnvald, Hallgeir, Signy, Audun | Lindhelm, Lodestride, Fifecada | Families searched under the repetition rules (below) |

The strand teams are now:

| Trainer | Team |
|---|---|
| Ragnvald | Zirbud, Itchspin, Kizzgrub |
| Hallgeir | Itchspin, Aerofuzz, Knotnymph |
| Signy | Itchspin, Lyngdrone, Jadebud |
| Audun | Thrasaur, Aerofuzz, Kizzgrub |

**Constraints the search kept:**
- at most one shared family with any team of three or more;
- none shared with a two-family team;
- each family at 10 or fewer uses game-wide on Master.

### Kept

- Hall sizes on all four difficulties: 3, 3, 6, 6, 8, 8 on Normal; 6, 6, 6, 6, 8, 8 on Hard; 8 on Master.
- No-grind, every difficulty.
- The repetition baseline, and every family under its cap.
- No stat, target, cap or baseline changed, and no test skipped.

### Checks

- **Scan:** no listed form appears before Pinecrest Hall on any difficulty.
- **Full `npm run check`:** 8 failures, all in other regions:
  - Canopy, Iron Capital and Sky Shelf skill-gap rows;
  - Starwell's skill-gap rows and alternate strength;
  - Terrace's leader and alternate rows.
  
  The same 8 fail on the merged base without my changes (most likely the v0.77 stat changes).
