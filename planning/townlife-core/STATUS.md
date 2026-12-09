# TOWNLIFE-CORE status

Branch `claude/townlife-core`, from `main` at 9e8795e. Owner direction v0.69 (design/GDD.md sections 4, 7, 16 and the change log).

## Done

- GDD v0.69: owner direction in sections 4 (towns, routes, interiors), 7 (local stories and quests), 16 (pre-fight line once) and a change-log row dated 2026-12-09.
- Anti-sameness checks, `tests/sim/townlife/`:
  - `analysis.ts`: the four measures (town layout similarity, route beats, quest givers, service-room clones).
  - `report.test.ts`: prints every offender and passes. `npm run townlife-report` shows the output.
  - `enforce.test.ts`: with enforcement off, each check must be no worse than its baseline count (a ceiling, so the problem cannot grow); with enforcement on, no offender is allowed.
  - `config.ts`: the switch `TOWNLIFE_ENFORCE` and the `BASELINE` counts.
- Baseline: `BASELINE.md` (65 similar town pairs, 37 towns in overused plan templates, 36 of 37 halls at the top, 21 similar gate-village pairs, 35 routes without a beat, 39 towns without a quest giver, 100 towns sharing a service room).
- Shared support for the region tracks (how to use it: `HOWTO.md`):
  - `questChain` (`content/_lib/quests.ts`): multi-step quests with `talk`, `find`, `deliver`, `show` (show a Kindrel), `escort` and `flag` steps; a `story` line and the `giver` for the quest log.
  - `routeBeat` and `roadblock`: route set-pieces and story roadblocks, loaded from `*_BEATS` exports by `src/game/campaign/regions.ts` (`RegionPack.beats`; `allRegionTriggers` includes them).
  - `townlife.showKindrel` script command (`src/game/campaign/townlife.ts`), registered with the campaign.
  - NPC `when` (`src/contracts/area.ts`): people and props present only while a flag expression holds (drawn, blocking, talkable); the world checks treat them as gone.
  - `keepsakes(region, [...])`: region-local quest key items, picked up by the content registry.
  - Varied service rooms (`content/_lib/interiors.ts`): 5 mending-house and 4 store plans, own plans with furnishing characters, tile, prop and sign dressing; counter rules checked when the area is built. The classic rooms are unchanged.
  - `sideQuest` definitions now carry their `giver` too.
- Quest log: Menu → Quests (`src/game/slice/questLog.ts`, `menu.ts`): active quests with giver, story, steps done and the current step; finished quests. E2E: `tests/e2e/screens/quest-log.spec.ts` on desktop, phone portrait and phone landscape.

## API for the region tracks (details and examples: `HOWTO.md`)

All in `content/_lib` (exported from its index) unless noted; all additive, today's content unchanged.

| Integrator item | API |
|---|---|
| (1) Interiors | `mendingHouseArea` / `storeArea` take `style: { plan, floor, wall, mat, props, signs, notice }`. `plan` is a ready plan (`CARE_PLANS`: classic, long-hall, wide-hall, garden, hearth; `STORE_PLANS`: classic, aisles, market, corner) or the town's own `InteriorPlan { ground, keeper, folk, coach?, notice, legend? }` of any size. Extra visitor spots get `visitor-3`… (`serviceFolkIds`). Counter rules checked on build (`checkInteriorPlan`). Default: today's rooms. |
| (1) Exteriors | `withServices(town, { care: { x, y, w?, h?, walls?, sign? }, store: {…} })`: any footprint ≥ 3 × 2; `walls: 'stilt' \| 'adobe' \| 'brick'` gives the town's wall style while the roof and awning keep the service colour (`src/game/world/render/paint/masses.ts`). House roof keys: `roof-slate`, `roof-turf`, `roof-tile`, `roof-thatch`, `roof-copper`. |
| (2) Quests | `questChain(region, spec)` with steps `talk`, `find`, `deliver` (bring item), `battle` (defeat a trainer), `show` (`match: { form?, family?, type?, caughtIn? }`, game command `townlife.showKindrel`), `catch` (wild battle; `winCounts` for "tire it out"), `reach` (an area or a tile rectangle), `escort`, `flag` (story flag). Exports: `*_QUESTS` (`chain.quest`), interact triggers (`chain.triggers`), `*_BEATS` (`chain.beats`), area objects (`chain.pickupsIn(area)`). Quest log: Menu → Quests. `keepsakes(region, […])` for quest key items in the region's own folder. |
| (3) House doors | No shared change needed: a region adds a warp on its town map and a `world/<town>-<room>.area.ts` interior (kind `interior`) whose warp links back; both files are the region's (Iron Capital's branch already does this). |
| (4) Routes | `routeBeat(region, { id, area, rect?, when?, once?, actor?, lines, sets?, then?, battle? })` (enterTile with `rect`, else enterArea; one-shot; `battle` replays the beat until won), `roadblock(region, { id, area, rect, until, speaker, lines, back })`. Export them in a `*_BEATS` array in `world/scripts.ts`. NPC objects may carry `when` (present only while it holds): roadblock people who step aside, people who arrive. |
| (5) Layout checks | `tests/sim/townlife`: tile-layout similarity (> 0.55), plan templates (hall zone + road band, ≤ 3 towns each), halls in the top third (≤ half), gate villages (> 0.40), route beats, quest givers, service-room clones. Counts: `BASELINE.md`. |

