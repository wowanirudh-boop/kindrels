# Kindrels v0.83 implementation plan

The changes are in the working tree for review. See [design decision §12](../design/GDD.md) and [agent rules](../AGENTS.md).

## Implementation and review

- The opening keeps the illustrated landscape or its gradient visible while the menu loads.
- The [Field Guide](../public/field-guide/index.html) covers 1,245 forms across 392 families. All 461 finals have two predecessors on every path. The original 874 names and numbers remain in place.
- All 139 regular first forms over the limit now total 340. The other 735 existing totals are unchanged. There are 812 physical specialists and 433 special specialists. See [attack choices](decisions/v083-balance.md).
- All eight regions have five legendary lines. The [encounter list](kindrels-v083-encounters.md) gives the habitats and conditions for each of the 80 younger forms. Their encounter odds are separate from capture odds. Legendary evolution costs 125 and 563 evolution points.
- All 371 new forms have painted battle sprites and separate menu icons. The original vector art remains available as a fallback. All 392 families were compared side by side at thumbnail size, and the browser decoded all 2,490 WebP files. The [asset check](../tests/sim/art/raster-sprites.test.ts) requires both files for every form.
- Hard and Master training preserves the last attack matching a form's stronger stat. The [repeat audit](decisions/v083-balance.md) found zero mismatches among 5,493 sampled team members.
- The checks include a [pre-change save](../tests/fixtures/saves/preThreeStage.json), [opening tests](../tests/e2e/slice/opening.spec.ts), [route pacing](decisions/v083-hard-route-pacing.md) and [Starwell battle results](decisions/v083-starwell.md). Release sign-off still requires the full browser suite.

## Approved stat correction

Cap all 139 overpowered regular first forms at 340. Preserve every other existing total.

## Who does what

Use one lead and at most three workers at once. Each row is a separate assignment. Give the worker this file, its row and the relevant section below. Reuse slots between waves. Workers report changed paths, checks run, evidence, unresolved risks and any shared changes needed. No worker pushes or merges.

| Assignment | Recommended model | Effort | Ownership |
|---|---|---|---|
| Lead | Current assistant, final reviewer | medium | Shared files, decisions, integration, guide and final checks |
| A. Opening | GPT-6.2 Sol | medium | index.html, src/game/boot and startup tests |
| B. Balance | GPT-6.2 Sol | medium | Stat generator, role choices, moves, talents and balance tests |
| C. Evolution | GPT-6.2 Sol | medium | Evolution rules, catalog constraints, save compatibility and tests |
| D. Region | GPT-6.2 Sol | medium | Assigned families, art briefs, sprites and region-specific content |
| E. Encounters | GPT-6.2 Sol | medium | Wild selection, capture eligibility and encounter tests |
| F. Independent review | GPT-6.1 Terra | medium | Read-only browser and art review, report defects to owners |

### Order and handoffs

1. Lead records the unmodified catalog by ID, index, family, total, stage, branches, moves and obtain methods. Save representative old-game fixtures and baseline battle results before edits. Use the original revision for comparisons throughout.
2. Run A and B alongside C's read-only audit of progression, saves and story requirements. B owns tools/family-data/build.ts first. C edits it only after B hands it back. Lead owns shared overrides, global lists, generated output and guide publication. Never run competing generators in the shared checkout.
3. After the stat correction, C and E design a complete Tidewater trial with D. Include a single, a branching family and a legendary. Verify both evolution and wild capture before expanding. Keep partial conversions on the working branch. Enforce the new rules on converted families immediately and on all families before release. Never disable existing checks to accommodate a partial batch.
4. Finish Tidewater, then assign up to three distinct regions per wave. Only the home region owns a shared family. E applies encounter changes after the relevant D handoff. Lead integrates one batch at a time, regenerates data and guide, and runs checks. F reviews each integrated batch. Return failures to the original worker.

## A. Opening

Remove the GAME_TITLE drawing and resize/font redraws in BootScene.ts. Keep the scene required by main.ts. Reuse the landscape from titleArt.ts in the first page paint with a matching gradient while the image loads. Show a subtle animated indicator. Reveal title, creatures and controls together when mountTitle is ready. No fixed delay, duplicate menu or hidden controls taking input. A missing image must still allow play.

Verify with an uncached slow load and a repeat load. Capture the first frame, transition and ready menu. Check resize, keyboard, touch, New game, Options and returning to title. Reject any text-only frame, blank gap or stuck indicator.

## B. Physical and special roles

The original guide contains 874 forms. 794 fail strict specialisation. Check every form, including new forms and branches. Choose the main attack from existing moves, talents, strengths and intended role. Resolve ties deliberately. Preserve defensive and support identities. The main attack need not be the highest stat.

