# FIX-GUIDANCE status

Branch `claude/fix-guidance`, from `main` c9126585 with `claude/no-grind` (7466d005) merged for the recommended hall level (its function is reused, not copied).

Source: speedrun reports on `claude/speedrun-canopy`, `claude/speedrun-iron-capital`, `claude/speedrun-starwell`. Decisions: `planning/DECISIONS.md` (five FIX-GUIDANCE rows).

## Done
1. **Hall local-capture rule.** On entering a hall whose crest is not won, the lobby says the master's main type, the recommended level, "Only Kindrels caught in the <region> may battle the master: you have N.", and the juniors' rule ("The hall's other trainers will battle any of your Kindrels." — checked: junior battles are kind `trainer`, the whole party fights). When N is under the master's team size: a warning, how many local Kindrels wait in storage, and up to three areas to catch in (with a wild type strong against the master). The master's challenge repeats the rule and the warning after NO-GRIND's "Hall record:" line. Code: `src/game/campaign/hallGuidance.ts` (pure), `src/game/campaign/hallLobby.ts` (triggers, command, catch places). Tests: `tests/sim/campaign/hallGuidance.test.ts`, `tests/e2e/slice/guidance.spec.ts`.
2. **Readiness in "Next:".** The hall goal's detail starts "Ready? <Type> master; recommended level N. Eligible: n of m (catch more in the <region>)." Only the goal text changed (`src/game/story/goal.ts`, `goalData.ts`); FIX-PROGRESS's direction and distance code is untouched.
3. **Jargon.** `src/game/slice/glossary.ts`: EP, ST, CP, Call, settling in, capture chance, Run chance, lead; one line each, shown once per save at first use (battle notes in `src/game/battle/notes.ts`, EP as a toast), and Menu → Glossary.
4. **Party lead.** "Lead" chip on the first able Kindrel and a one-line note on the party screen; the lead is the first battle-start note.
5. **Class pick.** Choice buttons read "<Class>: <plain summary>"; the confirm page gives a jargon-free description; the offer explains Calls and CP before the choice (`src/game/slice/classOffer.ts`).
6. **Capture odds.** Labels are the band of the real formula's chance for that orb and foe, with the %: Low < 25%, Fair 25–54%, Good ≥ 55% (`src/game/battle/odds.ts`). The catch tutorial's highlight is the Move least likely to knock the foe out, and Capture is focused once the foe is at or under half HP. Sim over every region and first partner: `tests/sim/battle/odds.test.ts`.
7. **Run chance.** The Run button shows "N% to get away" (50% + 25% per failed try) or "Sure to get away: you look faster".

## Integrator follow-ups (speedrun-fjord, -tidewater, -first-wilds)
Done here:
- Loss lines after the master (fjord 5, tidewater 1): trainers on the roads and in the hall give far more XP than wild Kindrels; the types strong against the master's type; the local count when short-handed.
- Type warning (fjord 6): the lobby names the types strong against the master's type and those with no effect on it ("Normal moves have no effect on Ghost Kindrels.").
- Hall care (tidewater 2, first-wilds 2): the lobby says the steward heals after each junior win and the master's battle allows at most 2 items.
- Roster rule (first-wilds 1): count in the lobby and before the challenge; short-handed, "Challenge the master anyway?" (Challenge now / Not yet).

speedrun-terrace (done here):
- Side goal (1): a story step whose place the player already stands in reads "you are in <place>: talk to the people here" instead of "head to <place>".
- Settling (2): the "Settling in" first-use note shows the first time the Switch button is locked by it (after a faint too).
- Wake town (3): the hall lobby says "If you lose, you wake at the last mending house you visited. Visit the one in <town> first to wake up here." while the hall town's mending house is not the respawn point. Said in the lobby rather than on entering the town (towns are TOWNLIFE's); the rule itself is the owner's question.
- Evolution (4): the first crest of the game adds "Tip: evolving is the biggest jump in strength…" after the crest grade.