## How the integrator turns enforcement on

1. Merge the eight TOWNLIFE-<region> pull requests.
2. Run `npm run townlife-report`; every list should be empty.
3. Set `TOWNLIFE_ENFORCE` to `true` in `tests/sim/townlife/config.ts` (the line `export const TOWNLIFE_ENFORCE: boolean = false || ...`), and run `npm run check`.
4. To try it before that edit: `TOWNLIFE_ENFORCE=1 npx vitest run tests/sim/townlife`.

Until then, a region track that fixes offenders may lower the matching `BASELINE` count in the same pull request; nobody raises it.

## Region needs (from planning/townlife-*/STATUS.md "Needs from CORE")

Round 1 (read 2026-12-08 late; branches canopy, fjord, starwell, terrace had needs; first-wilds, sky-shelf, tidewater had none yet; iron-capital a placeholder):

| Need | From | Done |
|---|---|---|
| NPC `when` (roadblock people, people who arrive or leave) | canopy, fjord, starwell, terrace | Yes: `src/contracts/area.ts`, world sim, NPC walks, actor stage |
| Party check ("show a Kindrel") | canopy, fjord, starwell, terrace | Yes: `townlife.showKindrel`, `show` step |
| Quest key items | canopy, fjord, starwell, terrace | Yes: `keepsakes(region, …)` in the region's own folder |
| Non-interact triggers from `world/scripts.ts` | fjord (terrace: route events) | Yes: `*_BEATS`, `routeBeat`, `roadblock` |
| Multi-step quests; battle, catch and story-flag steps | terrace | Yes: `questChain` with `battle`, `catch`, `flag` steps |
| More visitors per service room | canopy | Yes: `visitor-3`…, `serviceFolkIds` |
| Roof colour per building | fjord | Yes: five roof keys |
| Other service footprints | starwell, terrace | Yes: `w`, `h` on `withServices` spots |
| GDD note: battle, catch and story-gated quests | terrace | Yes: §7 v0.69 wording |
| A real follower escort | terrace, tidewater (round 2) | Yes (round 2): `townlife.follow` / `townlife.unfollow`; escort step `pickup` |

Round 2 (polled 2026-12-08 23:44 UTC; all eight branches have a needs list now):

| Need | From | Done |
|---|---|---|
| Follow command for escorts | tidewater (terrace) | Yes: `townlife.follow { actor }` / `townlife.unfollow` (`WorldSystems`, `WorldScene`): the escort walks one tile behind, swaps places if the player turns into it, reappears behind after a door or a seam; not saved (after a reload the arrival scene walks them in). Escort steps take `pickup: { area, npc, speaker, lines }`. E2E: `tests/e2e/world/escort.spec.ts`. |
| Checker: battle and catch branches count as beats | iron-capital | Yes: `allCmds` walks `win`, `lose`, `caught`, `fled` |
| Entry test counts quest givers as townsfolk | first-wilds | Yes: `tests/sim/world/first-wilds-entry.test.ts` counts every interact trigger of the region pack |
| Copy minor decisions to `planning/DECISIONS.md` | tidewater | Yes: one row (TOWNLIFE-TIDEWATER) |
| Second store visitor | iron-capital | Yes (round 1): a store plan with two `folk` spots gets `shopper-2`; `T.store` takes two folk lines |
| Service exteriors: footprint and roof or wall variant | first-wilds, sky-shelf, tidewater, iron-capital | Footprint and walls yes (round 1). Roof tint per building: no. The red and blue service roofs are what make the buildings findable (v0.62); towns vary walls, size and placement instead. |
| Hand-drawn service rooms in `content/_lib` | tidewater, iron-capital, terrace | Yes (round 1): `style.plan` takes a region's own `InteriorPlan`; region kits can move onto it |
| A catch event or party predicate | sky-shelf | Yes: `show` step (`caughtIn`, form, family, type) and `catch` step; no separate caught event |
| GDD: battle, catch and story-gated quests | terrace | Yes (round 1) |

## Roadside healers (2026-12-09 06:45 UTC)

