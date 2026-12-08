# Veteran start — status

> **TEST BUILDS ONLY.** The veteran start exists only on test-hook builds (`__TEST_HOOKS__`,
> any non-production vite mode) and in headless sims. Production builds ignore `&veteran=1`.
> It is a tool for blind playtests, not a player feature.

## How to use it

- Browser: `?test=1&region=<id>&veteran=1[&k=<n>][&seed=<n>]`, then New game. Works for every
  region, including Sky Shelf (k = 5), Iron Capital (k = 6) and First Wilds (k = 7).
  `&spot=grass|trainer|sight` still works on top of it.
- Headless: `campaignTestGame(system, { region, k, seed, veteran: true }, lookup)`
  (`src/game/campaign/testStart.ts`; the builder is `src/game/campaign/veteranStart.ts`).
- k is clamped as for the plain test start: 0–4 for a standard region (the other standard
  regions in canonical order), exactly 5/6/7 for the advanced ones.

## What a veteran save contains

| Part | How it is made | Source of truth reused |
|---|---|---|
| Story | The completed regions are **played by the story engine** headless (`advanceStory`, the generator behind `&chapter=<n>`): arrival scenes, faction arcs, rival beats (slots filled from the save's own rival schedule), the championship, region completion by `tryCompleteRegion`, then the hub chapters due at k. It throws if a region's story does not finish. | `src/game/story/lateSave.ts`, each region's `content/regions/*/story` |
| Regions | Completed regions `complete` with their real `completedAtEntry`/band; region R booked by `startExpedition` (k fixed at entry). | `engine/world/travel` |
| Trainers and halls | Every route/hall/council trainer of a completed region flagged beaten (`trainer-<id>-defeated`) and its prize key marked paid in the wallet; every hall `hall-<id>-won` and `hall-<id>-complete`. Rival trainers are left to the story (their beats played). | `regionPack(r).trainers`, `def.hallIds` |
| Fast travel | Every town of a completed region that has a mending house, and the house itself, in `visitedAreas` (found by walking the region's warps from its hub area). | `careHouseOf` (`campaign/play.ts`) |
| First partner | One of the **first played region's own trio** by seed (owner direction v0.63; R's trio at k = 0), given there (`method: 'starter'`, capture level = the trio's level), in the party for every region since. `STARTER_FLAG` is set. | `regionStarters(r)` (`content/regions/<r>/starters.ts`) |
| Regional welcome | Every completed region: its starter flag (`<r>-starter-chosen`) and every welcome step (`-welcome-practice-done`, `-welcome-gift-done`, `-welcome-done`) set, so no welcome replays there. Each later completed region's own starter is in storage (one per region; the party was full). **R's welcome is left to run** on arrival (offer, practice, orbs, directions); at k = 0 only R's starter flag is set, because R gave the partner. | `slice/welcome.ts` |
| Party (6 = `PARTY_MAX`) | Partner + catches from completed regions (newest region first, cycling) + 1–2 caught in R (by seed). At k = 0 there is nothing else to catch, so the partner + 5 from R. | `wildForms(r)`: the region's habitat forms the db holds |
| Storage | Each later completed region's starter (k − 1 of them, at the trio's level), then 2 catches per completed region, at the level they were caught, unevolved. | — |
| Kindrel growth | Talents: `autoAllocation` along the form's first path at its level. EP: budget below; evolution along the first edge `eligibleEdges` allows (empty bag, no habitat), repeated; talents re-allocated after each evolution (refunds as the engine does). Moves: library = everything learned up to the level (missed moves from evolution included), loadout = the latest four usable. Expertise: battle pairs replayed through `accrueExpertise` (the 0–100 cap and taper are the engine's). History: regions visited, championships, evolutions, forms met (the Catalog's "seen"). Full HP. | `engine/progression/*` |
| Marks | `incomeCurve()[k−1].end` (1000 at k = 0): the economy model's balance after region k−1's championship. | `engine/economy/income.ts` |
| Bag | New-game bag + ⅓ (rounded up) of region k−1's expected consumable kit + every held item in the kits of regions 0..k−1; held items are then worn, one per party member in order. | `content/economy/expected.ts` `KIT_BY_K` |

## The numbers and why

| Constant | Value | Why |
|---|---|---|
| `VETERAN_PARTNER_POS` | 450‰ of band k | "A bit below the band middle"; the partner leads, as a player's ace does. |
| `VETERAN_MEMBER_POS` / `_STEP` | 400‰, −30‰ per older region | Older catches trail a little behind; all stay inside band k. |
| `VETERAN_NEW_CATCH_POS` | 150‰ | A wild catch on R's first routes. |
| `VETERAN_STORED_POS` | 300‰ of the capture region's band | Caught mid-region, then boxed. |
| `VETERAN_STORED_PER_REGION` | 2 | A modest collector. |
| `VETERAN_EP_PER_REGION` | 550 (100 + 450) | The two typical edge thresholds; review N7 sets them so a starter reaches stage 3 after one region. Partner: 550·k. A catch from region j: 550·(k − j − ½). R's catches: 0. |
| `VETERAN_PAIRS_PER_REGION` | 30 (15 in the capture region) | Equal-level pairs, first meeting doubled, as the expertise formula defines. 20 equal-level pairs give 64 points against one type (N8); spread over a region's types this lands at about 40–85 by k = 4 and reaches the 100 cap in a few types by k = 6. |
| `VETERAN_KIT_LEFT` | ⅓ | The income sim assumes each kit is bought and used during its region; a third left over at the start of the next is an assumption. |

Measured (v2, seed 3; levels in party order, partner first; storage includes the later regions' starters):

| Region | k | Party levels | Stages | Stored | Marks | Bag items | Held worn | Max expertise |
|---|---|---|---|---|---|---|---|---|
| fjord | 0 | 19, 7, 7, 7, 7, 7 | 1,1,1,1,1,1 | 0 | 1 000 | 9 | 0 | 0 |
| fjord | 1 | 50, 48, 48, 48, 48, 37 | 3,2,2,2,2,1 | 2 | 20 510 | 27 | 0 | 43 |
| fjord | 2 | 88, 85, 84, 85, 84, 73 | 2,2,2,1,1,1 | 5 | 45 750 | 32 | 0 | 51 |
| fjord | 3 | 127, 124, 122, 120, 124, 109 | 3,2,3,3,2,1 | 8 | 74 000 | 29 | 2 | 70 |
| fjord | 4 | 174, 171, 169, 167, 155, 155 | 2,2,2,1,1,1 | 11 | 111 640 | 35 | 5 | 85 |
| sky-shelf | 5 | 227, 223, 221, 219, 217, 206 | 3,2,3,2,1,1 | 14 | 163 380 | 32 | 6 | 96 |
| iron-capital | 6 | 284, 280, 278, 276, 273, 261 | 3,2,1,3,3,1 | 17 | 215 901 | 39 | 6 | 100 |
| first-wilds | 7 | 346, 342, 340, 337, 335, 322 | 2,2,2,3,3,1 | 20 | 291 182 | 50 | 6 | 100 |

## Checks

- `tests/sim/veteran/veteran.test.ts`: all 28 region × k cases. Each save is saved and loaded
  back (the slice validators), then checked: full party; talents legal (`allocationProblems`);
  expertise in 0–100; every equipped move known and usable; full HP; held items are held
  items; unique uids; capture regions are completed regions or R; 1–2 party members from R
  when k > 0; region statuses; championship flags only for completed regions; no trainer or
  hall flag naming an unknown trainer or hall; hall crests exactly for completed regions;
  visited areas belong to their region; each completed region's story done
  (`isRegionStoryDone`); marks equal to the income curve; no zero counts in the bag.
- `tests/e2e/campaign/veteran.spec.ts`: `?test=1&region=iron-capital&veteran=1&seed=3` plays
  Iron Capital's welcome (its starter goes to storage; the practice catch is declined) and any
  arrival battle, then stands free at Cinder Gate with a full party (`PARTY_MAX`) and no page
  errors, on desktop, phone-portrait and phone-landscape.
- The sim test also checks the welcome: every completed region's starter and welcome flags
  set, R's welcome flags unset (its starter flag only at k = 0), the partner from the first
  region's trio, one stored starter per later completed region.

## Known differences from a real save

- **Evolution conditions.** Edges that need a catalyst in the bag, a habitat, climate or
  weather are never taken (the builder evolves with an empty bag and no place). Kindrels whose
  only edge has such a condition stay at their stage although their EP would allow it; this is
  why some k = 4 partners are stage 2. Kindrels whose edge needs a talent, expertise or a
  mastered technique evolve only if the generated build happens to meet it.
- **Mastery.** Every move's mastery points are 0; a real player's most-used moves would have
  ranks (and techniques gated on mastery rank stay locked). No combos are created.
- **Talents** follow the auto-allocation path (the form's first path), not a player's own
  choices.
- **Levels** are set directly from the band, not earned through XP; `xpInLevel` is 0.
- **Battle history** (`history.battles`, KOs, notable moments) is empty; regions visited,
  championships, evolutions and forms met are filled.
- **Expertise** comes from a uniform replay over each region's wild forms at equal level;
  real foes are skewed towards hall and trainer types.
- **Party composition** is the regions' habitat forms by seed; duplicates are avoided while
  the pool lasts. Legendary/gift Kindrels and excavation finds are not included.
- **k = 0** has no completed region, so the "veteran" party is the partner plus five catches
  from R; the brief's "1–2 from R" cannot hold there.
- **Marks** follow the economy model's expected path exactly (no spending beyond the kits, no
  extra losses); a real player's balance would vary around it.
- **Side quests, digs and pickups** of completed regions are not marked done (the story
  generator does not play them); NPC gift flags are unset.
- **Play time, game day** stay at a new game's values.
- **Regional starters in storage** stay at the trio's level (5); a player who trained them
  would have them higher.
- **Welcome orbs** (5 Field Orbs per completed region) are not added to the bag: they are
  treated as used along with that region's kit.
- **Party size** reads `PARTY_MAX` everywhere (builder, sim test, e2e), so track GAP-PARTY8's
  change to 8 needs no edit here; the measured table above is for 6.

## History

- v1 (`fc4c3c07`, on `claude/integ-w28`): the partner came from the old campus trio.
- v2: merged `claude/integ-w29` (main + starters-core + docfix). The partner comes from the
  first region's trio, the completed regions' welcomes are done with their starters stored,
  and R's welcome runs on arrival (the e2e takes Iron Capital's starter through it).
