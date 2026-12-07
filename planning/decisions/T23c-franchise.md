# T23c-franchise — minor decisions

Recorded by the T23c-franchise track session. Each line: decision, rationale.

1. **Scope grew from 19 to 27 families plus a seedgaze check.** The integrator added nocivet (final stage) and the eight B1 re-run families (gristkit, dukehop, twigjab, muckpad, mittenfold, shockbarb, zastrino, shoalgill). Seedgaze was cleared by the re-run and left unchanged.
2. **No franchise names in planning/ either.** CLAUDE.md allows them only in `design/GDD.md`; the review notes describe each change without naming the creature (confirmed by the integrator).
3. **New concepts were checked against the whole catalog, and three first picks were replaced** because they repeated existing families: rheokit's rib-winged gliding lizard (moxling) → gharial river dragon; oastchick's sail-backed running lizard (brewdash) → beaked, brooding dinosaur with a smoking cowl casque; noctkit's aye-aye (maltap) → night monkey.
4. **Body plans changed where the new animal needs it:** nectwade hopper → saurian (a flat sprawled toad exceeds the hopper aspect cap); noctkit quadruped → climber; rheokit drake → saurian; cogwhorl and ammorbit shelled → plant; chandlewisp fungus → swimmer; whambud theropod → avian; pagofin pinniped → swimmer. Every plan stays under the 28-family cap (art tests pass).
5. **Medium and mild families kept their concept** and changed only the cues named by B1 (silhouette, signature feature, colour pattern); dukehop keeps the boxing hare per the integrator's earlier ruling.
6. **Stats and learnsets are unchanged (integrator ruling: art redesigns do not change them).** The shared mechanism from T23c-arach is used: `tools/family-data/pins.ts` holds, for each of the 28 families, the brief text and stage anatomy the generator read on main 5145e1c, so stats, talent paths, learnsets, move plans, teachable tags, habitats and `FormDef.anatomy` are as on main; catalog text follows the new briefs. The first round's hand stat edits and the interim `FORM_OVERRIDES` stat pins were removed. Diff against main 5145e1c over types, base, learnset, movePlan, teachable, talentPaths, talentExtras, evolutions, anatomy and habitats (form and family): 0 across the 28 families (68 forms). No pinned move is impossible: anatomy is pinned with the moves, so every `requires` still holds; the art's own anatomy tags follow the new animals and are not read by gameplay (for example croakbrawl's tail, whambud's beak, chandlewisp's fins). Proposed stat changes for the balance track, none applied:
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
15. **Data follow-ups: pinned gameplay anatomy versus the new art** (integrator ruling: fine under pins, listed for the data and balance tracks). Gameplay reads the pinned `FormDef.anatomy`; the briefs and art carry the new animals' tags. Forms whose two sets differ (gameplay → art):
   - noctkit: gameplay [legs, tail, jaws] vs art [legs, tail, hands, jaws]
   - noctvolt: gameplay [legs, tail, jaws] vs art [legs, tail, hands, jaws]
   - rheokit: gameplay [legs, wings, tail, jaws, claws, horns] vs art [legs, tail, jaws, claws]
   - rheowyrm: gameplay [legs, wings, tail, jaws, claws, horns] vs art [legs, tail, jaws, claws]
   - rheostorm: gameplay [legs, wings, tail, jaws, claws, horns] vs art [legs, tail, jaws, claws]
   - rheoblaze: gameplay [legs, wings, tail, jaws, claws, horns] vs art [legs, tail, jaws, claws]
   - cogwhorl: gameplay [shell, tentacles] vs art [jaws, shell, noLegs]
   - cogchamber: gameplay [shell, tentacles] vs art [jaws, shell, noLegs]
   - cogsage: gameplay [shell, tentacles] vs art [jaws, shell, noLegs]
   - ammorbit: gameplay [shell, tentacles, floating] vs art [roots, tentacles]
   - snugcheek: gameplay [legs, tail, jaws, hands] vs art [legs, jaws, hands]
   - stashcheek: gameplay [legs, tail, jaws, hands] vs art [legs, jaws, hands, claws]
   - whambud: gameplay [legs, tail, jaws, claws] vs art [beak, wings, legs, tail, claws]
   - whamdome: gameplay [legs, tail, jaws, claws] vs art [beak, wings, legs, tail, claws]
   - chandlewisp: gameplay [floating, hands] vs art [fins, tail, noLegs, stinger, floating]
   - croakbrawl: gameplay [hands, legs, jaws] vs art [hands, legs, tail]
   - pagofin: gameplay [fins, jaws, tail] vs art [fins, jaws, tail, noLegs]
   - pagofloe: gameplay [fins, jaws, tail] vs art [fins, jaws, tail, noLegs]
   - pagorime: gameplay [fins, jaws, tail, horns] vs art [fins, jaws, tail, noLegs]
   - xylodrake: gameplay [legs, jaws, horns, hands] vs art [legs, jaws, horns]

   The most visible: the rheokit line keeps wings and horns in gameplay (a wingless, hornless gharial now); cogwhorl and ammorbit keep shell (no shell now); croakbrawl and whambud keep jaws (a bill and a beak now); chandlewisp keeps hands (a fish now).
