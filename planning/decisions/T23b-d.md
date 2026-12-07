# T23b share d — minor decisions (batches P13–P16)

Recorded by the share-d track session. Each line: decision, rationale.

1. **Which repeat to keep.** For each concept repeat, the copy kept is the one the review records judge strongest:
   - walrus: Kragtusk (P07, "strong presence"), so Slushtusk (P13), Tuskpup (P14) and Zastrusk (P16) get new concepts;
   - mantis-shrimp boxer, star-nosed mole, rolling armadillo, meerkat, mushroom with a face: the copy outside share d is kept or is another share's call, so Shockprawn, Asterfist, Vanacurl, Tickeen, Twinkcap and Zoltspore get new concepts;
   - boxing hare: **Sedgejab (P13) is kept** ("at the bar, Stookjab strongest") over Dukehop (P03, "stages barely change"). Sedgejab is not changed here; Dukehop belongs to the share holding P03.
2. **Renames change display names only; ids stay.** §3.6 says ids are fixed and display names may change. Keeping ids avoids edits to region habitats and trainers that other tracks own. Renamed: Shockprawn → Shockfin, Smashprawn → Shockveil (id `shockprawn`, `smashprawn`); Zastrusk → Zastrino (`zastrusk`); Twinkcap → Twinkgeck (`twinkcap`); Zoltspore → Zoltpillar (`zoltspore`). Each new name is ≥ 3 edits from every other catalog name and shares no 5-letter prefix with another family. The per-name web and trademark searches (§3.6) were not run.
3. **Names kept when they still fit the new concept:** Slushtusk (giant beaver: long ice incisors), Asterfist (anteater with claw-fists), Tickeen/Ticksentry (magpie sentinel), Seedgaze/Swivelgaze (owl), Yewcurl line (curled burrower), and all flat-line families.
4. **Body plans changed where the new animal needs it:** Twinkcap fungus → saurian; Zoltspore fungus → myriapod; Slushtusk pinniped → quadruped; Zastrusk pinniped → heavy; Tuskpup pinniped → quadruped; Shockprawn crustacean → swimmer; Tickeen biped → avian; Seedgaze plant → avian; Yewcurl plant → heavy. All plans stay under the 28-family cap (the art tests pass).
5. **Slushtusk keeps one visible eye** (side profile under a heavy brow) despite the lint eye-count warning (a warning, not an error): two side-by-side eyes read as goofy on the legendary.
6. **Colour-share warnings accepted** where the extra colour is the type cue (Yewcurl and Yewfrond leaf accent 20–22%).
7. **Before/after sheets** are the line-up band of `tools/art-review` previews (before = commit b60c783), stacked and scaled to 75%, to keep the PNGs small.
8. **Generated art manifest regenerated** (`node tools/budget/manifest.mjs` → `src/game/art/bake/manifest.generated.ts`). It is outside the share's owned paths but is generated from the family art, and the manifest and bakery tests fail without it. No hand edits.
9. **Tuskpup became a water deer, not a beaver.** Its first redesign (a beaver) collided with Slushtusk's giant beaver, drawn in parallel. It was redrawn in a short final round; Tuskfloe still reads close to a seal and is flagged for a follow-up.
10. **Sluicegill raised and its barbels shortened** so the rig layers stay inside the frame (bakery test).
