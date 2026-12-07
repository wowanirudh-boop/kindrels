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
| 1 | Slateling → Ledgehorn → Tierback | s, m, l | normal → normal/rock ×2 | quadruped | a slate ridge that grows out of the coat in terraces; rearing, then head-low with ram horns |
| 2 | Curlguard → Platefist | s, m | fighting/metal | biped | steel fists with red knuckle plates, two held in a boxing guard |
| 3 | Puffwick → Beaconbill | xs, m | water → water/light | avian | a striped bill that becomes a lamp with a star inside |
| 4 | Sandsift → Duneloop → Starcoil | s, m, l | terra → terra → terra/astra | serpent | dune-coloured coils; the last gains a starry indigo band |
| 5 | Narwee → Spirewhal | s, xl | water/ice | swimmer | a grooved ice tusk that becomes a faceted spire |
| 6 | Nutgrub → Seedroller → Grovescarab | xs, s, m | bug → bug/grass ×2 | insect | a seed carried on the back that opens into leaf wing cases; a flowering horn |
| 7 | Brimbub → Brimboil | xs, m | fire/poison | blob | a flame curl, then a crown of fire, with violet fumes |
| 8 | Raggard → Pennantom | s, m | ghost → ghost/air | floater | a rag-flag body; then a swallow-tailed banner with sky streamers |
| 9 | Dripseed → Stiltsprout → Mangrovern | xs, m, l | grass → grass/water ×2 | plant | a teardrop seed pod that stands up on arching roots |
| 10 | Zapsand → Glasstorm | s, l | rock/electric | mineral | a sandstone creature on stubby legs with fulgurite glass branches |
| 11 | Kiteray → Raydrake → Vaultmanta | s, l, xl | dragon → dragon/air ×2 | drake | a diamond wing outline with an ivory snout horn (teal, ivory, coral) |
| 12 | Echolet → Choirwing \| Hushfang | xs, m \| m | normal → psychic \| dark | round | huge ears with cream inner ears, kept on every branch |

## Gates

**Gate 0 (briefs).** Every family has `content/families/<id>/brief.ts` on the §3.4 template: concept and inspiration (real animals and objects only), catalog slot, habitats, type logic, palette, shape cues per type, hook, anchors, eye style, stage table, look-alike watch (features only), name notes and alternates. Names are coined; the roster distance check in creature-design §3.9 covers them. The web name check is still pending (no web access was used).

**Gate 1 (silhouette).** Automatic checks pass for all 30 forms: solid black at 48 px (packet §4), thickness ≥ 10 units (lint `thin`), 48 px bounding-box fill 35–75%, stage IoU ≤ 0.85 for every pair, and no cross-family neighbour at IoU ≥ 0.80 (packet §7; the highest is 74%, Curlguard–Hushfang). The blind check by a fresh session was **not run**; the packet has a numbered silhouette quiz with a folded answer key (§6) for it.

Stage-to-stage silhouette overlap (target about 50–60% after the integrator note):

| Family | Pairs |
|---|---|
| Slateling | 59% · 66% · 56% (was 67% · 73% · 69%) |
| Curlguard | 52% |
| Puffwick | 53% |
| Sandsift | 60% · 43% · 37% |
| Narwee | 50% |
| Nutgrub | 44% · 41% · 55% |
| Brimbub | 73% |
| Raggard | 61% |
| Dripseed | 52% · 47% · 43% |
| Zapsand | 49% |
| Kiteray | 59% · 47% · 39% |
| Echolet | 59% · 54% · 40% (base–psychic, base–dark, psychic–dark) |

**Gate 2 (line-up).** The rig is sized by class display height, so every height is exactly on its class target; stage classes never shrink along any chain (lint `stage-size`, checked per branch for Echolet). The largest pilot form is xl (156 px), inside the battle box. See `lineup.png` and packet §3.

**Gate 3 (type readability).** Every brief declares a shape cue for each stage's primary type (tested in `tools/art-review/art.test.ts`). The blind 64 px type-guess session was **not run**. Documented colour exceptions: Starcoil accent 37% (the indigo star band is the astra cue), Glasstorm accent 25% (the cyan branches are the electric cue), Grovescarab accent 35% (the leaf wing cases).

**Gate 4 (look-alike).** Roster: packet §7 lists the three nearest forms from other families with base ΔE; there are no flags. Franchise: each brief's look-alike watch lists the danger-list features it avoids; a blind franchise session was **not run**.

## Revisions