Belongs to other tracks (the reply to the integrator session could not be sent: it needs a trusted device):
- fjord 1, fjord 2, tidewater 3, tidewater 4, first-wilds 3: tracker path, direction, step count and "Right here" text (FIX-PROGRESS).
- fjord 3, the mid-road Hut mender is never signposted: TOWNLIFE-* or FIX-PROGRESS.
- fjord 4, evolution readiness: a toast already exists (`announceEvolvable`, present in 9e8795e5; 2.5 s), and the party card shows "Can evolve". A longer notice would be FIX-DIALOGUE's. Here: EP first-use note and Glossary entry.
- fjord 7, road trainers look like townsfolk: LEADERS-* or TOWNLIFE-*.

## Roadside healers (owner decision v0.71, integrator brief; base merged: claude/integ-w37 @ 7b6d0714)
- The respawn rule is unchanged: a beaten player wakes at the last mending house used; roadside healers never set it.
- Heal points are read from the regions' triggers (`src/game/slice/healPoints.ts`): any person whose script runs the heal command; one that also sets the respawn is a mending house, the rest are roadside healers. Today the only roadside healer is Caravan medic Idris in Glass Dunes (Starwell). Fjord's "Hut mender" named by the tester is Pinecrest's mending-house healer, a wake-up point; no roadside healer exists on the Gullwick–Pinecrest road. A new `healFolk` anywhere is picked up with no further change.
- Signposting: while any party Kindrel has fainted or is under half HP (outside a mending house), "Next:" adds "Team hurt? Nearest heal: <healer>, <area> (heals, but you wake at mending houses), about N steps." by the walking router within the region, searched once per area.
- After a loss: "You woke in <mending house>, the last mending house you used." and, when the nearest heal from where the battle was lost was a roadside healer, "Nearer heal for next time: <healer> in <area>. They rest your team, though you still wake at a mending house."
- Checks: `tests/sim/campaign/healPoints.test.ts` (every roadside healer is known, placed, never a wake point, and found by the hint from its own area; wake lines); browser check in `tests/e2e/slice/guidance.spec.ts` (hurt hint in Glass Dunes and the post-loss lines), all three projects.

## Heal coverage on routes (owner decision v0.73; base merged: claude/integ-w37 @ 45b33e60)

**Measure** (`src/game/slice/healCoverage.ts`): for every walkable route tile a player can reach from the region's arrival town, the walking distance to the nearest heal point (a mending-house healer or a roadside healer). It uses the walking router's step rule (`tryStep`, seams, warps, gates), with every gate open and every travel capability held, as at the region's end. It is one breadth-first walk per region from all heal points at once. Limit: steps are counted from the heal outward, so one-way ledges can make a tile read a few steps shorter than the walk back.

**Threshold:** `LONG_STRETCH_STEPS = 110`. The median walk from a mending house to its nearest neighbouring house is 107 steps over the eight regions (49 houses), rounded to 110. A route tile farther than that from any heal is a longer walk than a typical town-to-town leg.

**Check:** `tests/sim/campaign/heal-coverage.test.ts`, one case per region, all pinned with `it.fails`. Each TOWNLIFE region track unpins its own case. The test also checks that every reachable route tile is reached by some heal, and that the existing roadside healer counts (Glass Dunes is under the threshold only because of Caravan medic Idris). A third case prints this report.

**Long stretches now (2026-12-09)**: area, farthest walk to a heal, tiles over 110 / route tiles, current nearest heal.

