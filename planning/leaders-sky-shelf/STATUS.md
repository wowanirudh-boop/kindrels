# LEADERS-sky-shelf: status

Branch `claude/leaders-sky-shelf`, on `main` 9e8795e plus `claude/leaders-core` (1247345, merged in
because this track uses its `TrainerPlan` contract and skill-gap harness). Plan: [PLAN.md](PLAN.md).

## Done

- **Nine plans, all distinct** (LEADERS-CORE's `PlanArchetype`), written as `TrainerDef.plan` with
  authored kits (moves the forms already learn at k = 5, held items, AI profile, lead order):

  | Leader | Plan | Lead | Team |
  |---|---|---|---|
  | Orla (Starstone, hall 1) | weather (Starfall Rite) | Tektibun | 5, astra |
  | Ilka (Updraft, hall 2) | speedControl (Favouring Wind ×4 users) | Rushpip | 5, air |
  | Aldo (Mindforge, hall 3) | setupSweeper (Bulwark screen, then Calm Focus Humseer) | Pangroll | 4 |
  | Marit (Twinstep, hall 4, doubles) | combo (rain caller, paralysis, water pair, Coordinate) | Plasmeda | 4 |
  | Wyn (Wyrmrest, hall 5) | pivot (metal dragon takes the hit, `switchRule: pivot`) | Lindhelm | 4 |
  | Liesl (provost) | stall (sleep, venom, heals) | Prowlasp | 4 |
  | Strand (Ascendancy head) | callDriven (Brace, Disrupt, Focus) | Ponderlet | 4 |
  | Brask (Dominion captain, doubles) | doublesSynergy (Storm Call, screens, Coordinate) | Rimspark | 6 |
  | Aurel (champion) | hazards (Shard Scatter, jagged ground, pivot) | Rockpika | 6 |

- **Hall juniors build up to the plan**: in each hall the first junior carries the setter, the
  second the users, the third the full loop (`trainers/halls.ts`).
- **Hall trials** (`world/hall-trials.ts`, partners in `trainers/trials.ts`): a guide inside each
  hall door gives the lesson, asks one question about the counter (a wrong answer is explained),
  then offers a mini-battle against the plan in miniature; a win sets `trial-<hall>-passed` and
  gives an item that helps with the counter. Optional: nobody is locked out of a hall. Hooked into
  the region loader by one re-export line in `world/scripts.ts`; one NPC object added to each of
  the five hall areas.
- **Tests**: `tests/sim/regions/sky-shelf/leaders.test.ts` (plans present and distinct, kits
  learned at level, items held, trials placed and registered, partners below their hall),
  `skill-gap.test.ts` (owner targets, CI-sized), `tests/e2e/world/sky-shelf-trials.spec.ts`
  (talk to the Starstone guide, wrong answer explained, all three projects).

## Champion unpinned for the masher (owner decision GDD v0.77; integ-w39 f6bdb6f3)

v0.77 raised the 79 final forms at 469–499 to 500–549 (+36 each, same shape). Nothing in Sky
Shelf's data changed. After the change, the masher with a random party of 8 beats Aurel 0.167 at
the test's seed (target ≤ 0.25; was 0.33). The harness is deterministic, so the pinned case passes
on every run. To check it is not luck, I ran 12 seeds of 30 battles each:

| Seed | 20261209 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 20261210 | 777 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Masher win rate | 0.17 | 0.10 | 0.13 | **0.27** | 0.23 | 0.13 | 0.10 | **0.27** | 0.20 | 0.20 | 0.25 | 0.20 |

Pooled over the 360 battles: 0.19, under the target. A single 30-battle seed exceeds it about one
time in six (seeds 3 and 7). Aurel is now a plain `it` in `skill-gap.test.ts`. Liesl, Strand and
Brask stay pinned (structural: a party of 8 against 4–6), as do the hall masters' tier-4 and
curve-expert misses. No target, cap or stat changed.

## Hard and Master content live (DIFFICULTY milestone 1; merged integ-w38 c072c45e)

The staged content below is now fielded: `trainers/index.ts` re-exports `difficulty.ts`, the
leaders' teams go through `withDifficultyAlternates`, and the Hard/Master trainers and their tiles
are appended to the region's trainers and placements. Casual and Normal teams are unchanged.

- **Alternates** sit directly after the slot they replace (tagged Casual/Normal → Hard/Master),
  never on a plan member: Orla ×2, Ilka ×2, Marit, Strand. **Aurel's alternate was dropped**: the
  shared champion-of-eight fill (`championOfEight`, CHAMP) and `championTeam.test.ts` count team
  entries, not slots, so an in-place alternate leaves the champion at seven. Aurel's Master game is
  the adaptive profile, as before. If CHAMP counts slots per difficulty later, it can come back.
- **Hard/Master trainers: 26** (14 Hard and Master, 12 Master-only), all under their hall's band.
  Nine Hard and Master and twelve Master-only stand before Starstone; the other five are the
  hand-authored Maelis, Sigrun, Tamsen, Ingram and Oriel. Six of the Master-only ones field a single
  Kindrel (Peatsnail, Puddlop, Plushid, Pinnabud, Phosella, Uplume: each at 4 or fewer trainers on
  Master). A one-family team is outside the overlap rule, and no three-family team fits the pool.
- **Integrator fix (integ-w38 d25e77b7, Master counts with every region's v0.76 content):**
  Fifecada 15, Revclick, Roastork, Rungkin and Usnipede 13 (cap 12). A swap of any single member
  created a new overlap, so I removed Pell, Linnet and Stellan (Fifecada ×3, Rungkin) and Ilsabet
  (Revclick, Usnipede), and swapped Morwen's Roastork for Rootbarrow. Those removals left Master
  Starstone at 221 against a floor of 223. The six single-Kindrel trainers bring it back to 223,
  exactly on the floor.
- **Family caps across regions.** Other regions' staged tests count their own content on top of
  Sky Shelf's live content, and Tidewater's check counts every trainer and raw team entry on any
  difficulty, not per difficulty. My first picks pushed them over: Aurapuff (First Wilds), Newtflick
  (Fjord), Cowlwhip (Canopy), and Elmsprig, Usnipede, Cuspecter, Eavehang and Tombcarp (Tidewater). I
  fixed this by swapping members for Sky Shelf exclusives or low-use families and by removing five
  generated or authored trainers (Bertil, Cadell, Rhea, Tova and Vesna). For each, a search over
  every catalog family and trio found no team that avoided both a new overlap and a family over its
  cap. With Sky Shelf live, Tidewater's check shows only Aurapuff and Ridgetusk, the same as without
  it. Sky Shelf overlap is 68 on Casual, Normal and Hard and **69 on Master** (baseline 69): one
  Master-only trainer (Orlamay) overlaps a pair that was already flagged, which was the only way left
  to lower Cowlwhip. The Sky Shelf family pool is effectively used up. Any further trainer needs a
  decision on a cap or baseline, and that decision is not mine to take.
- **Arrivals** (`tools/balance/xpflow`, seed 20261209; content-only / natural, against the master's
  ace on that difficulty; every hall Masterful on the natural run):

  | Hall | Hard | Master |
  |---|---|---|
  | Starstone | 213 / 218, ace 216 | 223 / 229, ace 227 |
  | Updraft | 227 / 233, ace 227 | 237 / 245, ace 238 |
  | Mindforge | 237 / 245, ace 239 | 248 / 256, ace 251 |
  | Twinstep | 254 / 263, ace 251 | 265 / 274, ace 263 |
  | Wyrmrest | 265 / 274, ace 261 | 277 / 286, ace 274 |

  Sky Shelf's four entries are removed from `MISSES` in `tests/sim/no-grind/no-grind.test.ts`; its
  Hard and Master natural and content-only cases pass. No XP rate changed.
- **Shared test edits** (minimal): `hall-master-ladder.test.ts` reads the Normal team
  (`teamOnDifficulty`) for sizes and levels; region tests read `teamOnDifficulty` / `leaderTeamSize`.
- **Not mine, still red on `tests/sim`** (red on the merged base before this change): Iron Capital's
  v0.76 plan-member check and three Iron Capital trainer tests, Terrace's Asterfist cap (Hard), and
  Tidewater's Aurapuff and Ridgetusk caps.

## Hard and Master content (owner decision GDD v0.76; integ-w38 4a7f31c5) — staged (superseded)

**Staged, not fielded.** The `difficulties` fields are in the contract, but on integ-w38 nothing
reads them: the team builder, the region loader and the harness field every member and trainer on
every difficulty. Writing the alternates and Hard-only trainers into the live data would therefore
change Casual and Normal (a ninth member on each master, extra trainers fought on Normal). So the
content lives in `content/regions/sky-shelf/trainers/difficulty.ts`, which `trainers/index.ts` does
**not** re-export (the region loader walks every exported value and takes any trainer it finds).
`tests/sim/regions/sky-shelf/difficulty.test.ts` imports it directly and holds it to the live rules.
When DIFFICULTY's milestone 1 lands: apply `withDifficultyAlternates` to the leaders' teams, add
`SKY_SHELF_HARD_ROUTE_DEFS` and `SKY_SHELF_HARD_ROUTE_SPOTS` to the trainers and placements, re-export
the module, run DIFFICULTY's per-difficulty size and content-only checks, adjust the trainer count to
its table, and unpin. Casual and Normal are unchanged today (checked).

**1. Stronger alternates** (authored member → Casual/Normal, alternate → Hard/Master; same team size):

| Leader | Casual/Normal member | Hard/Master alternate |
|---|---|---|
| Orla | Hailcub (stage 1, BST 314) | Rockpika (single stage, 499) |
| Orla | Heedkit (321) | Rimspark (518) |
| Ilka | Peachflit (348) | Lindhelm (494), a second Favouring Wind caller |
| Ilka | Folihop (366) | Rimspark (518), Jolt Dash priority |
| Marit | Pyrepray (500) | Rimspark (518), electric storm partner |
| Strand (faction leader) | Pebblume (astra-light caster) | Pendusk (forced-evolution dark brawler) |
| Aurel (champion) | Purlgob (healer) | Lazepup (521) |

- **No stronger alternate: Aldo and Wyn.** Every stronger psychic, metal or dragon family in the
  catalog is either already on their eight, at its game-wide cap (Rivglim, Lockantler, Jagscale,
  Twillow), or legendary (Prismoth, Pewtalon, Promontyr). Their plan members stay; their Hard teams
  differ only by the engine's level rise.
- Liesl and Brask (faction admins) were not given alternates; the brief names one faction boss, Strand.

**3. Hard- and Master-only route trainers** (`difficulties: ['hard', 'master']`, three Kindrels each,
before the hall named; estimate until DIFFICULTY's per-hall table):

| Trainer | Area | Before | Story | Band position |
|---|---|---|---:|---|
| Bertil, warden cadet | Anchorrest | Starstone | 100 | 130–150 |
| Maelis, updraft runner | Driftmere | Updraft | 240 | 270–295 |
| Sigrun, ice road guard | Frostcap Reach | Mindforge | 420 | 420–455 |
| Tamsen, tide warden | Undershore | Twinstep | 580 | 560–615 |
| Ingram, fragment keeper | Shattered Isle | Wyrmrest | 750 | 720–755 |
| Oriel, wyrm scout | Shattered Isle | Wyrmrest | 770 | 730–758 |

All on free, reachable tiles off the path, under their hall master's band, from the catalog with
moves learned at level. Repetition on the Hard view: Sky Shelf overlap ≤ 69 and no family over its cap
(two first picks overlapped a councillor and two masters and were swapped).

- `npm run check`: 357 files green (5812 passed). No XP rate, Normal team or other region changed.

## Content brings the player to each hall (owner decision GDD v0.75; integ-w37 3ca2e760)

NO-GRIND's content-only check (no optional wild battles; catches kept) found Updraft Hall short:
arrival 208 against a floor of 212 (ace 216 − 4). Five route trainers now stand between the Starstone
crest and Updraft Hall, three Kindrels each, levels from the band as route trainers are built:

| Trainer | Area, tile | Story | Band position | Team |
|---|---|---:|---|---|
| Garrick, gondola mechanic | Meadow Steps (45, 10) | 130 | 250–280 | Rungkin, Rockpika, Revclick |
| Wynne, kite racer | Meadow Steps (17, 16) | 135 | 255–285 | Fifecada, Usnipede, Rootbarrow |
| Hollin, step shepherd | Meadow Steps (8, 16) | 140 | 260–290 | Frostbur, Eavehang, Ruckspur |
| Ottoline, cloud fisher | Driftmere (40, 18) | 190 | 260–290 | Rillseal, Newtflick, Nimbdip |
| Corwen, lift porter | Driftmere (22, 24) | 230 | 265–295 | Rockpika, Itchspin, Tombcarp |

All under Updraft's master (band 300), on free tiles off the path. No XP rate and no existing team changed.

| Hall | content-only arrival | floor (ace − 4) | before |
|---|---:|---:|---:|
| Starstone | 202 | 202 | 202 |
| Updraft | **214** | 212 | 208 |
| Mindforge | 224 | 224 | 224 |
| Twinstep | 238 | 235 | 238 |
| Wyrmrest | 248 | 245 | 248 |

- Sky Shelf is unpinned in `tests/sim/no-grind/no-grind.test.ts` (`SHORT` is empty); its case passes.
  Starstone and Mindforge sit exactly on their floors, as before; no content was added for them.
- Natural (with-wilds) upper side: Masterful 42 of 47, every Sky Shelf hall Masterful (arrivals
  203/206, 219/216, 230/228, 248/239, 260/249), none over the Solid limit.
- Repetition: Sky Shelf overlap 68 (baseline 69, unchanged); no family over its cap. Three first picks
  overlapped a gate, a council and a falls trainer and were swapped (Pugstilt, Aurapuff, Pendusk out).
- Heal coverage (`tests/sim/campaign/heal-coverage.test.ts`) passes. The region's trainer count in
  `trainers.test.ts` is 37 route and town trainers (was 32).
- `npm run check`: 356 files green (5796 passed, 47 expected failures). e2e after `npm run build:e2e`:
  `sky-shelf-trials.spec.ts`, `sky-shelf.spec.ts` and `campaign/regions.spec.ts` on all three projects,
  23 passed, 40 skipped by the specs' own rules, 0 failed.

## Hall masters at eight again (owner decision GDD v0.74; branch at integ-w37 4a1aae88)

v0.74: the advanced regions field eight at every hall. The v0.72 trim (3, 3, 6, 6, 8) is undone by
restoring the v0.71 eights (commit 5d9664d2; see the members table in the superseded v0.71 section
below). Re-checked on current integ-w37: Sky Shelf overlap 68 (baseline 69, unchanged), no family
over its cap; levels, leads, win conditions and key pieces unchanged; nothing tuned.

- **Shared check:** LEADERS-CORE's `tests/sim/trainers/hall-master-ladder.test.ts` still expects the
  v0.72 ladder (3, 3, 6, 6, 8) for every region; the advanced-region eight is **not on integ-w37 yet**.
  Sky Shelf is pinned in its `PINNED`. The region's own `trainers.test.ts` checks [8, 8, 8, 8, 8] exactly.
  Unpin Sky Shelf once the shared check gives advanced regions eight.

**Re-measured** (party-8 convention, k = 5, 30 battles, seed 20261209), identical to v0.71:

| Master | masher (random 8) | tier 4 (counter 8) | curve expert (8, tier 3) |
|---|---:|---:|---:|
| Orla (hall 1) | **0.10** (≤ 0.50) | **1.00** (≥ 0.80) | 0.67 ✗ |
| Ilka | **0.03** | **0.97** | 0.20 ✗ |
| Aldo | **0.00** | 0.00 ✗ | 0.07 ✗ |
| Marit | **0.00** | 0.03 ✗ | 0.00 ✗ |
| Wyn | **0.03** | 0.08 ✗ | 0.23 ✗ |
| Liesl, Strand, Brask, Aurel | 0.50, 0.77, 0.80, 0.33 ✗ | **1.00** | — |

Pins in `skill-gap.test.ts` are back to the v0.71 set: masher misses only for the bosses and the
champion; tier 4 misses at Aldo, Marit and Wyn; the curve band misses at all five halls.

- **no-grind:** Sky Shelf's five halls all arrive Masterful (grade 3). The game-wide count is 41 of 47,
  under the test's 42; integ-w37 alone gives the same 41 (the Starwell regression NO-GRIND is fixing),
  so it is not from this region. `tests/sim/no-grind/no-grind.test.ts` fails on that one assertion.
- `npm run check`: 354 of 355 files green; the only failure is that no-grind assertion.
  `sky-shelf-trials.spec.ts` after `npm run build:e2e`: 3 of 3 passed on all three projects.

## Superseded: hall masters on the v0.72 ladder: 3, 3, 6, 6, 8 (branch at integ-w37 00d327fb, incl. 690699d0)

The v0.71 eights were trimmed to the owner's ladder. Each plan keeps its lead, win condition and
key pieces; levels unchanged; no member added beyond the ladder:

| Hall | Master | Size | Kept (plan core first) |
|---|---|---:|---|
| 1 Starstone | Orla | 3 | Tektibun (Starfall lead), Asterfist (win condition), Pebblume |
| 2 Updraft | Ilka | 3 | Rushpip (Favouring Wind lead), Jetwisp and Nimbdip (wind riders, both carry the wind) |
| 3 Mindforge | Aldo | 6 | Pangroll (screen lead), Humseer (win condition), Irnscute, Oakshoot, Ponderlet, Ulushroud |
| 4 Twinstep | Marit | 6 | Plasmeda (lead), Purlfount (rain), Zestoxin, Oozebarrow, Rheostorm, Pugstilt |
| 5 Wyrmrest | Wyn | 8 | unchanged |

- **Both three-member plans still work** (setter, win condition and one more user); nothing broken.
- **Marit's doubles plan works with six**: two on the field and four to rotate in; tier 4 wins 0.87.
- Sky Shelf's overlap count stays 68 (baseline 69, unchanged); no family over its cap.
- **Shared check:** LEADERS-CORE's ladder change is **not on integ-w37 yet**:
  `tests/sim/trainers/hall-masters-eight.test.ts` still checks eight, and the halls engine still bounds a
  leader team at 4–8 (`HALL_LEADER_TEAM_MIN`). Sky Shelf is pinned again in that test's `PINNED`
  (its masters no longer field eight), and the region's own `trainers.test.ts` checks the exact ladder
  [3, 3, 6, 6, 8] in place of the engine's 4–8 issue. Unpin Sky Shelf once the shared check reads the ladder.

**Re-measured** (party-8 convention, k = 5, 30 battles, seed 20261209; nothing tuned):

| Master | Size | masher (random 8) | tier 4 (counter 8) | curve expert (8, tier 3) |
|---|---:|---:|---:|---:|
| Orla (hall 1) | 3 | 1.00 ✗ (≤ 0.50) | **1.00** (≥ 0.80) | **1.00** |
| Ilka | 3 | 1.00 ✗ | **1.00** | **1.00** |
| Aldo | 6 | **0.03** | 0.10 ✗ | 0.23 ✗ |
| Marit | 6 | **0.03** | **0.87** | 0.13 ✗ |
| Wyn | 8 | **0.03** | 0.08 ✗ | 0.23 ✗ |
| Liesl, Strand, Brask, Aurel | (unchanged) | 0.50, 0.77, 0.80, 0.33 ✗ | **1.00** | — |

- Three-member masters fall to anyone with a party of eight, the masher included; six and eight stop the
  masher, and from six up the later plans (set-up, pivot) also beat the counter-picked tier-4 player and
  the curve's expert. Every miss is pinned with `it.fails` and its figure in `skill-gap.test.ts`;
  rows that now pass (Orla's and Ilka's tier 4 and curve, Marit's tier 4, the masher rows of Aldo,
  Marit and Wyn) are plain tests.
- `no-grind.test.ts`: passes; Masterful stays 42 of 47 (all five Sky Shelf halls Masterful).
- `npm run check`: 355 files green (5773 passed, 46 expected failures). `sky-shelf-trials.spec.ts`
  after `npm run build:e2e`: 3 of 3 passed (desktop, phone-portrait, phone-landscape).

## Superseded: hall masters at eight (owner decision, GDD v0.71; branch at integ-w37 7b6d0714)

Every hall master now fields eight; levels, plans and leads are unchanged, and each added member
fits its plan and hall type with moves its form already learns at k = 5:

| Master | Plan | Added (all under the family cap) |
|---|---|---|
| Orla | weather | Heedkit, Rusefist, Hailcub (astra hitters for the Starfall turns) |
| Ilka | speedControl | Peachflit, Uplume (wind riders), Plasmeda (paralysis and Jolt Dash priority) |
| Aldo | setupSweeper | Ponderlet and Ulushroud (Calm Focus), Lindhelm (Plate Up, Bulwark), Cuspecter |
| Marit | combo (doubles) | Rheostorm, Pugstilt, Pyrepray, Lazepup |
| Wyn | pivot | Jaspermaw, Ponderlet, Rheostorm (dragon strikers), Cuspecter (second metal wall) |

Lockantler was tried for Aldo but is at its game-wide cap; Lindhelm took the slot. Sky Shelf's
overlap count stays 68 (baseline 69, unchanged); no family is over its cap. After merging
integ-w37 (eaefac68), Sky Shelf is removed from `PINNED` in LEADERS-CORE's
`tests/sim/trainers/hall-masters-eight.test.ts`; its case passes as a plain test (eight authored,
eight built at k = 1 on Normal).

**Re-measured** (party-8 convention, k = 5, 30 battles, seed 20261209; not tuned afterwards):

| Leader | masher (random 8) | tier 4 (counter 8) | curve expert (8, tier 3) |
|---|---:|---:|---:|
| Orla (hall 1) | **0.10** (≤ 0.50) | **1.00** (≥ 0.80) | 0.67 ✗ |
| Ilka | **0.03** | **0.97** | 0.20 ✗ |
| Aldo | **0.00** | 0.00 ✗ | 0.07 ✗ |
| Marit | **0.00** | 0.03 ✗ | 0.00 ✗ |
| Wyn | **0.03** | 0.08 ✗ | 0.23 ✗ |
| Liesl, Strand, Brask, Aurel | unchanged: 0.50, 0.77, 0.80, 0.33 ✗ | unchanged: 1.00 | — |

- **The masher target is now met by all five hall masters** (it is still open for the three faction
  bosses and the champion, whose teams did not change). Those five rows are plain tests again.
- **Tier 4 with a counter-picked eight now loses to Aldo, Marit and Wyn** (0.00, 0.03, 0.08), and
  **curve1's expert band (≥ 0.87) fails for every hall** (0.00–0.67). At eight against eight on equal
  levels, the later masters' bulky set-up, combo and pivot cores simply outlast the player. All are
  pinned with `it.fails` in `skill-gap.test.ts`; nothing was tuned (no levels, items or extra members),
  as instructed. Bringing these back means choosing lighter eighth members or retuning the AI's plan
  play, which is a balance call for the owner and LEADERS-CORE.
- `tests/sim/no-grind/no-grind.test.ts`: passes; Masterful stays 42 of 47 (all five Sky Shelf halls
  Masterful). Arrival levels do not depend on the masters' team size, so it did not move.
- `npm run check`: 351 files green (5754 passed, 38 expected failures). `sky-shelf-trials.spec.ts`
  after `npm run build:e2e`: 3 of 3 passed (desktop, phone-portrait, phone-landscape).

## Before v0.71: masters of 4–6 (integrator convention; branch merged with integ-w35)

Party of 8; the masher plays a **random** team, tier 4 a **counter-picked** team (best type
matchups from the regions played; for a hall master, its own region's families). Hall 1 targets:
masher ≤ 0.50, tier 4 ≥ 0.80; others ≤ 0.25 and ≥ 0.70. k = 5, Normal, 30 battles, seed 20261209.

| Leader | masher (random 8) | tier 4 (counter 8) | curve expert (8, tier 3) |
|---|---:|---:|---:|
| Orla (hall 1) | 0.67 ✗ (≤ 0.50) | **1.00** | 0.90 |
| Ilka | 0.47 ✗ | **1.00** | 0.867 ✗ |
| Aldo | 0.43 ✗ | **0.90** | 0.93 |
| Marit | 0.80 ✗ | **1.00** | 0.90 |
| Wyn | 0.83 ✗ | **1.00** | 1.00 |
| Liesl | 0.50 ✗ | **1.00** | — |
| Strand | 0.77 ✗ | **1.00** | — |
| Brask | 0.80 ✗ | **1.00** | — |
| Aurel (champion) | 0.33 ✗ | **1.00** | — |

- **Tier 4 with a counter team meets the target for all nine**, hall 1 included.
- **The masher target is open for all nine.** The integrator ruled it structural (a random
  party of 8 against 4–6 at equal level) and asked tracks not to chase it with levels, items or
  extra members until the owner answers the hall party-size question. None was added; the rows
  are expected failures in `skill-gap.test.ts`.
- **Champion and champion8.** With a `strategist` profile the champion stopped the masher (0.23),
  but champion8's pinned sample (seed 20261208, 3 battles per region) then fell from integ-w35's
  0.667 to 0.625. champion8 wins any conflict, so Aurel plays `adaptive` (same hazards team and
  plan): the k = 5 row rises to 1.00, the mean to about 0.71, and the masher rises to 0.33.
- champion8 (`tests/sim/balance/champion8.test.ts`) passes (it fails on integ-w35 alone: 0.667).

### Earlier convention (party 6, random team for both), kept for comparison

| Leader | masher | masher +5 | smart (t2) | master (t4) | masher, no plan | curve expert (8, t3) |
|---|---:|---:|---:|---:|---:|---:|
| Orla | 0.20 | 0.27 | 0.57 | **0.80** | 0.20 | 0.90 |
| Ilka | 0.23 | 0.33 | 0.50 | **0.77** | 0.23 | 0.867 ✗ |
| Aldo | 0.13 | 0.07 | 0.43 | 0.60 ✗ | 0.10 | 0.93 |
| Marit | 0.23 | 0.30 | 0.63 | **0.90** | 0.20 | 0.97 |
| Wyn | 0.23 | 0.43 | 0.77 | **0.83** | 0.20 | 1.00 |
| Liesl | 0.20 | 0.13 | 0.90 | **0.82** | 0.23 | — |
| Strand | 0.17 | 0.30 | 0.90 | **0.83** | 0.33 | — |
| Brask | 0.33 ✗ | 0.50 | 0.50 | **0.80** | 0.30 | — |
| Aurel | 0.03 | 0.00 | 0.23 | 0.60 ✗ | 0.07 | — |

Baseline before this track (12 battles): master 0.75 / 0.58 / 0.25 / 0.17 / 0.83 / 0.83 / 0.33 /
0.92 / 0.33 and masher 0.33 / 0.08 / 0.00 / 0.00 / 0.42 / 0.00 / 0.00 / 0.83 / 0.00 in the same
order. Six of nine now meet both owner targets; four of five halls keep curve1's expert band (Ilka is one battle short).

## Not met (earlier convention), kept for the record

1. **Aldo: tier-4 wins 0.60 (target 0.70).** Every set-up team tried (about 200 screened: two or
   one win conditions, screens or none, `setupStages` 1–3, five profiles) plateaued at 0.50–0.63
   for the tier-4 player while the masher stays ≤ 0.25. Reading: the tier-4 AI does not punish a
   boost turn (no Disrupt or status aimed at the booster), so a boosted psychic sweeps it as it
   sweeps the masher. This is AI depth (LEADERS-CORE milestone 2), not data.
2. **Aurel: tier-4 wins 0.60.** Lighter hazard teams that let the master win also let the masher
   win (five members: 0.27 / 0.77). The champion's 0.70–0.80 champion8 pin limits how far its
   numbers can drop.
3. **Brask: masher wins 0.33 (target 0.25)** in doubles; the masher hits two targets each turn.
   The alternative strategist team gave 0.30 / 0.77.
4. **Ilka: the curve's expert wins 26 of 30 (0.867)**, one battle under curve1's 87%. Written as
   an expected failure in `skill-gap.test.ts`, not rounded up.
5. **Over-levelling gain** (LEADERS-CORE's third check, masher +5 minus masher) is larger with the
   plan than without for Orla (+0.07 vs 0.00), Ilka (+0.10 vs +0.03), Strand (+0.13 vs −0.07) and
   Brask (+0.17 vs +0.10); smaller or equal for the other five. At 30 battles the noise is about
   ±0.1, so this is not yet a signal either way.
6. **Faction doctrine**: LEADERS-CORE's harness builds teams without the Ascendancy's forced
   evolution (`stageBias`), so Liesl's and Strand's numbers are for story-stage forms; the game
   fields them one stage up. The learnset and catalog checks use the doctrine.
7. **Trials** are a lesson, a question and a mini-battle. Environmental rules (a starfall floor, gust
   gates) need world-engine support owned by other tracks; PLAN.md's trial column describes the
   intent.

## Integrator scope additions (SKILL-AUDIT)

- **(a) Hall 1 signature mechanic:** Orla's Starfall weather, telegraphed by the Starstone trial.
- **(b) Light plan tags:** all fifteen hall juniors carry a tag previewing their master's plan
  (setter, user, full loop). **Route trainers are not tagged yet** (31 placed route trainers; left
  for a follow-up so this branch can be integrated).
- **(c) De-duplication:** Sky Shelf's overlapping-team count is 68, down from the baseline 69 (and
  73 mid-track); the baseline stays integ-w35's 69. The only unused non-legendary families went
  to Rue and Hal and gate 3 (the other unused families are legendaries); gate 3, Kiln Ostrom, Core Sten, Corin, Brask, Aurel and
  Marit swapped families so no family exceeds its game-wide cap. Trials battle with the player's
  own party (no loaned teams; owner decision 2026-12-09).

## History (before LEADERS-CORE landed)

The first harness (`skillGap.ts` here, 8-member player, tier-1 Basic as "masher" with combos) found
the masher-to-expert gap stuck near 40 points for every plan tried at equal level: the Basic tier
uses two-move combos, so a "masher" there was far stronger than LEADERS-CORE's. That harness now
serves only the curve-expert column.

## Checks

- Branch merged with `origin/claude/integ-w35` (no force-push); the core files (trainer contract,
  plan-content test, repetition baseline, leaders-core STATUS) are integ-w35's. Sky Shelf's
  overlap count is 68, under integ-w35's baseline 69 (unchanged); no Sky Shelf family is over its cap.
- `npm run check`: 341 files; the only failures are the three the integrator listed as LEADERS-CORE's
  (tidewater overlap 71 > 70, first-wilds 82 > 81, tuskpup 15 > 14). champion8 passes;
  `no-grind.test.ts` passes (Masterful ≥ 42 of 47).
- e2e on all three projects (trials spec, area tour, campaign regions): green before this merge.

## For the integrator

- This branch is merged with `claude/integ-w35`; it changes no core file. Merge leaders-core first; this
  branch then merges cleanly on top.
- `world/scripts.ts` (TOWNLIFE-sky-shelf's file) changes by one re-export line only.
- Owner input that would close the gaps: AI depth that punishes a boost turn (Aldo), and whether a
  champion may drop further below the champion8 pin (Aurel).
