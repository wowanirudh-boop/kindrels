# T23c-franchise — minor decisions

Recorded by the T23c-franchise track session. Each line: decision, rationale.

1. **Scope grew from 19 to 27 families plus a seedgaze check.** The integrator added nocivet (final stage) and the eight B1 re-run families (gristkit, dukehop, twigjab, muckpad, mittenfold, shockbarb, zastrino, shoalgill). Seedgaze was cleared by the re-run and left unchanged.
2. **No franchise names in planning/ either.** CLAUDE.md allows them only in `design/GDD.md`; the review notes describe each change without naming the creature (confirmed by the integrator).
3. **New concepts were checked against the whole catalog, and three first picks were replaced** because they repeated existing families: rheokit's rib-winged gliding lizard (moxling) → gharial river dragon; oastchick's sail-backed running lizard (brewdash) → beaked, brooding dinosaur with a smoking cowl casque; noctkit's aye-aye (maltap) → night monkey.
4. **Body plans changed where the new animal needs it:** nectwade hopper → saurian (a flat sprawled toad exceeds the hopper aspect cap); noctkit quadruped → climber; rheokit drake → saurian; cogwhorl and ammorbit shelled → plant; chandlewisp fungus → swimmer; whambud theropod → avian; pagofin pinniped → swimmer. Every plan stays under the 28-family cap (art tests pass).
5. **Medium and mild families kept their concept** and changed only the cues named by B1 (silhouette, signature feature, colour pattern); dukehop keeps the boxing hare per the integrator's earlier ruling.
6. **Stats are unchanged (integrator ruling: art redesigns do not change stats).** New briefs, anatomy and wording moved the generated spreads of 53 forms (totals unchanged), and the first round hand-edited four of them. All of that is reverted: each moved form keeps its pre-redesign base in `FORM_OVERRIDES` (`tools/family-data/overrides.ts`), so a regenerate reproduces the old stats. Narwee, a pilot family, is covered the same way. Learnsets still follow the new briefs where the anatomy tags changed (for example croakbrawl jaws → tail drops the bite and sound teachables; whambud jaws → beak); see the data diffs. Proposed stat changes for the balance track, none applied:
   - elmsprig line: defence above attack (the bark rump shield is its whole defence);
   - hoopcoil, hoopmarch: defence above attack (armoured keels);
   - rheoblaze: slower and bulkier than the electric line (a heavy forge variant, not a glider);
   - pagofloe: faster than pagofin and pagorime (the lean darting hunter);
   - narwee: lean calf rather than bulky (higher speed, lower HP);
   - squallow and gristkit as generated: no change proposed.
7. **Habitats edited where the old ones no longer fit:** nectwade (canopy → forest pools; it is fully aquatic) and rheokit (storm ledges → rivers, moorings, estuary). Catalog slots and regions are unchanged.
8. **Rename waves merged mid-track** (claude/integ-names 13b4eea: candlecap → chandlewisp, jadespine → jadethorn, jadebloom → jadeleaf; claude/integ-w14 9daa112: jadeleaf → jadefrond). The jadebud art conflict was resolved by keeping the redesigned art under the new id. No other renames were made; name proposals are in the review notes.
9. **`tests/sim/art/kit-offset.test.ts` updated** (outside the owned paths, test data only, approved by the integrator): muckpad, twigjab and oastchick no longer use `legacyOffset`, so their families and forms (families muckpad, twigjab, oastchick; forms muckpad, muckbloom, twigbrawl, oastrunner, oastcrown, oastvolt) were removed from the pinned lists (26 → 20 forms). Without it the test fails on any redraw of a pinned family.
10. **Rig-frame fixes:** croakbrawl's crown line and sluicegill's barbels (shortened 18 → 12) were pulled inside the frame so the bakery rig-layer test passes.
11. **Generated art manifest regenerated** (`node tools/budget/manifest.mjs` → `src/game/art/bake/manifest.generated.ts`); no hand edits. The integrator regenerates it again on merge.
12. **Before/after sheets** use the T23b-d method (line-up band, before above after, 75%), quantised to 256 colours to stay small (all under 100 KB).
13. **Twigbrawl catalog text** in `tools/family-data/overrides.ts` now matches the stick-mantis art (approved by the integrator).
14. **Review fixes after the integrator's look:** nectwade hind legs anchored by thighs; rheokit hatchling without the mooring post and Rheowyrm belly-down; cogwhorl stage-1 head and eyes enlarged; squallow redrawn in side view. Grades for every family are in the review notes.
