# T1w — Creature style v2, revision 2: reach the MVP's richness

**Model:** Opus. **Depends on:** T1v (merged in PR #38). **Read first:**
- `planning/tracks/T1v.md` (the owner's direction, quoted there);
- `planning/art-review/pilot-a-v2/pilot-a-v2.md` and its PNGs (`mvp-compare.png`, `contact-sheet.png`, `v1-v2.png`, `size-compare.png`);
- `planning/creature-design.md` §3.2 (style guide v2) and §3.7.

## Why this track exists

The owner delegated art review to the integrator. Verdict on v2: it is a clear step up (volume, gloss, eyes, palette variety). It does not yet meet the owner's bar ("the MVP version is better"). T1v's own report agrees: "v2 is cleaner and bolder at 48–64 px but still plainer at card and battle size... It has not reached MVP richness."

Specific problems, from `mvp-compare.png` and `contact-sheet.png`:
1. **Outlines are too heavy.** Every shape carries the same thick dark outline, so forms read as stickers. In the MVP the outline is thinner, and its interior lines are finer still.
2. **Little interior structure.** The MVP builds forms from overlapping parts: separate thigh and shin, toes or claws, fur tufts at the joints, a cheek ruff, layered wing feathers, a separate muzzle. v2 bodies are mostly one fill per piece.
3. **Toy-like designs.** Several families read as objects with faces rather than creatures:
   - Raggard and Pennantom (flags);
   - Zapsand and Glasstorm (bricks on legs);
   - Dropod and Stiltsprout (seeds with faces).

   The owner's word was "cartoonish", and these are the most cartoonish. Make them living things whose concept survives: a ghost that wears or haunts a cloth, a rock creature with real anatomy, a seed creature with a body.
4. **The size is too small for the finish.** Adopt T1v's size proposal: `SIZE_TABLE` becomes `88 × 1.2^k` (xs 88, s 106, m 127, l 152, xl 182, colossal 219 px at the 720 px reference). The integrator accepts it; log it as yours.
5. **Weak spots T1v named itself:**
   - Hushfang's silhouette;
   - Raydrake's stuck-on neck;
   - the small-change families (Brimbub, Raggard, Nutgrub, Seedroller, Grovescarab);
   - the ray, moth and mantid yardsticks.

## Goal
- **Rendering.**
  - Thinner outer outline, and finer interior lines with weight variation. Measure the MVP's outline as a percentage of creature height at battle size and match it within ±25%.
  - Keep the icon level of detail, so 48–64 px stays clean. The 1.5 px floor at 48 px stays.
- **Lint and caps.** Raise the authored caps as needed for layered parts: primitives, patches and interior lines. Measure the MVP medians again and land closer to them than v2 did, while §3.1's bans stay in force: no worn accessories, no stickers, no blush or whiskers off-anatomy. Report old cap, new cap and reason for each.
- **Plans.** Give the plan kit sub-part helpers: jointed limbs, toes and claws, tufts, layered feathers, muzzles. Variety must still come from mass and anatomy; a helper is not an 82-parameter kit.
- **Redraw all 12 pilot families (30 forms)** and the 32 yardsticks to this bar. Redesign the toy-like families above.
- **Size.** Change `SIZE_TABLE` as above. Then run, in this order, and report each:
  1. T17's battle layout tests (`src/game/battle/layout.test.ts`) and the battle e2e. If a layout test fails only because the heights changed, you may adjust that test's expectations. Any layout code change goes to the integrator first.
  2. The `kindrel.e2e.mjs` xl height target.
  3. The 250 ms bake budget. If it is exceeded, report the numbers and propose a fix such as lower rig raster resolution; do not change T11's budgets yourself.
- **Review packet** under `planning/art-review/pilot-a-v3/`, with the same sheets as v2, including MVP beside v3 at the same pixel sizes, and a v2 beside v3 sheet.

## Owned paths
- Same as T1v: `src/engine/art-render/`, `tools/art-review/`, `content/art/`, `content/families/<the 12 pilot families>`, `planning/art-review/`, `planning/creature-design.md` §3.2 and §3.7.
- `src/contracts/art.ts`: additive changes only.
- `SIZE_TABLE` in `src/engine/art-render/style.ts`, and the expectations of tests that pin the old heights.

## Acceptance
- `npm run check`, `npm run build` and e2e green.
- All 30 forms and 32 yardsticks pass lint and gates 0–4, plus the batch checks.
- **Your judgment, checked in screenshots:** at 160 px and at 180 px, a v3 form beside an MVP form looks equally finished. Say plainly where it does not.
- The bake budget and the battle layout results are reported.

## Report
PR and CI; outline and cap measurements; the size change and its effects; the redesigned families (before and after); weak spots; minor decisions.
