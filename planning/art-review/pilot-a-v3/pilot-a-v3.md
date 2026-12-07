# Pilot A in style v3 — art review record

Batch: `pilot-a-v3` (the same 12 families and 30 forms as pilot A, redrawn in style v3, creature-design §3.2 v3), 2026-12-07, `method: code-vector`.

Review packet page: `review.html` is **not committed** this time. It is 4.2 MB of inline SVG, and with it the repository name scan (`tools/namescan`, 30 s test timeout) went from 12 s to 23 s. Regenerate it locally with the command below; its tables (stage overlap, look-alikes, batch checks) are copied into this record.

PNG sheets:
- [`contact-sheet.png`](contact-sheet.png): card size;
- [`contact-sheet-icons.png`](contact-sheet-icons.png): 48 and 64 px;
- [`silhouettes.png`](silhouettes.png);
- [`lineup.png`](lineup.png): battle size against the grey yardsticks;
- [`v2-v3.png`](v2-v3.png): every form's v2 card beside its v3 card;
- [`yardsticks.png`](yardsticks.png): all 32 body-plan yardsticks on one sheet;
- [`mvp-compare.png`](mvp-compare.png): eight MVP creatures beside eight v3 creatures at 48, 64 and 160 px boxes, and at 180 px tall;
- [`size-compare.png`](size-compare.png): v2 at its old size table, v3 at the new one, and the MVP's battle heights.

`v2-forms.json` is a frozen snapshot of the v2 card SVGs (rendered from the T1v head), used by the packet for the v2 view.

To regenerate, run `node tools/art-review/run.mjs packet x planning/art-review/pilot-a-v3`, then delete the sheet `.html` files (and `review.html`, unless the name scan is changed to skip generated pages). The two comparison PNGs come from a one-off script that reads the read-only MVP repo; they are kept as images only and no MVP art source is copied here.

## What changed

**Rendering, all forms.**
- The outline is 1.9% of the drawn height on cards and the rig (1.5 px floor; caps 2.2 px card, 3.5 px rig); icons keep 2 px. At battle size: xs 1.67 px, s 2.0, m 2.41, l 2.89, xl 3.46, colossal 3.5 (v2: 3 px on everything). The MVP measures 1.93% of creature height (median of 228 forms).
- Interior lines are half the outline (v2: 0.6), 1 px floor on cards and the rig, 1.5 px at icon size.
- Sub-parts (`inner`) are drawn over their piece with a finer outline: haunches, paws, hooves, toes, claws, tufts, muzzles, feathers, plates. At icon size they merge.
- The size table is 88 × 1.2^k (xs 88 … colossal 219 px).

| Family | Plan | v3 changes |
|---|---|---|
| Slateling → Ledgehorn → Tierback | ungulate | Jointed legs (haunch, cannon bone, hoof with a seam), wool curls, forelocks, a separate muzzle with a nose, cream beards on the later stages, seams under each ridge step, horn growth rings. |
| Curlguard → Platefist | biped | Pangolin scales as shingled rows instead of one patterned mass; forearms with scalloped seams, cream palms and three curved claws; a separate muzzle; clawed feet. |
| Puffwick → Beaconbill | avian | Layered wing feathers and tail feathers, webbed feet with toe seams, bill seams and a gape rosette. |
| Sandsift → Duneloop → Starcoil | serpent | A cream belly band with scute lines along the whole body, a jaw with a mouth line; the brow plate is gone. Still the lightest family (28–35 shapes). |
| Narwee → Spirewhal | swimmer | Flipper seams, throat grooves, tusk rings, faceted ice spire, a fluke with a centre seam. The melon patch is gone. |
| Nutgrub → Seedroller → Grovescarab | insect | **Reworked.** Nutgrub is a segmented grub with prolegs, small jointed legs and mandibles holding a capped nut. Seedroller and Grovescarab get jointed legs with tarsal hooks, a pronotum, antennae and a ringed horn; the seed and leaf get a cap and midrib. |
| Brimbub → Brimboil | blob | **Reworked.** A flame with a hot core, inner bubbles, arms with finger nubs, more flame tongues on Brimboil. The drips are gone (they read as pegs). |
| Raggard → Pennantom | floater | **Redesigned** (see below). |
| Dripseed → Stiltsprout → Mangrovern | plant | **Redesigned** (see below). |
| Zapsand → Glasstorm | mineral | **Redesigned** (see below). |
| Kiteray → Raydrake → Vaultmanta | ray | Horn ridges, a tail fin, a ray head with a jaw, fin rays and a coral wing edge. Raydrake's body path now flows into the neck (the stuck-on neck is fixed) and its legs are jointed. |
| Echolet → Choirwing \| Hushfang | chiropter | Membranes with finger bones and a thumb claw, muzzles, head tufts. **Hushfang reworked:** it walks on its folded wings with the elbows raised high, smaller swept-back ears, clawed limbs, a mask and fangs. |

### Redesigned families (before → after)

