# Track LEGENDS (gap-legends): status

GDD §4 (v0.56: 40 legendaries, story-linked ones fought in the story, captured only in the endgame rare expeditions) and §23 (v0.45: legendary encounters, rare expeditions).

## What was done

1. **40 legendary forms, linked.** All 40 forms already existed in `content/families/` (one single-form family per catalog plan slot, `legendary: true`, `obtain: ['legendary']`, art and learnsets from the existing pipeline). No form was created or changed. `content/endgame/legendaries.ts` now names every slot's `formId` (the plan's family), `siteArea` and, for story legendaries, `storyFlag`. No `null` remains.
2. **Sites.** Each legendary has an existing wild area in its home region, chosen by its catalog lore. A story legendary's site is the place of its story battle. All 40 areas already compile and pass the world validators. The sim proves each one reachable from its region gate with the region's own items (`checkReachability`). No new areas were needed, so no climate, diversity or service rules changed.
3. **Story legendaries** (story bible §1 rule 6):

   | Legendary | Form | Story battle (scene) | Flag | Site |
   |---|---|---|---|---|
   | The Elder (Terrace) | Dewmantle | `terrace-elder-crystal` (new battle) | `terrace-elder-calmed` | monastery-cellars |
   | Tomb guardian (Starwell) | Gorgipede | `starwell-confrontation` | `starwell-guardian-calmed` | sun-tombs |
   | Loom's guardian (Canopy) | Mournloom | `canopy-guardian` | `canopy-loom-stopped` | great-sinkhole |
   | The Firstborn (First Wilds) | Yorelume | `first-wilds-firstborn` | `first-wilds-pulse-failed` | origin-tree |

   Each is a one-Kindrel story trainer battle, so it cannot be captured in the story. The trainer defs for the Elder, the tomb guardian and the Firstborn are new in `content/endgame/storyLegendaries.ts`, under the ids their scenes already named. They are registered in the game db (one line in `src/game/slice/game.ts`). Before this, the tomb guardian's and the Firstborn's story battles named trainers the game did not hold. A story legendary's site also requires its story flag.
4. **Expeditions** (`content/endgame/expeditions.ts`):
   - All 40 have a title and a spoiler-free lead.
   - Approach battles draw from the site area's own walking and water habitats, weighted, never a dig spot and never a legendary.
   - Each has a first-capture reward: one evolution catalyst matching the legendary's first type, plus a Comet Fragment for a region's apex.
   - The game layer (`src/game/endgame/expeditions.ts`) no longer has placeholders: the hashed legendary pick and the region-wide approach draw are gone. The wild encounter carries the site area, habitat and climate.
   - The Atlas board shows the expedition's title, destination and lead, and the reward toast.
5. **Capture rules.** These were already enforced by T27's engine:
   - catchable only in expeditions;
   - one throw per expedition;
   - a captured site never reopens, so each legendary is caught once;
   - every site opens after the global championship;
   - an apex opens after its region's other four captures.

   This track adds the story-flag condition for the four story sites. Tests now also check that:
   - no wild habitat holds a legendary;
   - only the four story trainers field one;
   - the reward is granted once and never moves money.
6. **Test start.** `&endgame=1&expedition=<slot>` starts that site's expedition after the epilogue and puts the player in the site area.

## Numbers

- Legendary sites linked: **40 / 40**. Story-linked: **4**. Expeditions with content: **40 / 40**.
- New sim tests:
  - `tests/sim/endgame/legendaries.test.ts`: 13 tests covering the links, the areas, reachability, approach habitats, capture rules, story battles in 10 story-order walks (every 12th of the 120 standard orders) and no placeholder strings.
  - `tests/sim/story-runtime/legendary-expedition.test.ts`: the tomb guardian's expedition end to end (site wildlife, one throw, capture, reward once, site closed).
- Updated tests for the new rule: `tests/sim/endgame/expeditions.test.ts` (+1 story-flag unlock test), `tests/sim/endgame/data.test.ts` and `tests/sim/story-runtime/endgame-expedition.test.ts`. That last save skips the story, so 28 sites are open there until the four story flags are set.
- E2E: `tests/e2e/endgame/legendary.spec.ts` covers the test start at the sun tombs, the approach battles and the tomb guardian's battle (fled). It passes on desktop, phone-portrait and phone-landscape, 9 of 9 with `--repeat-each 3`, at 14–43 s per run against the unchanged 60 s limit.
- `npm run check`: typecheck, lint, layers, purity and namescan pass. The full vitest run passes (261 files; 14 skipped and 1 expected-fail, all pre-existing).

## Minor decisions (rationale)

- **Existing areas as sites.** The GDD allows existing areas. Reusing validated areas keeps world validators and reachability unchanged, and the lore matches.
- **The Elder is Dewmantle.** Its brief names "Mosselder" as an alternate, and its lore is "a sage... said to have planted the first terraces". One line in the Elder scene changed from "where the scales part" to "where the moss parts" to fit the form.
- **The tomb guardian is Gorgipede** ("the wanderer of the canyon tombs"). **The Firstborn is Yorelume**: its lore names it the Firstborn.
- **The Elder's battle** was added to `terrace-elder-crystal`, after the hum and before the clue. Bible §1 rule 6 says the Elder is "met and fought". Terrace had no battle for it.
- **Story sites need their story flag**, besides the global championship, so the link is explicit and testable. In real play the flag is always set by then.
- **First-capture reward.** One type-matched catalyst, plus a Comet Fragment at an apex. The GDD leaves rewards open, and M6 forbids money.
- **The e2e restores the party's HP** through the existing UX-W1 `hurt` test driver between approach battles. It also uses its own fight loop that can pick Rest or Strain, because the shared `fightToEnd` stalls when no move has stamina. That helper was left untouched.

## Deferred

- The expedition does not walk the player to the site in normal play. The hub runs it, as T27/I7 designed. The test start places the player at the site. A world-side journey (warping there on Start) would touch the ENDGAME hub and the world host.
- The other story battles whose trainer ids are still story placeholders, outside this track's scope. Examples: `terrace-ness` versus the data's `te-continuum-ness`, `fjord-hale`, and the `*-championship-final` stand-ins. `tests/sim` has no check that every story battle's trainer exists in the game db. Those battles would throw `unknown trainer` in the running game.

## Integrator ruling needed

1. **The Elder's story battle.** I added it, because the bible says the Elder is "met and fought". This is a story beat addition in Terrace. Confirm, or move it, for example to after the rig is stopped.
2. **The Elder's form and the "moss" line.** Dewmantle, a moss-cloaked langur sage, is the closest Terrace legendary to the Elder. Confirm the one-word line change from "scales" to "moss".
3. **Promontyr** is described as "the story-anchor legendary of the Sky Shelf", but the bible lists only four story legendaries and the Sky Shelf story has no legendary battle. It is a plain expedition site here. Should it get a story battle?
4. **Rewards.** The type-matched catalyst, plus a Comet Fragment at an apex, is my reading. ECON may want different items.
5. **Story placeholder trainers** (see Deferred): which track owns resolving them?