For each form, reduce the weaker attack only as needed for a useful role. Keep it at least 20 and strictly below HP, both defenses, speed and the main attack. Allocate every removed point to the other stats, favouring speed for fast attackers, durability for tanks and the primary attack for heavy hitters. Respect individual caps of 180 regular and 200 legendary. Preserve each original total except the approved 139 reductions. Reject a tied minimum, zero, missing points or a cap breach. Test these failures and compare by original ID.

Change the generator and explicit overrides, never just generated data.ts. Review usable matching attacks at first acquisition and after each evolution, including trainer loadouts. Preserve utility moves. Compare equal-level battles and campaign results against baseline by role, region and difficulty. Investigate sudden knockouts, unusable move sets and difficulty spikes before sign-off. Stat checks alone cannot prove viability.

## C and D. Evolution and content

Keep all 392 families, original IDs, index numbers, names, existing sprites and 461 finals. Assign new unique indexes after the current maximum. Preserve all 137 existing third-stage finals. Prepend two forms to each of 94 singles, including 40 legendaries. Insert one shared middle into each of 183 two-stage families covering 230 finals. Retain the original starting form and place existing branch conditions on the choice of final. Verify each alternative remains reachable. Example — Aerofuzz evolves into one new middle, then Aerosilk or Aerolumen with the existing weather choice.

| Home region | Singles | Two-stage families | New forms |
|---|---:|---:|---:|
| tidewater | 12 | 22 | 46 |
| terrace | 12 | 24 | 48 |
| starwell | 10 | 24 | 44 |
| fjord | 13 | 22 | 48 |
| canopy | 11 | 22 | 44 |
| sky-shelf | 12 | 22 | 46 |
| iron-capital | 11 | 23 | 45 |
| first-wilds | 13 | 24 | 50 |
| Total | 94 | 183 | 371 |

Use §12 bands and at least 60 points gained per evolution. For any middle, the lower bound is the greater of its stage minimum and first total plus 60. The upper bound is the lesser of its stage maximum and the lowest reachable final total minus 60. Report impossible ranges. Validate every path, including branches. Reject cycles, skipped stages and unreachable forms.

Update content/catalog/plan.json, family briefs, generation rules, overrides, evolution checks and all dependent counts together. Distinguish legendary lineage from final-only privileges, encounter rules and story flags. Test slower legendary evolution using a trial of 25% more evolution points per step than comparable regular lines. This is a tuning proposal. Check normal campaign progression without repetitive battles before settling the thresholds.

Each new form needs an original name, distinct age-appropriate silhouette, finished transparent WebP sprite, description, types, stats, moves, talents, evolution conditions and obtainable location or method. Compare all stages side by side at game and guide sizes. Reject resized copies, broken images and placeholders. Review existing early single-form encounters, starters, gifts, trainers and quests for unintended final-form shortcuts. Escalate any required story change.

Load old saves containing a former single, a branching starter with earned evolution points, an evolved form and a caught legendary. Verify party, storage, learned moves, progress, guide discoveries and story flags survive save and reload. Never demote owned forms or grant new discoveries automatically.

## E. Rare encounters

Five legendary families per home region. Give each first form a reachable early habitat and each middle a suitable habitat in that region. Use one eligible legendary family per encounter pool so five families cannot multiply the odds. Target 0.5% first stage and 0.1% middle per eligible wild encounter, before the separate capture attempt. Preserve the relative odds of ordinary encounters. Keep existing special final encounters and allow evolution. Early catches must not consume or complete the special encounter.

List region, location, conditions and actual odds for all 80 young legendary forms. Test exact selection boundaries and total probabilities, then play through a controlled encounter, capture, evolution and reload. Verify ineligible locations cannot select those forms. Check existing duplicate and quest rules for conflicts before changing them.

## Lead release checklist

- Compare original and final data. Expect 1,245 obtainable forms, 392 families, 461 finals, 40 legendary families and 80 younger legendary forms. Confirm every total of 500 or higher sits exactly two evolutions from its root.
- Regenerate affected families with npm run family:data using the repository's family arguments. Run npm run field-guide after each integrated change. Check public/field-guide/data.json and the visible guide for correct version, counts, artwork, stats, locations, paths and moves. Check the hardcoded version in tools/field-guide/build.ts. Include guide updates with the change.
- Run npm run check, npm run build and npm run e2e. Run browser tests serially across workers. Update only assertions directly superseded by the approved decision. Never relax timeouts or thresholds or refresh difficulty results without the required approval.
- Record before/after battle results, old-save checks, opening captures and region completion. Block release on any missing asset, invalid path, lost save progress, failed check or unresolved owner decision.