- **Raggard → Pennantom.** v2: a flag with a face (a stripe, a tattered hem, eyes on the cloth). v3: a ghost stoat whose back half *is* the tattered pennant it haunts: a furred head with a cheek ruff, ears and a muzzle, two forepaws, the indigo stripe and white hoist on the cloth. Pennantom is a long ghost marten streaming into a swallow-tailed banner with sky-blue streamers. Concept kept: a lost pennant that drifts as a ghost.
- **Zapsand → Glasstorm.** v2: a sandstone brick on stub legs with a glass bolt. v3: Zapsand is a low sandstone lizard (plated back with strata, a jaw, a tail, clawed legs) with one forked glass tube growing from its back. Glasstorm stands up into a heavy-shouldered stone beast with long clawed arms, carrying a three-branch glass storm tree with a spark. Concept kept: lightning frozen into glass in desert sand.
- **Dripseed → Stiltsprout.** v2: a pod with a face on root nubs, then the pod on three stilts. v3: Dripseed is a seedling creature (pod body, leafy head, a leaf arm, two root legs with rootlets, its brown propagule tip as a tail). Stiltsprout is a sprout on three jointed stilt roots with a neck and a leaf wing, wet to the teal waterline. Mangrovern keeps its v2 shape with bark seams, a bark brow, a moss beard, a layered leaf crown and rootlets.

## Gates

**Gate 0 (briefs).** Raggard (v4), Zapsand (v4), Dripseed (v3) and Echolet (v3) briefs are updated for the redesigns: concept, hook, anchors, stage changes, anatomy (Zapsand adds `jaws`, `tail`, `claws`; Glasstorm `jaws`, `hands`, `claws`; Dripseed `tail`, `hands`; Stiltsprout `hands`). Every art module's `provenance.briefVersion` now equals its brief's version.

**Gate 1 (silhouette).** All 30 forms and 32 yardsticks pass lint v3 with no errors; every hook adds ≥ 2% of the 64 px silhouette; stage IoU ≤ 0.85 everywhere; the roster look-alike check flags nothing. The blind check by a fresh session was **not run**.

| Family | Stage-to-stage overlap |
|---|---|
| Slateling | 47% · 61% · 56% |
| Curlguard | 54% |
| Puffwick | 54% |
| Sandsift | 60% · 40% · 36% |
| Narwee | 52% |
| Nutgrub | 45% · 41% · 59% |
| Brimbub | 73% |
| Raggard | 63% |
| Dripseed | 30% · 39% · 34% |
| Zapsand | 35% |
| Kiteray | 49% · 59% · 55% |
| Echolet | 51% · 51% · 46% |

**Gate 2 (line-up).** Heights are exact by class at the new table. The browser check measures Spirewhal at 183 px and Vaultmanta at 182 px (target 182 ± 5).

**Gate 3 (type readability).** Shape cues are declared for every primary type; the 48 px level-of-detail test passes (nothing under 1.5 px); the v3 render caps pass. The blind 64 px type quiz was **not run** (packet §6 has it).

**Gate 4 (look-alike).** No roster flags. Nearest pair worth watching: Platefist–Glasstorm, 64% overlap and ΔE 14 (both upright, red-brown, long-armed). The blind session was **not run**.

**Gate 5 (batch checks).** Palette spread and plan share pass; no same-plan look-alikes (12 plans for 12 families).

## Measurements

Card renders per form (primitives, interior lines, marks, shapes, colours, gradients, opacity layers):

| | v2 median | v3 median | v3 max | MVP median | v3 cap |
|---|---|---|---|---|---|
| authored primitives | 11 | 25 | 52 | — | 64 |
| interior lines | 2 | 7 | 19 | — | 24 |
| marks | 1 | 1 | 5 | — | 6 |
| shapes | 37 | 63 | 139 | 99 | 160 |
| colours | 11 | 11 | 12 | 35 | 22 |
| gradients | 5 | 6 | 9 | 11 | 12 |
| opacity layers | 2 | 3 | 8 | 34 | 8 |

Yardsticks: primitives median 10 (max 29), shapes median 31 (max 77).

Source size of each family's `art.ts`: 4.3–8.2 KB (narwee 4.3 … slateling 8.2). The 8 KB source budget is raised to 10 KB; it is reported, not linted.

Bake budget: see the PR (measured in Chromium with `node src/game/art/kindrel/kindrel.e2e.mjs`).

## Judgment beside the MVP (160 px and 180 px)

Looked at in `mvp-compare.png`, `contact-sheet.png` and `size-compare.png`:
- **Equal or close:** Ledgehorn beside Banditail, Beaconbill beside Rimeplume, Grovescarab beside Crucibeetle, Echolet beside Prickit, Glasstorm beside Settmaul, Dripseed beside Budkit. Outline weight now matches; v3 has comparable part structure (jointed legs, paws, claws, muzzles) and is cleaner at 48–64 px.
- **Not equal:** the MVP still has more surface texture at 180 px (Crucibeetle's lava cracks and heat lines, Banditail's ringed tail), and more opacity effects, which v3 caps on purpose. The serpents (28–35 shapes), Narwee and Kiteray remain plainer than the MVP at 180 px. Raggard's cloth half is still boxy beside Shadepup. Hushfang's silhouette is better (wings as forelegs) but still lumpy, with a peak where the elbows meet.
- **Yardsticks** got automatic paws and hand detail on ray, moth and mantid only; they are grey references, not finished creatures.

## Known weak spots

- Serpents, Narwee and Kiteray are the lightest forms and the most likely to read as plain.
- Raggard and Pennantom: the head and paws make them creatures, but the cloth half is still a rectangle in solid black.
- Hushfang: silhouette lumpy, with an elbow peak.
- Platefist and Glasstorm are close in pose and colour (watch this in later batches).
- Brimbub–Brimboil stage IoU stays at 73% (under the 85% cap).
