# LEADERS-CORE status

Owner decision 2026-12-09 ("1+2"): the game is skill-based. Every hall master, rival, faction leader, councillor and champion runs a distinct game plan, and each hall's trial teaches the counter. This track owns the shared parts: the plan contract, plan-aware AI, the skill-gap harness, the rivals and the council.

## Commits for region tracks

- Contract and harness (milestone 1): `1247345a`.
- Rival and council plans, plan kits, weather renewal (milestone 2): `a3ef28c8`.
- Brace protection (milestone 3): `7d196b22`.
- Authored moves as a priority list (milestone 4): `5feb99af`.
- Harness convention, party 8 with random and counter teams: `565ecd78`.
- Milestone 5 (route tier, plan tags, repetition check, Master escalation, switching): `6942208c`.
- Milestone 5 and the champion plan core, rebased onto `claude/integ-w33`, with the fixes above: branch `claude/leaders-core-w33`.

## Advanced regions field eight at every hall (owner decision v0.74; on integ-w37 @ 4a1aae88)

- `hallMasterTeamSize(position, tier)`: `'advanced'` gives 8 at every hall (`ADVANCED_HALL_MASTER_TEAM`); `'standard'` (the default) gives the 3, 3, 6, 6, 8, 8 ladder. The ladder test passes `pack.def.tier`.
- `hall-master-ladder.test.ts` re-pins **sky-shelf** and **first-wilds** (iron-capital was still pinned). Their masters follow the ladder today and must go back to eight. Those tracks unpin. Pinned now: terrace, fjord, sky-shelf, iron-capital, first-wilds.
- The v0.73 masher exemption stays keyed on a built team of three, so it now applies only to the standard regions' halls 1–2. The Sky Shelf and First Wilds hall 1–2 masher rows listed below become targeted again once those masters field eight.

## Easy openers at halls 1–2 (owner decision v0.73; on integ-w37 @ 45b33e60)

The masher target does not apply to a three-member master. The tier-4 target still does.

- `SkillGapResult.foeSize`: the trainer's built team size.
- `MASHER_TARGET_MIN_FOE` = 4.
- `meetsTargets(result, hall1)` now also returns `masherTargeted`. When the built team has three or fewer Kindrels, `masherTargeted` is false and `masher` reads true. `master` (tier 4 with the counter team) is unchanged.
- A region loop that builds its own result without `foeSize` keeps the masher target, so nothing changes silently.

Rows this affects, the first two masters in each region's hall order; authored sizes are as on integ-w37 @ 45b33e60:

| Region | Hall | Master | Authored |
|---|---|---|---|
| tidewater | 1 | `tidewater-master-garrow` | 4 |
| tidewater | 2 | `tidewater-master-vane` | 4 |
| terrace | 1 | `te-hall-stepvale-master` | 7 |
| terrace | 2 | `te-hall-mistcloister-master` | 5 |
| starwell | 1 | `starwell-canyonmouth-master` | 4 |
| starwell | 2 | `starwell-grassreach-master` | 5 |
| fjord | 1 | `fjord-hall-harrow-master` | 8 |
| fjord | 2 | `fjord-hall-pinecrest-master` | 8 |
| canopy | 1 | `canopy-hall-rootfall-master` | 5 |
| canopy | 2 | `canopy-hall-pyramid-master` | 5 |
| sky-shelf | 1 | `sky-shelf-master-orla` | 3 |
| sky-shelf | 2 | `sky-shelf-master-ilka` | 3 |
| iron-capital | 1 | `ic-hall-metal-kessel` | 5 |
| iron-capital | 2 | `ic-hall-electric-voss` | 5 |
| first-wilds | 1 | `first-wilds-imre` | 3 |
| first-wilds | 2 | `first-wilds-halma` | 3 |

Once a region's hall 1–2 masters field three (v0.72), their masher rows become untargeted. Each region track drops its masher pins for them:
- **Sky Shelf** (`orla`, `ilka`) and **First Wilds** (`imre`) already field three.
- Masher rows for halls 1–2 appear in these tests:
  - tidewater/skillgap.test.ts (`vane`);
  - terrace/leaders.test.ts (`stepvale`, `mistcloister`), which uses `meetsTargets` and gets the exemption automatically once the masters field three;
  - starwell/skillGap.test.ts (`grassreach`);
  - fjord/skillGapRows.ts (`harrow`, `pinecrest`);
  - canopy/leader-skill.test.ts (`rootfall`, `pyramid`);
  - sky-shelf/skill-gap.test.ts (`orla`, `ilka`);
  - iron-capital/skill-gap.test.ts (`kessel`, `voss`).
- Region tests that compare the `masher` rate with `masherMax` directly need the same rule: skip the masher check when the built team has three.

The hall-1 targets (`SKILL_GAP_TARGETS_HALL1`) stay as they are. Their masher half now applies only to a hall 1 master with four or more members, which v0.72 no longer has.

## Hall masters grow 3, 3, 6, 6, 8, 8 (owner decision v0.72; on integ-w37 @ 690699d0)

Replaces the v0.71 section below for team size. Its level, plan and repetition conditions still apply.

