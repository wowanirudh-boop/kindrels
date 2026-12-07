# Pilot A in style v2 — art review record

Batch: `pilot-a-v2` (the same 12 families and 30 forms as pilot A, redrawn in style v2, creature-design §3.2 v2), 2026-12-07, `method: code-vector`.

Review packet: [`review.html`](review.html). Creature images are inline SVG; sections 8 and 9 show the two comparison PNGs saved beside it.

PNG sheets:
- [`contact-sheet.png`](contact-sheet.png): card size;
- [`contact-sheet-icons.png`](contact-sheet-icons.png): 48 and 64 px;
- [`silhouettes.png`](silhouettes.png);
- [`lineup.png`](lineup.png): battle size against the grey yardsticks;
- [`v1-v2.png`](v1-v2.png): every form's v1 card beside its v2 card;
- [`yardsticks.png`](yardsticks.png): all 32 body-plan yardsticks on one sheet;
- [`mvp-compare.png`](mvp-compare.png): four MVP creatures beside four v2 creatures at 48, 64 and 160 px boxes, and at 180 px tall;
- [`size-compare.png`](size-compare.png): battle heights now, at the proposed table, and the MVP's.

`v1-forms.json` is a frozen snapshot of the v1 card SVGs, used by the packet for the v1 view.

To regenerate, run `node tools/art-review/run.mjs packet x planning/art-review/pilot-a-v2`, then delete the sheet `.html` files. The two comparison PNGs come from a one-off script that reads the read-only MVP repo; they are kept as images only and no MVP art source is copied here.

## What changed per family

| Family | Plan | v2 changes |
|---|---|---|
| Slateling → Ledgehorn → Tierback | quadruped → **ungulate** | Oat wool on fur, a charcoal face and legs, slender cannon bones on amber hooves, a stone ridge as the hook, glossy horns, and sleepy lidded eyes. The palette moves away from tan. |
| Curlguard → Platefist | biped | A pangolin: brick-red glossy scale plates with scalloped seams, and paws with three steel claws. No worn gear, and the brass rings are gone. Keen eyes with amber irises. |
| Puffwick → Beaconbill | avian | Webbed feet, a fur body, a glossy banded bill as the hook, a gel lamp, and wide eyes. |
| Sandsift → Duneloop → Starcoil | serpent | Terracotta replaces sand. Glossy, with a belly on the head, spots on the coils, and slit eyes. |
| Narwee → Spirewhal | swimmer | Glossy body with a white belly, a grooved tusk and spire as the hook, dapples on the back, and gentle eyes. |
| Nutgrub → Seedroller → Grovescarab | insect | A glossy banded grub, chitin shells with a belly, and glossy seeds as the hook. |
| Brimbub → Brimboil | blob | Gel throughout (bubbles, flame, fumes). The cheek spot is removed. |
| Raggard → Pennantom | floater | Cloth folds as interior lines and wide eyes. |
| Dripseed → Stiltsprout → Mangrovern | plant | Stiltsprout now stands tall and narrow on three straight stilts. Mangrovern is wide and low: a broad trunk under a four-leaf crown on a fan of five arching roots (stage IoU 43% → 32%). Waterline bellies, glossy leaves. |
| Zapsand → Glasstorm | mineral | Rose sandstone replaces tan, with stone surfaces, pale strata bands and gel glass. The floating brow lines become stern lids. |
| Kiteray → Raydrake → Vaultmanta | drake → **ray** | Kiteray's feet become two coral fin tassels that read at 48 px. Raydrake's two overlapping folded wings become one clean diamond wing, so it no longer reads as busy at icon size. Vaultmanta is now one vast diamond of wing with cephalic lobes, a coral spine ridge and a horn, so it no longer reads as a seal. |
| Echolet → Choirwing \| Hushfang | round → **chiropter** | A bat line in mauve-grey with plum membranes. Echolet is a furry bat-ball with two small scalloped wings. Choirwing hovers on wide violet-tipped wings. Hushfang stalks low, cloaked in its folded wings. |

