# Track DIFFICULTY: status

Owner decision v0.76 (GDD §20, 2026-12-09): what separates Hard and Master from Normal. This track builds the engine side. Base: `claude/integ-w38` @ fe824db7, merged with `claude/integ-w38` @ 38ed3dc0 (the integrator's contract 4a7f31c5: `difficulties` on trainers and team members, and the Canopy and Sky Shelf staged content). Branch: `claude/difficulty`.

**Brief update (integrator, 2026-12-09).** The authoring fields are the contract's `difficulties?: Difficulty[]` on `TrainerDef` and on `TeamMemberTemplate` (absent: every difficulty). This track's first draft had its own member fields (`from`, `hardAlt`); they were removed in favour of the contract before anything else used them.

**Casual and Normal do not change.** `tests/sim/difficulty/casual-normal.test.ts` builds every trainer in the game database (711 on the base) on Casual and Normal at k 0, its region's k and k 8 and compares each built team with a digest recorded on the base before any v0.76 change (`tests/fixtures/difficulty/casual-normal.json`). A trainer is compared on each difficulty whose view of its definition (`defView`: the members fielded there, without the `difficulties` fields) is unchanged, so Hard and Master content staged on a trainer keeps it comparable. All 711 match. Only a trainer a region track edits for Casual or Normal stops being compared (it is counted).

## What was built

| Brief item | Where | What Hard and Master get |
|---|---|---|
| 1. Levels | `src/engine/scaling/level.ts` | `DIFFICULTY_LEVEL_FACTOR` hard 1050, master 1100 (Casual, Normal 1000). Comments and the two tests that pinned "Hard and Master never raise levels" are updated (`tests/sim/trainers/scaling.test.ts`, `master-plan.test.ts`, and Canopy's `trainers.test.ts`). |
| 2. Stronger Kindrels | `src/engine/scaling/stage.ts`, `src/engine/trainers/buildTeam.ts` | Default rule: non-plan members more evolved (Hard +1 stage at most, Master the most the level allows; stage 2 from level 15, stage 3 from 25), only into the region's catalog and, with authored moves, only into a form that still learns them. Authored alternates: two members with complementary `difficulties` (below). Plan members stay as authored and must be fielded on every difficulty. |
| 3. Stronger moves | `src/engine/scaling/kit.ts`, `buildTeam.ts` | Kit unlock `trainedAhead`: the next 1 (Hard) or 2 (Master) attacks of the form's own learnset above its level, each replacing a weaker non-key attack. |
| 4. Expertise and talents | `src/engine/scaling/tables.ts`, `buildTeam.ts` | Type Expertise +5% (Hard) / +10% (Master) before the 30% cap; talent points: half the level's points (Hard), all of them (Master), auto-allocated like a player's. |
| 5. Bigger early masters | `src/engine/halls/halls.ts`, `src/game/campaign/regions.ts` | `hallMasterTeamSize(position, region or tier, difficulty)`: Hard 6, 6, 6, 6, 8, 8; Master 8; advanced 8. The game, the XP models and the balance tools pass `teamSize` (`teamSizeDeps`). |
| 6. Difficulty-only trainers | `src/contracts/trainer.ts`, `src/game/campaign/{difficultyFlags,trainers}.ts`, `src/game/slice/game.ts`, `tools/balance/{xpflow,naive}.ts` | `TrainerDef.difficulties`: hidden in the world on other difficulties, counted by the XP and naive-player models, the repetition and no-grind checks only on their difficulties. |

## Item 3: did the kit tier give stronger moves? No, before v0.76

The kit tier already rises with difficulty (`DIFFICULTY_KIT` Hard +1, Master +2). What it unlocks for moves:
- kit 2: authored move lists (Normal hall masters already have kit ≥ 2 everywhere);
- kit 3: one move from the form's `npcExtras`. **No form has `npcExtras`** (0 of 874), so this adds nothing;
- kit 4 and up: Calls, combos, held items, synergy, not moves. Normal itself reaches kit 9 late in the game, so a higher tier cannot unlock anything Normal lacks.

Measured on every region trainer at its region's k (`tests/sim/difficulty/moves.ts`), against Normal:

| | Trainers with any move changed | Members whose best attack is stronger | Mean best attack ÷ Normal's |
|---|---|---|---|
| Hard, base (integ-w38) | 11 of 708 | 1 of 2,244 | 1.0006 |
| Master, base | 55 of 708 (Master's plan key moves) | 2 of 2,244 | 1.0009 |
| Hard, v0.76 | 683 of 708 | 817 of 2,244 | 1.088 |
| Master, v0.76 | 706 of 708 | 1,393 of 2,244 | 1.157 |

So the moves did not visibly get stronger. The fix extends the kit unlocks with `trainedAhead` (tier 1; count = the kit's difficulty part, so 0 on Casual and Normal): learnsets run to level 460 with a new, usually stronger move every few levels, so the next one or two entries are the natural "more powerful moves" without new moves and without learnset changes. The v0.76 rows combine trained-ahead moves, evolved forms and the level raise. `tests/sim/difficulty/v076.test.ts` pins Hard above 1.05×, Master at least 0.03 above Hard, and 80% of trainers changed on Hard.

## Item 4: Expertise and talents

- **The player's Expertise** (GDD §11, R04 as amended by v0.51): type expertise only, stored as 0–100 points per opposing type (`src/contracts/expertise.ts`, 100 points = +30% on attack and defence stats against that type; HP, speed, accuracy and criticals excluded), earned in active combat (`src/engine/progression/expertise`), applied in damage as `(1 + expertiseA)` and `(1 + expertiseD)` (`src/engine/battle/core/damage.ts`).
- **NPCs use it.** `buildNpcTeam` seeds every fielded member with `npcExpertisePoints(role, k)` against the team's threats (attacking types at least 2× against some member): role base 0–15% + 2.5% per completed region, capped at 30% (`ROLE_SCALING`, trainers-competition draft §3.1). Rivals use their career expertise instead (`engine/rivals/career.ts`), so the difficulty allowance does not reach rivals.
- **v0.76 allowance**: `DIFFICULTY_EXPERTISE_TENTHS` casual 0, normal 0, hard 50 (+5%), master 100 (+10%), added before the cap. Why: §11's RISK note prices an expertise edge e at (1 + e)² in damage exchange, so +5% ≈ 1.10× and +10% ≈ 1.21× in the NPC's favour against the types it fears: the same order as the level raise of that difficulty, and well under a full 30% edge (1.69×). Route trainers, which have none on Normal at k 0, get the allowance alone; a champion near the cap gains little.
- **Talent points**: a Kindrel has as many points as its level. On Casual and Normal an NPC spends them only on authored talents (few members have any, so most NPC Kindrels own none). `DIFFICULTY_TALENT_SHARE` hard 500‰, master 1000‰: on Hard each member also spends half its level's points along its form's first talent path by the player's own auto-allocation and allowance (one capstone, two tier-4 nodes); on Master all of them, a build equal to a fully allocated player Kindrel and never more.
- No IVs or EVs exist; none were added.

## Authoring fields (for region tracks)

All optional; content without them builds exactly as before on every difficulty. They are the integrator's contract (`src/contracts/trainer.ts`, 4a7f31c5).

- **`TeamMemberTemplate.difficulties`**: the member is fielded only on the listed difficulties.
  - *Bigger early masters*: a standard-region master authored with 3 (halls 1–2) adds 3 members with `['hard', 'master']` (6 on Hard) and 2 with `['master']` (8 on Master); a master with 6 (halls 3–4) adds 2 with `['master']`. **List them after the members every difficulty fields**, so the Casual and Normal members keep their places in the level spread (levels follow the order of the members fielded on that difficulty).
  - *A stronger alternate*: two members with complementary lists, `['casual', 'normal']` and `['hard', 'master']`, **listed next to each other**, so the alternate takes the slot's place in the level spread. Never on a plan member (the plan's lead, a win condition, or a member whose authored moves carry a plan key move): `tests/sim/difficulty/v076.test.ts` checks that every plan member is fielded on every difficulty its trainer exists on.
  - Added members and alternates must fit the plan and the hall's type and pass the repetition check on every difficulty (`tests/sim/trainers/repetition.test.ts` now runs on all four).
- **`TrainerDef.difficulties`**: the trainer exists only there (normally `['hard', 'master']` or `['master']`). Place it as its own NPC (no `npcId`); it may not master a hall. On Master the same trainer's levels are ×1100 instead of ×1050, so one trainer with `['hard', 'master']` serves both.
- The automatic stage rule applies on top of the authored team: a non-plan member's form may evolve on Hard and Master. An authored member with moves evolves only into a form that still learns them by its level.
- Helpers: `teamOnDifficulty(t, d)` (the members fielded on d), `trainersOn(pack, d)`, `hallMasterSizeOf(id, d)`, `teamSizeDeps(id, d)`.
- Region tests that compare `HallDef.leaderTeamSize` with `team.members.length` must compare with `teamOnDifficulty(master, 'normal').length` once Hard and Master members are added. A test that builds a Hard team at Normal levels must strip the members' `difficulties` first (done for Sky Shelf's `difficulty.test.ts`, whose `onHard` built it that way).

## Pins (region tracks remove their own)

- `tests/sim/trainers/hall-master-ladder.test.ts`, `PINNED_BY_DIFFICULTY`: on Hard and Master, Tidewater, Terrace, Starwell, Fjord and Canopy (their halls 1–4 lack the `from` members). The three advanced regions already field eight and pass. Casual and Normal: none.
- `tests/sim/no-grind/no-grind.test.ts`, `MISSES` (22 cases, `it.fails`):
  - Hard natural (arrival with two incidental wild battles under ace − 4): Fjord, Canopy, Sky Shelf, Iron Capital, First Wilds; and **Terrace over the Solid limit** at Saltstair (natural 76, limit 75: the raised trainer levels pay more XP; this one needs no extra content, it needs Terrace's last hall looked at on Hard);
  - Hard content-only: Fjord, Canopy, Sky Shelf, Iron Capital, First Wilds;
  - Master natural: Fjord, Canopy, Sky Shelf, Iron Capital, First Wilds;
  - Master content-only: Starwell, Fjord, Canopy, Sky Shelf, Iron Capital, First Wilds.
- The repetition check now runs on all four difficulties against the same baseline (it passes on all four today).

## Brief for the region tracks: Hard and Master content-only shortfall

`tools/balance/xpflow.ts` (`contentOnlyCampaign(2026_12_09, difficulty)`; no optional wild battles, each walking habitat's first catch kept), with the raised levels. For each hall short of the raised ace − 4: the levels missing, and `contentShortfall`'s count of trainer battles of the brief's shape (`BRIEF_TRAINER_SIZE` = 3 Kindrels at the floor level, won with the top member active) fought before the hall. The count is cumulative from the region's start (an earlier hall's extra trainers count toward later ones), so "new trainers to place before this hall" is that count minus the largest count of an earlier hall. "At level" is the built level on that difficulty: author the trainers with `difficulties: ['hard', 'master']` and a `relLevel` that builds to the Hard level, then add Master-only ones (`['master']`) for the difference. Caveat: the standard regions' Hard and Master masters still field their Normal sizes (pinned above); when they gain their `from` members, their battles pay a little more XP and these counts can only fall.

Regions not listed are not short on that difficulty (Tidewater and Terrace on both; Starwell on Hard).

### Hard

| k | Region | Hall | Ace (Normal → Hard) | Content-only arrival | Floor (ace − 4) | Levels short | Trainer battles needed before this hall (cumulative in region) | New trainers to place before this hall | At level |
|---|---|---|---|---|---|---|---|---|---|
| 3 | fjord | harrow-hall | 111 → 117 | 109 | 113 | 4 | 5 | 5 | 113 |
| 3 | fjord | pinecrest-hall | 118 → 124 | 117 | 120 | 3 | 4 | 0 | 120 |
| 4 | canopy | canopy-rootfall | 153 → 161 | 153 | 157 | 4 | 5 | 5 | 157 |
| 4 | canopy | canopy-pyramid | 160 → 168 | 162 | 164 | 2 | 3 | 0 | 164 |
| 4 | canopy | canopy-highbough | 165 → 173 | 165 | 169 | 4 | 5 | 0 | 169 |
| 4 | canopy | canopy-reefmouth | 170 → 179 | 174 | 175 | 1 | 1 | 0 | 175 |
| 5 | sky-shelf | starstone-hall | 206 → 216 | 202 | 212 | 10 | 12 | 12 | 212 |
| 5 | sky-shelf | updraft-hall | 216 → 227 | 217 | 223 | 6 | 7 | 0 | 223 |
| 5 | sky-shelf | mindforge-hall | 228 → 239 | 228 | 235 | 7 | 9 | 0 | 235 |
| 5 | sky-shelf | twinstep-hall | 239 → 251 | 245 | 247 | 2 | 2 | 0 | 247 |
| 5 | sky-shelf | wyrmrest-hall | 249 → 261 | 256 | 257 | 1 | 1 | 0 | 257 |
| 6 | iron-capital | iron-capital-metal | 270 → 284 | 268 | 280 | 12 | 16 | 16 | 280 |
| 6 | iron-capital | iron-capital-electric | 275 → 289 | 277 | 285 | 8 | 10 | 0 | 285 |
| 6 | iron-capital | iron-capital-poison | 282 → 296 | 285 | 292 | 7 | 9 | 0 | 292 |
| 6 | iron-capital | iron-capital-fighting | 286 → 300 | 292 | 296 | 4 | 5 | 0 | 296 |
| 6 | iron-capital | iron-capital-dark | 292 → 307 | 300 | 303 | 3 | 4 | 0 | 303 |
| 6 | iron-capital | iron-capital-doubles | 298 → 313 | 308 | 309 | 1 | 2 | 0 | 309 |
| 6 | iron-capital | iron-capital-fire | 304 → 319 | 313 | 315 | 2 | 3 | 0 | 315 |
| 7 | first-wilds | first-wilds-emberroot | 326 → 342 | 330 | 338 | 8 | 10 | 10 | 338 |
| 7 | first-wilds | first-wilds-stonecircle | 335 → 352 | 341 | 348 | 7 | 9 | 0 | 348 |
| 7 | first-wilds | first-wilds-mirror-lake | 344 → 361 | 356 | 357 | 1 | 1 | 0 | 357 |

Total new Hard trainers per region (the largest cumulative count): fjord 5, canopy 5, sky-shelf 12, iron-capital 16, first-wilds 10; 48 in all.

### Master

| k | Region | Hall | Ace (Normal → Master) | Content-only arrival | Floor (ace − 4) | Levels short | Trainer battles needed before this hall (cumulative in region) | New trainers to place before this hall | At level |
|---|---|---|---|---|---|---|---|---|---|
| 2 | starwell | starwell-canyonmouth | 75 → 83 | 78 | 79 | 1 | 2 | 2 | 79 |
| 3 | fjord | harrow-hall | 111 → 122 | 109 | 118 | 9 | 11 | 11 | 118 |
| 3 | fjord | pinecrest-hall | 118 → 130 | 117 | 126 | 9 | 11 | 0 | 126 |
| 3 | fjord | windroost-hall | 125 → 138 | 129 | 134 | 5 | 6 | 0 | 134 |
| 3 | fjord | beaconholm-hall | 131 → 144 | 137 | 140 | 3 | 3 | 0 | 140 |
| 4 | canopy | canopy-rootfall | 153 → 168 | 154 | 164 | 10 | 12 | 12 | 164 |
| 4 | canopy | canopy-pyramid | 160 → 176 | 164 | 172 | 8 | 10 | 0 | 172 |
| 4 | canopy | canopy-highbough | 165 → 182 | 168 | 178 | 10 | 12 | 0 | 178 |
| 4 | canopy | canopy-reefmouth | 170 → 187 | 178 | 183 | 5 | 6 | 0 | 183 |
| 4 | canopy | canopy-sinkward | 178 → 196 | 190 | 192 | 2 | 2 | 0 | 192 |
| 4 | canopy | canopy-caldera | 190 → 209 | 204 | 205 | 1 | 1 | 0 | 205 |
| 5 | sky-shelf | starstone-hall | 206 → 227 | 202 | 223 | 21 | 24 | 24 | 223 |
| 5 | sky-shelf | updraft-hall | 216 → 238 | 220 | 234 | 14 | 18 | 0 | 234 |
| 5 | sky-shelf | mindforge-hall | 228 → 251 | 232 | 247 | 15 | 19 | 0 | 247 |
| 5 | sky-shelf | twinstep-hall | 239 → 263 | 250 | 259 | 9 | 12 | 0 | 259 |
| 5 | sky-shelf | wyrmrest-hall | 249 → 274 | 262 | 270 | 8 | 11 | 0 | 270 |
| 6 | iron-capital | iron-capital-metal | 270 → 297 | 270 | 293 | 23 | 28 | 28 | 293 |
| 6 | iron-capital | iron-capital-electric | 275 → 303 | 281 | 299 | 18 | 22 | 0 | 299 |
| 6 | iron-capital | iron-capital-poison | 282 → 310 | 290 | 306 | 16 | 20 | 0 | 306 |
| 6 | iron-capital | iron-capital-fighting | 286 → 315 | 297 | 311 | 14 | 17 | 0 | 311 |
| 6 | iron-capital | iron-capital-dark | 292 → 321 | 305 | 317 | 12 | 15 | 0 | 317 |
| 6 | iron-capital | iron-capital-doubles | 298 → 328 | 314 | 324 | 10 | 13 | 0 | 324 |
| 6 | iron-capital | iron-capital-fire | 304 → 334 | 319 | 330 | 11 | 13 | 0 | 330 |
| 7 | first-wilds | first-wilds-emberroot | 326 → 359 | 331 | 355 | 24 | 29 | 29 | 355 |
| 7 | first-wilds | first-wilds-stonecircle | 335 → 369 | 343 | 365 | 22 | 27 | 0 | 365 |
| 7 | first-wilds | first-wilds-mirror-lake | 344 → 378 | 360 | 374 | 14 | 18 | 0 | 374 |
| 7 | first-wilds | first-wilds-reedmouth | 353 → 388 | 372 | 384 | 12 | 16 | 0 | 384 |
| 7 | first-wilds | first-wilds-rootgather | 363 → 399 | 384 | 395 | 11 | 14 | 0 | 395 |

Total new Master trainers per region (the largest cumulative count): starwell 2, fjord 11, canopy 12, sky-shelf 24, iron-capital 28, first-wilds 29; 106 in all.

## Verification

- `npm run check` on the merged branch (87d80da0): typecheck, lint, layers, purity and name scan pass; tests 360 files, 5,901 passed, 78 expected failures (`it.fails` pins, this track's and earlier ones), 14 skipped, 0 failed.
- The shortfall table above was recomputed on the merged content and is identical (94 Hard and Master halls).
- Not run here: the Playwright browser tests (`npm run e2e`, not part of `npm run check`). The world change only adds a `when` to difficulty-only trainers' NPCs, and none are loaded into a region pack yet.