- **Engine:**
  - `hallMasterTeamSize(position)` (`src/engine/halls/halls.ts`). `position` is the 0-based index in the region's hall order (`RegionDef.hallIds`, the pack's `def.hallIds`), never in `pack.halls`. It returns 3, 3, 6, 6, 8, 8, then 8 for every hall past the sixth (`HALL_MASTER_TEAM_LADDER`). `HALL_MASTER_TEAM_SIZE` is gone.
  - `HALL_LEADER_TEAM_MIN` is 3 (was 4), so `validateRegionHalls` accepts three-member masters. The maximum stays 8.
  - No level rule changed: the approved ladder (`TEAM_SPREAD_PER_MILLE`) places every member.
- **Check:** `tests/sim/trainers/hall-master-ladder.test.ts` replaces `hall-masters-eight.test.ts`.
  - One case per region checks each master's authored size and built size (k 1, Normal) against its position's size, in hall order.
  - All eight regions are pinned with `it.fails`. **Each region track removes its own region from `PINNED`** when its masters match. A passing `it.fails` turns red, so it must then become a plain `it`.
  - The "adding members changes no member's level" test stays. It now compares three members with six or eight.
- **First leg:** the eased first leg's cut to three at k 0 now agrees with hall 1 (three). No conflict remains.

**Hall 1 at three versus eight (item 4; targets unchanged).** Each region's hall 1 master was cut to three members (plan lead and win condition kept first) and played at the region's own k. Masher with a random party of 8; tier 4 with a counter party of 8; 6 runs each, seed 41:

| Hall 1 master | k | authored now | masher (random) | tier 4 (counter) |
|---|---|---|---|---|
| tidewater-master-garrow | 0 | 4 | 1.00 | 1.00 |
| te-hall-stepvale-master | 1 | 7 | 1.00 | 1.00 |
| starwell-canyonmouth-master | 2 | 4 | 1.00 | 1.00 |
| fjord-hall-harrow-master | 3 | 8 | 1.00 | 1.00 |
| canopy-hall-rootfall-master | 4 | 5 | 1.00 | 1.00 |
| sky-shelf-master-orla | 5 | 8 | 1.00 | 1.00 |
| ic-hall-metal-kessel | 6 | 5 | 0.17 | 0.50 |
| first-wilds-imre | 7 | 8 | 1.00 | 1.00 |

**The hall 1 target masher ≤ 0.50 is not realistic at three against eight.** The masher wins 7 of 8 regions' hall 1 every time. Only Iron Capital's (k 6, a strong metal team) holds it to 0.17. This matches the route measurement (route teams of 2–3 against 8: masher 0.99, n 96). The tier-4 target (≥ 0.80) is met wherever the masher is. A three-member hall 1 can test skill only through something other than numbers: a format (doubles), a rule (a hall trial restriction), or a much higher ladder position. The first two are content, the third a level change v0.72 rules out. The targets are not changed here; whether to keep `SKILL_GAP_TARGETS_HALL1.masherMax` = 0.50 is the integrator's or owner's call.

**What else assumes four or more members (item 5):** nothing in the engine or AI breaks with three. Details:
- AI plan code: the win condition is held back while the plan has "alternatives", and with three there are two at most. The plan replacement term and the plan kit work per member. Basic, Smart, Expert and Master take any roster size.
- Doubles: a doubles master needs two active, so three leaves one in reserve. Tidewater hall 2 is a doubles hall in a three-slot position. Its `doublesSynergy` plan names two families, so it fits, but it has only one replacement.
- Plans that name three families (lead plus win conditions) at hall 1 or 2: Fjord hall 1 (weather), Iron Capital hall 1 (hazards), First Wilds hall 1 (stall). They fill all three slots, leaving no room for a separate setter or key piece. Starwell hall 3 also names three, but sits at a six slot. Region tracks report any plan that cannot fit in three, as v0.72 asks.
- Champion code (`championSpread`, the plan core) only touches champions, which stay at eight. The skill-gap harness and the repetition check have no size assumption.
- Region tests that compare `leaderTeamSize` with the master's team, or require non-decreasing sizes in hall order, still hold for 3, 3, 6, 6, 8, 8. Fjord's test reads the validator's constants, so it follows the new minimum.

## Hall masters field eight (owner decision v0.71; on integ-w37)

Shared part, done here. The region tracks fill their own masters.