| Region | Worst | Stretches over 110 |
|---|---|---|
| tidewater | 188 | fogreed-maze 188 (199/898; Lantern Market mending house) · cinderfen 128 (233/1452; Upriver Mill) |
| terrace | 158 | dustwind-plateau 158 (1124/1814; Ropehang) · icefall-pass 152 (1519/1566; Mistcloister) · prayer-flag-ridge 124 (159/1586; Mistcloister) · glacier-lake 117 (28/2010; Mirrormere) · barley-terraces 113 (6/1384; Stepvale) |
| starwell | 153 | ember-fields 153 (793/1036; Canyonmouth) |
| fjord | 112 | pine-isles 112 (3/1301; Pinecrest) |
| canopy | 132 | broadgrass-savanna 132 (642/1485; Rootfall) · fernroot-trail 117 (47/1213; Rootfall) |
| sky-shelf | 129 | kiln-atoll 129 (204/815; Driftmere) · lee-scrub 122 (206/948; Driftmere) |
| iron-capital | 207 | frostline-pass 207 (1499/1499; Foundry Ward) · depot-row 168 (1125/1126; Foundry Ward) · slagfield 123 (146/1290; Foundry Ward) |
| first-wilds | 178 | glacier-steps 178 (1750/1750; Stonecircle) · first-nest 162 (709/817; Emberroot) · fossil-cliffs 138 (649/1268; Stonecircle) · origin-tree 133 (416/872; Rootgather) · cinderfall-road 130 (208/1592; Stonecircle) · dawnstep-plain 120 (63/1809; Stonecircle) · heartwood 120 (38/1868; Rootgather) |

The test's failure message for a region gives each stretch's farthest tile coordinates.

### Placement guide for roadside healers (TOWNLIFE region tracks)
1. **Where:** on a walkable tile beside the route's main path, roughly midway along the long stretch, so the farthest tile falls under 110 steps. Put them near a natural rest spot: a camp, a well or spring, a shrine, a bridge end, a cairn, a lookout. Not on a habitat (grass) patch. Never on a path's only lane: the router and the player treat a person as a wall, so leave a road of three tiles at least two tiles clear, and keep every reachability check green.
2. **Script:** add the person to the area (`{ kind: 'npc', id: '<id>', x, y, facing }`) and the trigger `T.healFolk(areaId, npcId, speaker, greeting, farewell)` from `content/_lib/townsfolk.ts`. That is the existing heal command without `setRespawn`, like Caravan medic Idris in `content/regions/starwell/world/scripts.ts`. Never use `T.healer` or `setRespawn`: roadside healers are not wake-up points (v0.71). The guidance picks them up automatically: the "Next:" heal hint while the team is hurt, and the wake-up line after a loss.
3. **Naming:** in the world's own words and the region's voice, a role plus a name, e.g. "Caravan medic Idris" or "Ferry nurse <name>". Two short boxes each. The greeting fits the place; the farewell may point to the next mending house. No franchise words (CLAUDE.md).
4. **Done when:** the region's case in `tests/sim/campaign/heal-coverage.test.ts` passes after unpinning it (`it.fails` → `it`).

## Checks
- `npm run check`: everything passes except `tests/sim/no-grind/no-grind.test.ts` (below). A few slow sims (set-pieces, endgame facilities, champion8, budget) time out only while the e2e suite runs alongside; alone they pass.
- e2e, full suite on the final build: 532 passed, 224 skipped (the specs' own per-project skips), 0 failed, at desktop, phone portrait and phone landscape. This track's spec: `tests/e2e/slice/guidance.spec.ts` (hall lobby and challenge, Next readiness, capture and run odds, term notes, lead marker, glossary).
- Sims: `tests/sim/campaign/hallGuidance.test.ts`, `tests/sim/battle/odds.test.ts` (every region's practice catch, every first partner), `tests/sim/slice/glossary.test.ts`, class pick in `tests/sim/slice/class.test.ts`.

## Known issue
- Resolved: the no-grind arrival-level failure seen on main plus claude/no-grind no longer occurs after merging claude/integ-w37; `npm run check` passes in full (351 files, 5757 tests).

## Not done / limits
- The capture % uses the HP and stamina shares the screen shows (whole percents), so it can differ from the engine's exact odds by a fraction of a point.
- Foe Speed for the Run line is an estimate from the view; when the estimate is wrong, the line can say "Sure" where the engine rolls the chance, or the reverse. The wording says "you look faster" for that reason.
- The hall interior signs in Iron Capital still read only "<Name> Hall." (content owned by LEADERS-*); the lobby names the type itself.