- Families 1–4 were drafted, reviewed by the integrator ("readable, but too plain"), and revised once against six points: stage proportions, faces (own eye style, mouth line), shape-following crescent shade (added to the renderer with a test), tapered limbs with feet, hooks built into the body, and a clearer base/second/accent palette. Sandsift had a second loop: the first dune-hump pose read as a camel, so the coils were redrawn and the risk noted in its brief.
- Families 5–12 were drawn after the note, looked at in the working preview at 48, 64, card and battle size and the foe side, and revised within the two-loop cap. Examples: Narwee lost its eye iris (round eyes with an iris read as glasses); Nutgrub carries its seed instead of rolling it; Kiteray's horns were swept back and its tail turned upward so it no longer reads as a leg, and Vaultmanta was banked into a climb so it differs from Kiteray (IoU 71% → 56%); Echolet's ears became rounded ellipses angled outwards (the first pointed ears read feline), and Hushfang's ears were moved back so its eyes stay visible on the dark mask.

## Known weaknesses (after revision 2)

- **Brimboil**: stage overlap with Brimbub rose to 73% (the new body is taller and rounder); still within the 85% cap.
- **Vaultmanta**: now has a real head and a body the wing grows from, but the head and body still read slightly seal-like.
- **Raydrake**: the far wing and the near wing stack into a busy shape at 48 px.
- **Kiteray line**: the type accent (coral) covers only 2–5%; dragon reads mainly from the horn, wings and teal.
- **Stiltsprout / Mangrovern**: the roots now read as roots, but the two stages share the same three-root stance; the woody colour pushes the extra slot to 33–41% (warning).
- **Grovescarab**: the flower on the horn is small at 48 px.
- **Echolet**: the round body with big round ears is still close to a generic mouse.
- Palette share warnings (not lint errors): Starcoil accent 37%, Grovescarab accent 35%, Nutgrub, Pennantom, Dripseed, Stiltsprout and Mangrovern extra above 8%, Mangrovern base below 50%.

## Revision 2

After the owner/integrator review of the first contact sheet. Every revised form was checked at 48 px, 64 px, card and battle size, and on the foe side, before the push.

- **Kiteray / Raydrake / Vaultmanta** (resemblance risk): new palette, deep teal `#23767A`, ivory `#F2EAD6`, coral `#F2735C`. The swept-back horns are gone: each stage has one ivory horn on the snout that curves up and forward, and a whip tail with a coral fin. Eyes are oval with coral irises. Kiteray is a rounded diamond body with a big head. Raydrake stands on two hind legs and reaches forward with a low neck, with its wings held level and swept back (not raised over four legs). Vaultmanta has a real head and a heavy body from which one great pointed wing grows at each shoulder; its legs are folded away. Brief v2.
- **Seedroller / Grovescarab** (resemblance risk): the beetle body is now an oval raised on six jointed legs, not a dome that meets the ground. Seedroller carries its sprouting seed high on its back. Grovescarab has no tree: the seed has opened into two leaf-shaped wing cases with veins, held up from the back, and a woody horn on its head ends in a flower. Brief v2.
- **Zapsand / Glasstorm**: now creatures. They have oval eyes with cyan irises under brow lines, and a mouth. Zapsand is a low sandstone block on four stubby legs. Glasstorm stands up into a tall pillar on two legs with stubby stone arms, with the three glass branches and the spark on top. Brief v2 (anatomy is now `legs`, not `noLegs`).
- **Platefist**: an upright fighter on two legs with a plated barrel chest and a cream chest plate. Both fists are big and plated, with red knuckle plates, held in a boxing guard (the rear fist high by the snout, the lead fist forward). The snout is now part of the head outline, with the brass nose cap at its tip. Brief v3.
- **Curlguard**: a brow line slanting down to the snout over the keen eyes, for a more determined look.
- **Stiltsprout / Mangrovern**: new root shape. The roots are thick where they leave the body and taper to a foot on the ground, in woody brown. There are fewer of them and they are chunkier (three per form, two near and one or two far), and they splay to different points on the ground.
- **Brimboil**: a tall egg-shaped body with the face high up, stubby arms, an open violet mouth and a violet spot. One three-tongued flame with a pale core crowns the head (no side flames). Brief v2.
- **Slateling line**: stronger posture changes. Ledgehorn rears up with a raised neck and one forehoof lifted as if climbing a ledge. Tierback carries its head low behind thick curled ram horns. Consecutive overlap is now 59% and 56% (was 67% and 69%). Brief v3.
- **Hushfang**: the fangs are now two short triangles that hang from a mouth line at the lip, not long leaves below the jaw.
