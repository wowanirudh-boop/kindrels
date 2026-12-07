# Creature production (T23, batches P01–P16)

**Model:** Opus. **Owner direction (2026-12-07):** produce the whole catalog as fast as possible on parallel cloud machines. Style v3 is accepted (integrator review); there is no human illustrator and the owner delegated art review, so **your own honest visual review is the quality gate**.

## Read first
- `planning/creature-design.md` §3.2 (style guide, v3), §3.4 (family brief template), §3.5 (catalog plan), §3.6 (naming rules), §3.7 (review gates);
- `planning/art-review/pilot-a-v3/` (sheets and `pilot-a-v3.md`): the bar. **Ledgehorn, Beaconbill, Grovescarab, Echolet and Glasstorm** are at the accepted finish; Raggard/Pennantom (object with a face), Hushfang (tent wings) and the plain serpents are the failures to avoid;
- `content/families/*` (pilot A: `art.ts` + `brief.ts`), `content/art/plans/` and `kit.ts` (v3 helpers: limb, claws, tuft, feathers, muzzle, earLeaf, scaleRows, tubeBelly, jointLeg, sub);
- `src/contracts/form.ts` (`FamilyData`, `FormDef`), `design/GDD.md` §4 (region identity, 19 types, diversity) and the region's sketch in `planning/world-regions.md` §9.

## Your batch
Your slot list is `planning/production/<batch>.md`: the exact catalog slots (family kind, shape, regions, and per form the stage, role and types). Fill **exactly** those slots; never take another batch's slots. Ids: family and form ids are the kebab-case of the names.

**Names** start with your reserved letters only (in the slot file), so 16 batches never collide. Follow §3.6 (pronounceable, no real-world brand or franchise names; the name scan must pass).

## Phase 1 — design and art (most of the time)
For each family: `brief.ts` (concept: a real animal or plant reading with an element, anatomy tags, habitat, region flavour) and `art.ts` for every form, evolution lines reading as one creature growing.
- **Use sub-agents** on your machine: for example 4 sub-agents of about 5–6 families each, working in separate family folders. You then integrate, render and review everything yourself.
- **Body plans:** use each of the 32 plans at most once in your batch, except up to 3 plans twice. Prefer variety of mass and posture.
- **Legendary slots** (shape `legendary`): single striking forms, size class l–colossal, more detail budget.
- **Review loop (mandatory):** render your batch's contact sheet, icons (48/64) and silhouettes with the review tooling, **open the PNGs and look at them**, and redraw anything that is an object with a face, a blob, a near-copy of another family, or plainer than the accepted pilot families. Record a one-line judgment per family in `planning/art-review/production/<batch>.md`, with the sheets in that folder (PNG only; no HTML over 1 MB).
- All gates 0–4, lint v3 and batch checks pass.

## Phase 2 — family data
Each family also needs its `FamilyData` (stats, learnsets, evolutions, talent paths, habitats, obtain methods, catalog text). A shared generator is being built in parallel (`tools/family-data/`, track D0, on its way to main). When the integrator tells you it has merged (or you see it on main), merge main into your branch and run it for your slots; then hand-check the output for sense (a fire lizard learns fire moves, stage-2 stats exceed stage 1, legendaries are flagged). If it has not landed when your art is done, open your PR with art only and say so; the data can follow in a second commit.

## Owned paths
`content/families/<your families>/`, `planning/art-review/production/<batch>.*`. Do not edit `src/engine/art-render/`, the plan kit, caps, `content/catalog/plan.json`, other families, or any shared file. If the content index needs a change for your families to load, do not make it; the integrator does.

## Acceptance
- Every slot in your list filled, every form passing gates, lint v3 and batch checks.
- Your review record and sheets committed.
- `npm run check`, `npm run build` green.
