# Pilot A — art review record

Batch: `pilot-a` (12 families, 30 forms), drawn 2026-12-07 as code vector art (`method: code-vector`).
Owner packet: [`review.html`](review.html) — one self-contained page (inline SVG only, loads nothing, readable on a phone).
PNG sheets: [`contact-sheet.png`](contact-sheet.png) (card size), [`contact-sheet-icons.png`](contact-sheet-icons.png) (48 and 64 px), [`silhouettes.png`](silhouettes.png), [`lineup.png`](lineup.png) (battle size against the grey yardsticks).

Regenerate everything with `node tools/art-review/run.mjs packet x planning/art-review/pilot-a`
(then delete the four sheet `.html` files; only `review.html` is kept). Per-family working previews:
`node tools/art-review/run.mjs preview <family> <out-dir>`; lint text: `node tools/art-review/run.mjs lint all x`.

## Families

| # | Family (stages) | Classes | Types | Plan | Hook |
|---|---|---|---|---|---|
| 1 | Shagling → Ledgehorn → Tierback | s, m, l | normal → normal/rock ×2 | quadruped | a slate ridge that grows out of the coat in terraces |
| 2 | Curlguard → Platefist | s, m | fighting/metal | biped | steel fists with red knuckle plates |
| 3 | Puffwick → Beaconbill | xs, m | water → water/light | avian | a striped bill that becomes a lamp with a star inside |
| 4 | Sandsift → Duneloop → Starwinder | s, m, l | terra → terra → terra/astra | serpent | dune-coloured coils; the last gains a starry indigo band |
| 5 | Narwee → Spirewhal | s, xl | water/ice | swimmer | a grooved ice tusk that becomes a faceted spire |
| 6 | Nutgrub → Seedroller → Grovescarab | xs, s, m | bug → bug/grass ×2 | insect | a seed carried on the back that sprouts into a sapling |
| 7 | Brimbub → Brimboil | xs, m | fire/poison | blob | flame tufts and violet fume bubbles |
| 8 | Raggard → Pennantom | s, m | ghost → ghost/air | floater | a rag-flag body; then a swallow-tailed banner with sky streamers |
| 9 | Dropod → Stiltsprout → Mangrovern | xs, m, l | grass → grass/water ×2 | plant | a teardrop seed pod that stands up on arching roots |
| 10 | Zapsand → Glasstorm | s, l | rock/electric | mineral | a sandstone block with a visor face and fulgurite branches |
| 11 | Kiteray → Raydrake → Vaultmanta | s, l, xl | dragon → dragon/air ×2 | drake | a diamond wing outline with swept horns |
| 12 | Echolet → Choirwing \| Hushfang | xs, m \| m | normal → psychic \| dark | round | huge ears with cream inner ears, kept on every branch |

## Gates

**Gate 0 (briefs).** Every family has `content/families/<id>/brief.ts` on the §3.4 template: concept and inspiration (real animals and objects only), catalog slot, habitats, type logic, palette, shape cues per type, hook, anchors, eye style, stage table, look-alike watch (features only), name notes and alternates. Names are coined; the roster distance check in creature-design §3.9 covers them. The web name check is still pending (no web access was used).

**Gate 1 (silhouette).** Automatic checks pass for all 30 forms: solid black at 48 px (packet §4), thickness ≥ 10 units (lint `thin`), 48 px bounding-box fill 35–75%, stage IoU ≤ 0.85 for every pair, and no cross-family neighbour at IoU ≥ 0.80 (packet §7; the highest is 74%, Curlguard–Hushfang). The blind check by a fresh session was **not run**; the packet has a numbered silhouette quiz with a folded answer key (§6) for it.

Stage-to-stage silhouette overlap (target about 50–60% after the integrator note):

| Family | Pairs |
|---|---|
| Shagling | 67% · 73% · 69% (too similar; see weaknesses) |
| Curlguard | 64% |
| Puffwick | 53% |
| Sandsift | 60% · 43% · 37% |
| Narwee | 50% |
| Nutgrub | 44% · 46% · 67% |
| Brimbub | 68% |
| Raggard | 61% |
| Dropod | 44% · 45% · 42% |
| Zapsand | 65% |
| Kiteray | 35% · 56% · 38% |
| Echolet | 59% · 54% · 40% (base–psychic, base–dark, psychic–dark) |

**Gate 2 (line-up).** The rig is sized by class display height, so every height is exactly on its class target; stage classes never shrink along any chain (lint `stage-size`, checked per branch for Echolet). The largest pilot form is xl (156 px), inside the battle box. See `lineup.png` and packet §3.

**Gate 3 (type readability).** Every brief declares a shape cue for each stage's primary type (tested in `tools/art-review/art.test.ts`). The blind 64 px type-guess session was **not run**. Documented colour exceptions: Starwinder accent 37% (the indigo star band is the astra cue), Glasstorm accent 25% (the cyan branches are the electric cue), Grovescarab accent 23% (the sapling crown).

**Gate 4 (look-alike).** Roster: packet §7 lists the three nearest forms from other families with base ΔE; there are no flags. Franchise: each brief's look-alike watch lists the danger-list features it avoids; a blind franchise session was **not run**.

## Revisions

- Families 1–4 were drafted, reviewed by the integrator ("readable, but too plain"), and revised once against six points: stage proportions, faces (own eye style, mouth line), shape-following crescent shade (added to the renderer with a test), tapered limbs with feet, hooks built into the body, and a clearer base/second/accent palette. Sandsift had a second loop: the first dune-hump pose read as a camel, so the coils were redrawn and the risk noted in its brief.
- Families 5–12 were drawn after the note, looked at in the working preview at 48, 64, card and battle size and the foe side, and revised within the two-loop cap. Examples: Narwee lost its eye iris (round eyes with an iris read as glasses); Nutgrub carries its seed instead of rolling it; Kiteray's horns were swept back and its tail turned upward so it no longer reads as a leg, and Vaultmanta was banked into a climb so it differs from Kiteray (IoU 71% → 56%); Echolet's ears became rounded ellipses angled outwards (the first pointed ears read feline), and Hushfang's ears were moved back so its eyes stay visible on the dark mask.

## Known weaknesses

- **Shagling line**: stages overlap 67–73%; the line grows mostly by the ridge and the horns rather than by posture.
- **Brimboil**: the two big flame tufts can read as ears.
- **Pennantom**: the trailing sky streamers can read as legs.
- **Stiltsprout**: the arching roots under a head-like pod can read as a squid.
- **Grovescarab**: a domed shell with a tree on top risks reading as a turtle carrying a tree.
- **Zapsand / Glasstorm**: the visor face is blank-ish at 48 px.
- **Curlguard**: keen eyes look tired rather than determined.
- **Vaultmanta**: the geometric diamond reads more like a paper kite than a living animal, and the head is small for its class.
- **Echolet**: the round body with big round ears is close to a generic mouse; it relies on the ear angle and the rosy nose.
- **Hushfang**: the fangs read slightly as tusks at card size.
- Palette share warnings (extra slot above 8%) on Nutgrub, Seedroller, Grovescarab, Pennantom, Dropod, Stiltsprout and Mangrovern, and base below 50% on Mangrovern; these are warnings, not lint errors.