## Gates

**Gate 0 (briefs).** Every brief is bumped and updated for the palette, plan, eyes, anchors and stage changes. Kiteray adds the `fins` and `floating` anatomy tags, and Echolet adds `wings`.

**Gate 1 (silhouette).** The automatic checks pass for all 30 forms:
- lint v2 reports no errors;
- every form declares a `role: 'hook'` piece that adds at least 2% of the 64 px silhouette;
- stage IoU is at most 0.85 for every pair (the highest is Brimbub–Brimboil at 73%);
- no cross-family neighbour reaches IoU 0.80 (packet §7, 0 flags).

The blind check by a fresh session was **not run**. The packet has the numbered silhouette quiz (§6).

| Family | Stage-to-stage overlap |
|---|---|
| Slateling | 53% · 64% · 54% |
| Curlguard | 56% |
| Puffwick | 56% |
| Sandsift | 60% · 40% · 36% |
| Narwee | 50% |
| Nutgrub | 44% · 41% · 55% |
| Brimbub | 73% |
| Raggard | 61% |
| Dripseed | 59% · 44% · 32% |
| Zapsand | 49% |
| Kiteray | 45% · 59% · 54% |
| Echolet | 50% · 58% · 49% |

**Gate 2 (line-up).** Heights are exact by class. Spirewhal and Vaultmanta stay `xl` (157 px in the browser check).

**Gate 3 (type readability).**
- Shape cues are declared for every primary type.
- The 48 px level-of-detail test passes: no stroke or detail is under 1.5 px.
- The render caps pass.
- The blind 64 px type quiz was **not run**; the packet has it with a folded answer key (§6).

**Gate 4 (look-alike).** The roster check shows no flags. The franchise blind session was **not run**.

**Gate 5 (batch checks, new).**
- Palette spread passes: no brown/tan family, at most 3 families per 30° sector, and 8 sectors used. The same check fails pilot A v1, which has four brown/tan families, five families in the 60–90° sector and only six sectors used.
- The plan-share check passes.
- There are no same-plan look-alikes; the 12 families use 12 different plans.

## Measurements

Card renders, median over 30 forms:

| | v1 | v2 | MVP |
|---|---|---|---|
| shapes | 32 | 37 (max 71; the cap is 72) | 99 |
| colours | 12 | 11 | 35 |
| gradients | 0 | 5 | 11 |
| opacity layers | 0 | 2 | 34 |

Size of each family's `art.ts` source: 2.5–6.1 KB per family, under the 8–20 KB budget.

| Family | KB |
|---|---|
| raggard | 2.6 |
| narwee | 3.0 |
| brimbub | 3.4 |
| puffwick | 3.7 |
| sandsift | 4.3 |
| curlguard | 4.9 |
| zapsand | 5.0 |
| dripseed | 5.0 |
| nutgrub | 5.1 |
| kiteray | 5.9 |
| echolet | 6.0 |
| slateling | 6.1 |

`ensureFormArt` for the 30 forms at `rig` in Chromium took 184–235 ms over three runs. The budget is 250 ms. main measured 194–237 ms on the same machine, so the difference is within noise.

## Known weak spots

- **Hushfang.** Its silhouette is a generic low blob. The folded-wing cloak reads in colour but not in solid black, because the swept-back ear covers the wrist.
- **Raydrake.** The neck joint and belly patch on the head look stuck on at card size.
- **Small v2 changes.** Brimbub, Raggard, Nutgrub, Seedroller and Grovescarab changed little beyond the finish. Their shapes are as in v1.
- **Accent warnings.**
  - Starcoil: 37% accent.
  - Grovescarab: 35% accent and 37% base.
  - Choirwing: 33–36% extra (plum membranes).
  - Hushfang: 25% extra.
  - Mangrovern: 28% base and 33% extra (roots).

  These are colour-share warnings, not errors.
- **Detail compared with the MVP.** v2 is cleaner than the MVP at 48–64 px but still plainer at card and battle size, with less interior detail and texture (see `mvp-compare.png`).