Six region branches added roadside healers (fix-guidance, GDD v0.73): first-wilds e851dbbc, fjord 82f2aeee, iron-capital 8c25e084, sky-shelf cb6f5613, starwell 25ca63fd, terrace 69aac03f (interim). Each branch passes all 57 town-life tests; no healer cuts off a door, a warp arrival or a quest giver. Their "Needs from CORE" are unchanged. Routes without a beat stay at 3 (Terrace's barley-terraces, broken-aqueduct, glacier-lake): a healer that only heals is not a beat.

## Pre-enforcement report: claude/integ-w35 (5f39740… / c44c406c) merged with this branch, 2026-12-09 02:35 UTC

`claude/integ-w35` does not yet contain this branch's last heads (675b954c, cb17222c), and `main` does not yet contain round 2. With this branch merged in, all 57 town-life tests pass in baseline mode. With `TOWNLIFE_ENFORCE=1`, four checks still fail:

| Check | 2026-12-09 baseline (main) | integ-w35 + this branch | Offenders left |
|---|---|---|---|
| Town pairs with layout similarity > 0.55 | 65 | 0 | none |
| Towns in a plan template shared by > 3 towns | 37 | 20 | hall top-centre · road h × 7 (anchorrest, beaconholm, canyonmouth, driftmere, harrowhaven, lattice, stepvale); hall none · road h × 5 (barleygate, cradlewater, tethergreen, wayhearth, wayspring); hall none · road none × 4 (cinder-gate, delta-crown, gullwick, mossgate); hall top-right · road hv × 4 (emberroot, grassreach, mirror-lake, oasis-rest) |
| Halls in the top third beyond half | 18 (36 of 37) | 1 (19 of 37) | one of: anchorrest, beaconholm, canyonmouth, driftmere, emberroot, grassreach, harrowhaven, lantern-market, lattice, mirror-lake, oasis-rest, reedmouth, rootgather, saltreach, saltstair, steamholt, stepvale, stonecircle, undershore |
| Gate-village pairs > 0.40 | 21 | 1 | cinder-gate ~ wayspring (0.42) |
| Routes between towns without a beat | 35 | 3 | terrace: barley-terraces, broken-aqueduct, glacier-lake |
| Towns without a quest giver | 39 | 0 | none |
| Towns sharing a service room | 100 | 0 | none |
| Cut-off doors and quest givers | 0 | 0 | none |

Notes for the integrator:

- The template, hall-position and gate-village checks were added after the region tracks' briefs (integrator audit, item 5), so the region tracks have not seen them. Two of the template groups (`hall none · road h`, `hall none · road none`) are hall-less towns, mostly gate villages, whose plans differ by kappa but share the coarse features; turning enforcement on will need a small follow-up in those regions, or a ruling that hall-less towns are exempt from the template rule.
- Terrace's three routes carry people whose lines change with the story (Terrace STATUS, "routes use events that work today instead"). The check counts only scenes, roadblocks, state-changing talk and quest finds as beats, so these do not count; a `routeBeat` on each would close them.
- Recommendation: enforce now the checks already at zero (layout pairs, quest givers, service rooms, doors) by lowering their `BASELINE` counts to 0 on main once the region tracks merge; turn `TOWNLIFE_ENFORCE` on after the four remaining offender lists are cleared.

## Integrator message (2026-12-09, 00:13): reachable doors

Highbough Hall's door was boxed in by its sign and a route trainer after the Canopy redraw (fixed in integ-w33 by moving the trainer). New check, `blockedDoors` in `tests/sim/townlife/analysis.ts`, enforced at zero from the start (not behind `TOWNLIFE_ENFORCE`: a door nobody can reach is a bug):

- every area is laid out as the game does it, with the placed region trainers and championship staff (`withCampaignPlacements`);
- the region is flood-filled from its gate village with every travel capability; every warp and gate of every town and route must be reached;
- arriving through a warp must not box the player in: from the arrival tile the area must lead to another warp, a gate, a map edge or its spawn;
- every quest giver (town, route or interior) must have a reached tile beside it (NPCs with `when` are skipped).

`tests/sim/townlife/doors.test.ts` boxes in a real hall door's front with signs and walls in a quest giver, and checks both are caught. Verified on `claude/integ-w33` (207bdb23) merged with this branch: 0 offenders, all 57 town-life tests pass. With the integrator's fix 3a04cd84 reverted, the check reports exactly `highbough warp hall-door (18, 12)` and `highbough arrival hall-door (18, 13)`, and the enforcing test fails, so it would have caught the bug.

Round 3 poll (2026-12-09 00:48 UTC): no new needs on any region branch; every open item is covered by rounds 1–2 (canopy notes it has not moved onto the CORE APIs yet).

## Integrator messages (2026-12-08, 22:34 and 22:35)

Answered by the API table above (DONE head 02b1b96d). A reply by session message failed (the integrator session needs a trusted device), so this section is the reply.

- Trainer post-battle line: already exists, `TrainerDef.after` (track NPC-CORE); rematch lines are the trainers track's.
- Per-store local stock: not built. It changes what stores sell, which is the economy's ruling (track ECON), and no region has asked for it yet. It can be added on request as an optional `stock` list on `T.store` that the shop command reads.
- Follower escort: not built (see the needs table).