- **Content check** `tests/sim/trainers/hall-masters-eight.test.ts`: every hall master of each region has eight authored members, and the team builder fields all eight at k 1 on Normal. One case per region. All eight regions start pinned in `PINNED` and run as `it.fails`. **Each region track removes its own region from `PINNED`** when its masters field eight. Vitest fails an `it.fails` that passes, so a finished region that stays pinned turns red until its pin is removed. When all are unpinned, the integrator can raise `HALL_LEADER_TEAM_MIN` (the hall validator's 4–8 range) to 8.
- **Engine:** `HALL_MASTER_TEAM_SIZE` = 8 (`src/engine/halls/halls.ts`). No level rule was added or changed. The approved ladder already places member *i* 30‰ of the band below the ace (`TEAM_SPREAD_PER_MILLE`), plus its authored offset, so members 5–8 sit 120–210‰ below without any new rule. A test checks, on a master that already fields eight, that adding members changes no member's level: the first four have the same levels with four or with eight. No `championSpread`-like step is needed: the ladder does not call for one for masters.
- **Repetition:** the baseline does not change. Added members must use families under their cap (`REPETITION_BASELINE.overused`, else 12), and a region whose overlap count rises fixes teams, never the baseline. `tests/sim/trainers/repetition.test.ts` enforces it.
- **Skill-gap convention (update):** the structural test the owner chose is the masher with a random party of 8 against a master of 8: `skillGap({ def, k })`, row `masher`, target `SKILL_GAP_TARGETS.masherMax` (hall 1: `SKILL_GAP_TARGETS_HALL1`). Tier 4 with the counter team (`master@counter`) is the skill side. A target a region cannot meet yet stays pinned as `it.fails`, with the gap reported. An `it.fails` that starts passing must be turned back into a plain `it` (Vitest fails it until then).
- **Needs a ruling (not changed here):** the eased first leg (`FIRST_LEG_TEAM_MAX` = 3, owner direction after the blind playtests) still cuts every non-route trainer to three at k 0 on Casual and Normal. That includes the first region's hall-1 master, who therefore fields three, not eight, when that region is played first. v0.71 says "every hall master fields eight". Whether the first-leg cut should spare hall masters reverses or narrows an approved rule, so it is the owner's or integrator's call. The content check builds at k 1 to stay out of this.

## integ-w35 repetition fixes (integrator, 2026-12-09)

On `claude/integ-w35` (8062b1c5), the first-wilds Stonecircle hall trainer keeps LEADERS-FIRST-WILDS' planned team (tuskpup leading a hazards plan, plus rubbun). This branch's earlier swap there was dropped in the merge. Three repetition checks then failed by one each: tidewater overlap 71 > 70, first-wilds overlap 82 > 81, tuskpup 15 > 14. **The baseline is unchanged.** Two members were swapped in route and hall-junior teams without plans, in regions no rebasing leader track owns, under the same rules as before (region catalog, a shared type, hall type and levels kept):

| Trainer | File | Was | Now |
|---|---|---|---|
| first-wilds-nils | first-wilds/trainers/routes.ts | tuskpup | algiloth |
| tidewater-hall2-sorrel | tidewater/trainers/halls.ts | folihop | axomere |

**champion8 on integ-w35:** the pin already failed before these swaps, at mean 0.667 (below 0.70). The cause is the champion plan core of 3 now that champions carry plans: tidewater, terrace, fjord and first-wilds have one; starwell, canopy, sky-shelf and iron-capital do not yet. Per the integrator's ruling, `CHAMPION_PLAN_CORE_MAX` is lowered from 3 to 2, which gives a mean of 0.750 (inside 0.70–0.80). Per region at k 0..7 (expert, 3 runs, seed 20261208):

| Core | mean | tidewater | terrace | starwell | fjord | canopy | sky-shelf | iron-capital | first-wilds |
|---|---|---|---|---|---|---|---|---|---|
| 3 | 0.667 | 1.00 | 1.00 | 1.00 | 0.33 | 0.67 | 0.67 | 0.33 | 0.33 |
| 2 | 0.750 | 1.00 | 1.00 | 1.00 | 1.00 | 0.67 | 0.67 | 0.33 | 0.33 |

The four leader tracks that are rebasing (starwell, canopy, sky-shelf, iron-capital) will add champion plans, which can move this mean again. When each lands, run champion8. If it falls below 0.70, the next step under the ruling is a core of 1.

## Rebase onto integ-w33 and repetition fixes (integrator, 2026-12-09)

Milestone 5 and the champion plan core were rebased onto `claude/integ-w33` (1eb532ac) and pushed as **`claude/leaders-core-w33`**. Rewriting `claude/leaders-core` itself would need a force push, which was not done. Two fixes for the combined code:

1. **Hall trial plans** (integrator ruling): `PLAN_HALL_TRIAL_FIELDS` (the tag fields plus `winCondition`, `setupStages`, `switchRule`) in `src/contracts/trainer.ts`. The plan validator allows them for trainers `hallOfTrainer` finds, other than the master. Key Calls and combos stay boss-only. Terrace's loop (`tests/sim/regions/terrace/skillGapTerrace.ts`) now plays `masterNoSwitch` through `noSwitchAgent`.
2. **Repetition baseline kept; offenders fixed.** The combined code exceeded the baseline: terrace 70 (67), iron-capital 85 (83), first-wilds 82 (81), and 11 families above their counts. **The baseline numbers are unchanged.** Instead, 19 team members were swapped for a family that shares a type with the old one:
   - Each new family comes from the region's own families, with every form in the region's catalog, and stays under its own cap.
   - The trainer's hall type is kept, and levels and offsets are unchanged.
   - Untouched: bosses, plan leads and win conditions, trainers with a plan, members with authored moves or a pinned form, and first-leg trainers (story position 200 or below).

   Owning tracks, please check these:

| Trainer | File | Was | Now |
|---|---|---|---|
| first-wilds hall junior `joris` (Stonecircle) | first-wilds/trainers/halls.ts | tuskpup | algiloth |
| fjord-beaconholm-petter | fjord/trainers/route.ts | rivglim | aurapuff |
| ic-frostline-pass-irena | iron-capital/trainers/routes.ts | twillow | silkchime (learns calm-focus, the key move of LEADERS-IRON-CAPITAL's tag for Irena) |
| iron-capital-depot-guard | iron-capital/trainers/story.ts | scrapmutt, logcub | eavehang, eonfern |
| iron-capital-depot-sergeant | iron-capital/trainers/story.ts | scrapmutt | eavehang |
| starwell claim-surveyor-brin | starwell/trainers/factions.ts | jagscale | cuspecter |
| starwell forest-river-poler | starwell/trainers/field.ts | oasthatch | cymbolt |
| te-continuum-dena | terrace/trainers/factions.ts | impkin | aurapuff |
| te-continuum-varn | terrace/trainers/factions.ts | elmsprig | axomere |
| te-continuum-brenn | terrace/trainers/factions.ts | dartmite, loamsnout | chillcurl, axomere |
| te-continuum-gale | terrace/trainers/factions.ts | hoarsprig | frostbur |
| te-continuum-ivo | terrace/trainers/factions.ts | ebbpinch | dawnsprig |
| te-cloudwood-anouk | terrace/trainers/routes.ts | flitglow | fanemoth |
| tidewater-hall2-rook | tidewater/trainers/halls.ts | charlug | axomere |
| tidewater-maze-ash | tidewater/trainers/routes.ts | elmsprig | axomere |

   The trainers the integrator named as new offenders (te-barley-bastian, te-glacier-elin and te-glacier-orrin, iron-capital-inspector-rauch, iron-capital-requisitioner-pech, first-wilds-surveyor-pell) were **not** edited, so the town quests' teams are as their tracks wrote them. Other teams in the same regions were changed so the counts fall back under the baseline. `ic-hall-dark-nela` is left unchanged: LEADERS-IRON-CAPITAL (fbd9f939) rewrites that team, so the Iron Capital fix moved to Irena, a line their branch does not touch. Their branch then merges with this one without a conflict in Iron Capital's trainer files. The conflicts left come from their branch being built on the old milestone 5 commits (6942208c). Two swaps were tried and reverted after region tests caught them: `ic-hall-dark-nela` → lithgaze (its evolution is outside Iron Capital's catalog), and `te-hall-mistcloister-1` humdrom → oldbrowse (humdrom is the member that learns its plan's calm-focus).

`npm run check` passes on the combined code (5222 tests), including champion8, the skill-gap harness tests, the plan validator and the repetition check.

## Champion plan core (integrator ruling, provisional, 2026-12-09)

`championSpread` (`src/engine/competition/championTeam.ts`) no longer spreads a champion's **plan core**: the plan's `lead`, then its `winCondition` families, at most `CHAMPION_PLAN_CORE_MAX` = 3 (`championPlanCore`). They keep their authored band position, and only the other members are spread as before. A champion without a plan is unchanged. No champion has a plan on this branch yet (the region tracks author them), so nothing in the game moves until they land.

Each regional champion, harness convention (party 8; seed 31, 6 runs; masher with the random team, tier 4 with the counter team; the other two rows for reference):

| Champion | k | masher (random) | tier 4 (counter) | tier 4 (random) | masher (counter) |
|---|---|---|---|---|---|
| tidewater-champion-sallow | 0 | 1.00 | 1.00 | 1.00 | 1.00 |
| te-champion-hallin | 1 | 0.50 | 1.00 | 1.00 | 0.17 |
| starwell-champion | 2 | 0.67 | 1.00 | 1.00 | 1.00 |
| fjord-champion-ragna | 3 | 0.50 | 0.83 | 0.83 | 1.00 |
| canopy-champion | 4 | 0.00 | 0.33 | 0.33 | 0.00 |
| sky-shelf-champion-aurel | 5 | 0.00 | 1.00 | 0.67 | 0.00 |
| ic-champion-stahl | 6 | 0.17 | 1.00 | 0.83 | 0.17 |
| first-wilds-seren | 7 | 0.00 | 0.33 | 0.83 | 0.00 |

Projection with a synthetic plan core of 3 (the first three authored families as lead and win condition; a temporary patch, not committed):

| Champion | k | masher (random) | tier 4 (counter) | tier 4 (random) | masher (counter) |
|---|---|---|---|---|---|
| tidewater-champion-sallow | 0 | 1.00 | 1.00 | 1.00 | 1.00 |
| te-champion-hallin | 1 | 0.00 | 0.33 | 0.00 | 0.00 |
| starwell-champion | 2 | 0.67 | 1.00 | 0.67 | 0.83 |
| fjord-champion-ragna | 3 | 0.17 | 0.67 | 0.83 | 0.67 |
| canopy-champion | 4 | 0.00 | 0.17 | 0.33 | 0.00 |
| sky-shelf-champion-aurel | 5 | 0.00 | 0.50 | 0.67 | 0.00 |
| ic-champion-stahl | 6 | 0.00 | 0.83 | 0.67 | 0.00 |
| first-wilds-seren | 7 | 0.00 | 0.00 | 0.50 | 0.00 |

champion8's measurement (expert tier 3, 3 runs per region, seed 20261208) with the same synthetic plan: mean 0.792 with no plan (today), 0.667 with core 1, 0.750 with core 2, 0.708 with core 3. Core 3 stays inside 0.70–0.80 but at the edge. The synthetic plan also changes how the champion's AI plays, which is why core 1 differs from no plan. With 3 runs a region, ±0.1 between sizes is noise.

**The Tidewater champion stays at 1.00 for the masher even with the core.** Its whole team, ace included, sits low at k 0 (ace level 37, below its Council's 38–40, SKILL-AUDIT 3c). Keeping the core at full level cannot fix a low ace. Raising the champion's `relLevel` above the Council is region content (LEADERS-TIDEWATER).

When a region lands a champion plan, run `tests/sim/balance/champion8.test.ts`. If the mean leaves 0.70–0.80, lower `CHAMPION_PLAN_CORE_MAX` to 2, then 1, and report.

## Milestone 5: integrator batch from SKILL-AUDIT (route tier, plan tags, repetition, Master, switching)

API for region tracks:

- **Plan tags for non-boss trainers.** Route, hall, story, faction-grunt and entrant trainers may carry a light `plan` with only `archetype`, `lead`, `keyMoves` and `counter` (`PLAN_TAG_FIELDS`). The full plan stays for the `PLAN_BOSS_ROLES`: hall master, faction admin and leader, councillor, champion, rival. Tags work like plans: the builder slots the key moves and sends the lead first, and the AI plays them. `tests/sim/ai/plan-content.test.ts` checks every tagged trainer: ids, team, a key move in a kit at its band, tag fields only.
- **Route AI tier** (`ROUTE_AI_TIER_BONUS` = 1, `npcAiTierOf`): route-role trainers (including hall trainers) past a region's first leg (story position above 200) play one AI tier higher, from k 1 on. Not in the first region played (k 0), which keeps its gentle opener: the regions' own tests pin tier 1 there. Region tests that compare a built tier with the raw table should compare with `npcAiTierOf(trainer, ctx)`. I changed Sky Shelf's test to do so, with the same exact equality.
- **Repetition check** (`tests/sim/trainers/repetition.ts`, `repetition.test.ts`, `repetitionBaseline.ts`), in report mode with a ceiling like TOWNLIFE-CORE's:
  - It counts teams (2+ families, rivals excluded) that overlap another team in the same region by 50% or more (shared families ÷ the smaller team), and families fielded by more than 12 trainers in the game.
  - The counts may fall, never rise. **Lower your region's baseline as you fix teams.**
  - Baseline 2026-12-09: overlapping teams per region 65–83 (tidewater 70, terrace 67, starwell 74, fjord 72, canopy 65, sky-shelf 69, iron-capital 83, first-wilds 81). 33 families are above 12 trainers (most-used: hailcub 30, jotquoll 28, charlug 27).
- **Master escalates plans, not stats** (`MASTER_PLAN_CP_BONUS`, `masterHeldItem`). On Master, a trainer with a plan (or tag):
  - every member holds a distinct item (its type charm, else the first free held item);
  - the side starts with 2 more CP, one more Call (new additive `SideSetup.cpBonus` and `NpcTeam.cpBonus`, capped at the CP maximum);
  - the plan's key Calls are in its Call list;
  - its key moves are slotted even over an authored move list (still only moves the form has learned by its level).

  Levels match Hard (tested). No level factor above 1000‰ (fix 4b not done, per the approved policy). An unplanned trainer is unchanged on Master, so this only separates Hard and Master once bosses carry plans.

Measurements (`tests/sim/balance/skillGap.ts`, random team, 3 route trainers per region with story position above 200 and 2+ members, 24 trainers, 4 runs each, n = 96 per row):

| Route trainers | masher | tier 4 | tier 4, no switching |
|---|---|---|---|
| Before the tier rule, party 8 | 1.000 | 1.000 | 1.000 |
| After the tier rule, party 8 | 0.990 | 1.000 | 1.000 |
| Before, party 3 (sensitivity) | 0.698 | 0.844 | 0.833 |
| After, party 3 (sensitivity) | 0.677 | 0.833 | 0.823 |

**The tier rule does not make route battles need decisions.** A route team of 2–3 Kindrels against a party of 8 at equal level is won by anyone. Even with a party of 3 the rule moves the masher by 2 points (within noise). What would move it: fewer, stronger route trainers with plan tags (fix 1b), doubles or objective battles (1c), or teams the size of the player's party. That is content and design for the region tracks and the owner, not a shared-code change. (The "after" rows were measured with the rule also active at k 0. The 3 k 0 trainers were 1.00 either way.)

Switching (tier 4 against tier 4 with every switch by choice replaced by the masher's hit, `masterNoSwitch`; 5 starwell rivals at preChampionship plus one planned councillor per region, 6 runs each, n = 78 per row):

| | random team | counter team |
|---|---|---|
| tier 4 | 0.782 | 0.987 |
| tier 4, no switching | 0.756 | 0.962 |

Switching is worth about 2.5 points (noise about ±10). It is still worth almost nothing after the plans landed. Counter-picking the team is worth about 20 points. Report only. Making switching matter needs content (hazards and charge moves that reward it) or a rule change on the switch limits, which is the owner's call.

## Harness convention (integrator ruling, provisional, 2026-12-09)

Implemented in `tests/sim/balance/skillGap.ts`:

1. **Party size 8**, the game's party (v0.65; `SKILL_GAP_PARTY`). Halls allow up to 8 (`HALL_PARTY_MAX`), but only Kindrels caught in the hall's region, so for a **hall master** the player's families come from the trainer's own region (`regionFamilies(def.regionId)`). For everyone else they come from every region played so far.
2. **Two paired player teams per run:**
   - `random`: random families (a casual player). Rows `masher`, `master`, ...
   - `counter`: the 8 families of the same pool that score best against the trainer's built team by type (`counterFamilies`). Score: summed over the foe's members, the family's best type multiplier on that member minus that member's best multiplier on it. Types are the family's first stage below story position 400, else its last stage. Ties go to the family id. This heuristic ignores moves and stats. Rows `masher@counter`, `master@counter`, ...
   - With `compareWithoutPlan`, each row also gets a `:noPlan` twin (for example `master@counter:noPlan`). `teams: ['random']` or `['counter']` plays one team only.
3. **Targets** (`SKILL_GAP_TARGETS`): `masher` (random team) ≤ 0.25, and `master@counter` (tier 4, counter team) ≥ 0.70. The other rows are reported without targets.
4. **Hall 1 of each region** (`SKILL_GAP_TARGETS_HALL1`): `masher` ≤ 0.50, `master@counter` ≥ 0.80.
5. `meetsTargets(result, hall1)` checks both. The champion8 pins (tier 3, party 8, 0.70–0.80) stay a separate metric. Where a leader cannot meet both, champion8 wins and the region track reports the gap.

Example (seed 3, 6 runs, no plans yet):

| Trainer | masher | master | masher@counter | master@counter |
|---|---|---|---|---|
| tidewater-master-garrow (hall 1, k 0) | 1.00 | 1.00 | 1.00 | 1.00 |
| tidewater-master-pask (hall 3, k 2) | 0.00 | 0.33 | 0.83 | 1.00 |

Counter-picking by type is worth more than tier 4's play. At hall 3 a counter team lifts even the masher from 0.00 to 0.83. A region track whose leader should test play rather than preparation needs the plan to work against counter-picks too: coverage moves, or a second type on the team.

## Milestone 4: authored moves scale with level (LEADERS-TERRACE's request, taken)

Authored `TeamMemberTemplate.moves` are now a **priority list** (`npcMoves` in `src/engine/trainers/buildTeam.ts`), from kit tier 2 as before. The builder drops an authored move the form learns only above its level, or one its anatomy forbids, and keeps the rest in order. Moves outside the learnset, such as manual or coverage moves, stay. The level moveset refills the slots of the dropped ones; the list's length (at most 4) is kept, so list four moves to get four. One list therefore scales from k 0 to k 7: a level-8 Kindrel never carries a level-50 move, and at high k it still gets four strong moves. No trainer authored moves before this change, so no existing battle moves. Test: `tests/sim/trainers/authored-moves.test.ts`.

Recommended for a plan: list the weather move and the sweeper's set-up move first in `moves`, or leave `moves` unset and let `planKitMoves` slot the plan's key moves. With authored moves, `planKitMoves` is not applied: the authored list is the plan's choice.

## Milestone 1: contract and harness

Done:

- `TrainerPlan` contract (`src/contracts/trainer.ts`), optional field `TrainerDef.plan`. Additive: a trainer without a plan battles exactly as before.
- Plan-aware AI (`src/engine/ai/plan.ts`), read by every tier from 1 to 4 (tier 0, wild, ignores it).
- The plan reaches the AI in every place that builds a trainer agent: the slice game, endgame battles, the worker protocol (`AiSpec.plan`), the balance tools (`agent(..., plan)`) and the difficulty curve.
- Skill-gap harness (`tests/sim/balance/skillGap.ts`) and its tests.
- Plan behaviour tests (`tests/sim/ai/plan.test.ts`).

See milestone 2 below.

## Milestone 2 (this head): rivals, council, AI depth

Done:

- **Rival signature plans** (`content/story/rivalTeams.ts`, `RivalTeam.plans`), one per career stage: arrival, mid, preChampionship, championship. The story slots carry their stage's plan. Advanced-region story battles and championship or World Arena entrants carry the championship plan (`rivalStoryTrainerDef`, `careerTrainerDef`). Each rival's plan grows across the career:

  | Rival | arrival | mid | preChampionship | championship |
  |---|---|---|---|---|
  | Cassia | setup sweeper (torch kindles, never switches) | two setup sweepers | sun + tailwind weather | sun engine, dragon as second win condition, Focus |
  | Theo | speed control and stat drops | psychic terrain, pivots with Withdraw and Analyse | hazards + terrain | hazards, terrain and paralysis, Disrupt |
  | Nadia | speed control (sap) | pivot with Withdraw | rain behind a tailwind | rain, two sweepers, Recover |
  | Kasimir | stall wall | hazards, never switches | two hazards and a barrier | sand stall, Brace and Recover |
  | Rafe | Call-driven (Rally, Focus) | tailwind speed control | setup sweeper behind a wind | Call-driven engine, Disrupt |

- **High Council plans** (`content/story/councilPlans.ts`), attached in `regionPacks` (`withCouncilPlan`) unless a region track writes its own plan on the councillor. The four plans of a council are always different (tested). How they were made is in the file's header.
- **Team builder** (`src/engine/trainers/buildTeam.ts`), planned trainers only:
  - `planKitMoves`: a key move the member has learned by its level takes a status slot, then the weakest attack's slot, keeping 2 attacks. Attack, Special Attack and Speed raises go only to the win condition. Authored `moves` are never touched. Learnsets do not change.
  - `leadFirst`: the plan's `lead` goes out first, wherever the team lists it. Levels follow the listed order.
- **AI depth**: the agent remembers when its weather or terrain ends (`AgentMemory.fieldEnds`, from the public weather and terrain events) and renews the field on its last turn. A renewal is valued like setting the field when it is down. Offensive setup (Attack, Special Attack, Speed) is the win condition's; defensive raises suit any member of a stall team.
- **Validator** (`tests/sim/ai/plan-content.test.ts`), for every planned trainer in the region packs and every rival slot: every id exists; the lead and the win condition are on the team; a key move lands in some kit at the trainer's own band; the lead goes out first; every councillor has a plan; council plans are distinct.
- `compareWithoutPlan` now adds a `:noPlan` row for every persona.

Measured (skill-gap harness, starwell rival slots at k 2, preChampionship, 10 runs each, seed 11; 50 battles per row, so about ±0.07):

| Mean of the five rivals | with plan | without plan |
|---|---|---|
| masher | 0.14 | 0.26 |
| masher +5 levels | 0.36 | 0.40 |
| master (tier 4) | 0.64 | 0.66 |

The plans make the masher lose more while the tier-4 player wins about as often: the skill gap (master − masher) grows from 0.40 to 0.50. **Not met for rivals:** over-levelling helps the masher by +0.22 with plans against +0.14 without (the masher starts lower). This is a rival measurement, not a leader target. The region tracks own the leader targets.

High Council, the first councillor of each region (8 runs each, seed 11): masher 0.08 with or without plans, masher +5 0.22 either way, master 0.39. The council is already hard for every persona at the player's equal band position, so plans change little there. The council's job here is distinct play, which the validator pins. Balance of the council stage was not retuned.

The champion pins (`tests/sim/balance/champion8.test.ts`) pass unchanged. Champions are region content and carry no plan from this track.

Council plans:

| Councillor | Archetype | Lead | Win condition | Key moves | Switch rule |
|---|---|---|---|---|---|


## Milestone 3 (this head): protecting the win condition

- Brace (any Call with a damage-taken multiplier) aimed at the win condition is worth `BRACE_WINCON` (20) per unit of its knockout chance that turn. Expert and Master consider Brace in their Call variants. Smart's rule-based Calls do not include Brace, so Smart does not brace for the plan.
- No catalog move carries the ally guard (`guardAlly`), so a doubles plan protects its sweeper through Brace and the win condition's extra knockout weight. A doubles trainer that wants a guard move needs content first.

## Open items and notes for the integrator

- **Overlap with SKILL-AUDIT.** `claude/skill-audit` has its own measurement tools (`tools/skill-audit/`). This track's harness (`tests/sim/balance/skillGap.ts`) is the API the region tracks were told to use. If the two masher definitions differ, merging them is the integrator's call.
- **Leader targets.** The region tracks own the leader targets. A first-hall master at k 0 is cut to three low-level Kindrels on AI tier 1 (the first-leg easing), so the masher wins there (baseline 1.00). The masher target cannot hold for first halls without changing the approved first-leg easing, which is an owner decision.
- **Over-levelling target.** For the rivals, the masher's gain from +5 levels is larger with plans (+0.22 against +0.14). The plan lowers the masher's base rate more than its over-levelled rate. Sample: 50 battles per row.
- Not done: combo set-up turns (the AI already values key combos, but it does not plan a turn ahead to enable one), and a `doublesSynergy` pass beyond Coordinate and key combos.


## API for region tracks

### 1. Write a plan on the trainer

```ts
import type { TrainerDef } from '../../../../src/contracts/trainer';

const def: TrainerDef = {
  // ...the usual fields...
  team: {
    members: [
      // The plan's lead goes out first (the team builder moves it to the front).
      { familyId: 'drizzlet' as FamilyId, moves: ['rain-chant', 'spray-shot', 'undertow', 'tide-pull'] as MoveId[] },
      { familyId: 'surgefin' as FamilyId, moves: ['undertow', 'dark-scheme', 'spray-shot', 'current-ram'] as MoveId[] },
      // ...
    ],
  },
  plan: {
    archetype: 'weather',
    lead: 'drizzlet' as FamilyId,        // sent out first
    winCondition: ['surgefin' as FamilyId],
    keyMoves: ['rain-chant', 'dark-scheme'] as MoveId[], // most important first
    setupStages: 2,                      // stages the win condition gathers before it sweeps
    switchRule: 'preserveWinCondition',
    keyCalls: [],                        // Calls the plan spends CP on
    keyCombos: [],                       // combos the plan builds toward
    counter: 'Break the rain: switch in a Grass or Electric answer and remove the setter first.',
  },
};
```

The family and move ids above are placeholders for the shape. Use your own region's families. A key move only does something if the member knows it. Two ways to get it into the kit:

- Leave `moves` unset: the team builder slots each key move the member has learned by its level (`planKitMoves`). This is the easiest route and adapts to every k.
- Pin `moves`: authored moves apply only from kit tier 2 (`KIT_UNLOCK.authoredMoves`). Below that the builder's own kit is used, plus the slotted key moves. Pinned moves must be in the form's learnset (learnsets do not change).

`tests/sim/ai/plan-content.test.ts` checks every planned trainer in the region packs automatically: ids, lead and win condition on the team, at least one key move in a kit at the trainer's own band.

Fields:

| Field | Meaning |
|---|---|
| `archetype` | `weather`, `terrain`, `hazards`, `setupSweeper`, `stall`, `doublesSynergy`, `speedControl`, `pivot`, `callDriven`, `combo`. Nudges the AI profile (`PLAN_PROFILE`). |
| `lead` | The setter or opener's family. The team builder sends it out first wherever the team lists it (levels follow the listed order). The AI values the lead's key move more on turns 1 and 2. |
| `winCondition` | The families the plan wins with. Only they set up. Their knockout counts extra. They are held back as replacements while the player's front is healthy and come in to clean up once it is at or below 50%. |
| `keyMoves` | Weather and terrain setters (used when the field is down, never again while it is up), hazards (`shard-scatter`, `thread-trap`, `jagged-ground`: laid while the foe has Kindrels still to come in, never twice), screens and wind (`favouring-wind`, `lumen-ward`, `crystal-ward`, `bulwark-plating`), setup (`dark-scheme`, `battle-cry`, `swarm-signal` and others: the win condition uses them while safe, up to `setupStages`, and then attacks), status and stage drops (speed control: `tide-pull`, `sticky-sap`, `quicksand-trap`), healing (below 60% HP). |
| `setupStages` | Default 2. |
| `switchRule` | `stay` (never by choice), `threatened` (default, today's gate), `preserveWinCondition` (pull a hurt, threatened win condition out), `pivot` (prefer switching, Withdraw where the side has it). No rule loosens the v0.64 switch gate. |
| `keyCalls`, `keyCombos` | Repay 75% of a key Call's CP worth, and add a bonus for a key combo. The Call overuse brake still applies. |
| `counter` | One sentence: what the hall's trial teaches. Documentation only. |

How each tier reads the plan:

- **Basic (tier 1)** opens with its first affordable key move whose field is down, or sets up its win condition while it is above 70% HP and under target. Otherwise it plays as before.
- **Smart, Expert and Master (tiers 2 to 4)** add the plan term (`planBonus`) to every payoff the search scores, use plan-aware replacements, and use the profile with the archetype's nudge.

The tuning numbers are in `PLAN_VALUE` and `PLAN_PROFILE`, in the payoff's HP-per-cent units (a knockout is worth 30 more than its HP). Confidence in them is low. Measure with the harness before asking for changes.

### 2. Measure the skill gap

```ts
import { describe, expect, it } from 'vitest';
import { overLevelGain, rateOf, renderSkillGap, SKILL_GAP_TARGETS, skillGap } from '../balance/skillGap';

it('hall 3 is won by understanding, not by levels', () => {
  const r = skillGap({ def: MY_HALL_MASTER, k: 2, runs: 6, seed: 20261209, compareWithoutPlan: true });
  console.log(renderSkillGap(MY_HALL_MASTER, r));
  expect(r.errors).toEqual([]);
  expect(rateOf(r, 'masher')).toBeLessThanOrEqual(SKILL_GAP_TARGETS.masherMax);   // ≤ 0.25
  expect(rateOf(r, 'master')).toBeGreaterThanOrEqual(SKILL_GAP_TARGETS.masterMin); // ≥ 0.70
  const gain = overLevelGain(r);
  expect(gain.withPlan).toBeLessThanOrEqual(gain.withoutPlan ?? 1);
}, 300_000);
```

`skillGap(options)`:

| Option | Default | Meaning |
|---|---|---|
| `def` | required | The authored `TrainerDef`. |
| `k` | required | Completed regions when its region was entered. This picks the band. |
| `runs`, `seed` | required | Battles per persona, and the seed. Each run is one player team and one trainer team, shared by every persona (paired). |
| `players` | all four | `masher`, `masherOver`, `smart` (tier 2), `master` (tier 4). |
| `overLevel` | 5 | Levels added to every member of the masher's team for `masherOver`. |
| `compareWithoutPlan` | false | Adds a `<persona>:noPlan` row for every persona played (`masher:noPlan`, `master:noPlan`, ...): the same battles against the trainer with its plan removed. |
| `masher` | `'strongest'` | `'first'` picks the first affordable damaging move (the naive player's rule). |
| `playerSize` | 6 | The player's team size. |
| `playerPos` | the trainer's top band position | The player's band position. |
| `difficulty` | `'normal'` | The trainer team's difficulty. |

The player team uses random families of the regions played so far, built like the difficulty curve's player (`npcTeam`, role `story`, uncut), at the trainer's band position. The masher never switches and uses no items, Calls or combos. The smart personas carry the side's Calls and one heal item, like every balance battle.

Owner targets for leaders: the masher wins at most 25%, tier 4 wins at least 70%, and over-levelling by 5 helps the masher less with the plan than without it (`overLevelGain`).

Cost: measured in this track's container, about 0.1 to 0.3 s per battle (later regions and tier 4 cost more). Six runs of all rows with `compareWithoutPlan` is 36 battles, about 5 to 15 s. Keep CI cases under the default timeout, or give the case an explicit timeout as above. Never loosen an assertion.

Baseline, no plans yet (seed 1, 6 runs, k 2, this harness):

| Trainer | masher | masher +5 | smart | master |
|---|---|---|---|---|
| tidewater-master-pask (hall 3) | 0.17 | 0.33 | 0.50 | 0.33 |
| tidewater-master-wickett (hall 6) | 0.50 | 0.67 | 0.83 | 1.00 |
| tidewater-champion-sallow | 0.17 | 0.33 | 0.50 | 0.67 |

These six-run numbers are noisy. Use them only for direction.

## Not done / limits

- Doubles synergy relies on the existing guard-ally and Coordinate logic plus `keyCombos`. There is no ally-specific protection of the win condition yet.
