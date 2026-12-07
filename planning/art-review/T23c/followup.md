# T23 follow-ups: anatomy cues, dukehop, eye extent

2026-12-07, on `claude/T23c-arach`, based on `claude/integ-w17` (0813d20). The integrator asked for:
1. art cues for pinned gameplay anatomy;
2. the Fighting cue on franchise's dukehop;
3. the eye-extent kit fix.

**Checks:**
- `npm run check`: 219 files, 3122 tests.
- `npm run build`.
- `npm run family:data -- --catalog`.
- `family:data -- <23 touched families> --check`: no data change.
- Lint is clean on every changed form.

## Pins: 0 diffs

No `data.ts` differs from integ-w17. Regenerating the 23 touched families with `--check` also reports no change. Gameplay anatomy, stats and learnsets stay as pinned; only art and three brief texts changed.

## 1. Pinned anatomy cues

**Source of the list.** The forms were found by comparing each form's art `anatomy` with its gameplay `FormDef.anatomy` on w17. The result is wider than T23c-franchise's item 15: it adds the arachnid redesigns, and three of item 15's families were renamed (ammorbit → crinoplume, chandlewisp → chimarrow, croakbrawl → spurbrawl).

**Art tags.** Each form's art tags now include the missing pinned parts. Extra art tags are kept: noctkit's hands, and pagofin/pagofloe's noLegs. These forms miss no pinned part, so they are unchanged.

| Form(s) | Missing pinned part | Cue drawn |
|---|---|---|
| rheokit, rheowyrm, rheostorm, rheoblaze | wings, horns | Two bony knobs behind the eyes and a small finned skin flap at the shoulder, growing by stage (ember orange on rheoblaze). Brief text updated: "small skin flaps and brow knobs, never true dragon wings or horns". Weakest: rheostorm's horns. |
| cogwhorl, cogchamber, cogsage | tentacles | Short glassy feeding tentacles curling from each side of the shell opening. Faint at 64 px. |
| crinoplume | shell, floating | Bevelled plates on the cup (a plated calyx). The form drifts 14 units off the ground with a hover idle and hanging cirri. Fill is 35%, at the minimum. |
| pagorime | horns | Backswept slate horns behind the eyes. |
| snugcheek, stashcheek | tail | A short russet tail stub. Brief text updated from "no tail" to "a short stub" (anchors, shape cue, look-alike notes). |
| whambud, whamdome | jaws | The bill is slightly open, its upper edge notched like a tooth row, with a dark gape. |
| spurbrawl | jaws | The same open, notched bill. |
| chimarrow | hands | A limb-fin held forward under the chin: a stalk, a palm and three thick ray fingers. |
| xylodrake | hands | The near front foot is a broad palm with three spread digits. |
| cowlwhip, cowlfang | jaws | Chelicerae with magenta fangs in front of the palp bases. |
| jawdash | jaws | A pair of small pincer-jaws between the big pincers. |
| sablepinch, sabletrap | jaws | Small steel chelicerae with crimson fingers at the head front. |
| itchspin, itchweaver, itchpounce | stinger | A barbed cream stylet jutting from the snout. |
| tenebrit, tenebrach | stinger | A curved barbed magenta thorn off the rear of the body. |
| voidcradle | shell | Four overlapping hard plates around the abdomen rim, under the spiderlings. Subtle: near legs cover part of it. |

**Not changed, for the integrator or owner: brimbub and brimboil.**
- **Conflict:** gameplay pins `noLegs` (and `hands` on brimboil), but the approved concept is a four-legged gold newt. Its look-alike notes rely on "a sprawling newt on four legs", and brimboil's stage change is "rears up on straight forelegs".
- **Why no cue:** removing the legs would break the concept and push it toward the "sludge blob" the brief warns against.
- **Decision needed:** change the pinned anatomy or the concept.

## 2. dukehop: Fighting cue

T23c-stages' cue (38f89bf) is added to franchise's art on all three forms:
- a scarred brow over the near eye;
- two wraps on the punching forearm.

The wraps are charcoal, not cream. In cream they pushed that colour's share to 12–14% (target ≤ 8%).

## 3. Eye extent

**The bug.** `svgFrame` counted an eye as `size / 2`. The rig bake's eye layer boxed it as `0.6 × size` (`0.85 ×` for a visor), which leaves room for the outline ring and lid edge. So a form whose eye is its highest or outermost point overflowed its rig frame. T23d worked around this with local `eyeCap()`s in seven forms.

**The fix (kit):**
- `eyeReach()` in `src/engine/art-render/eyes.ts` is the one measure of how far an eye's drawing reaches.
- `rig.ts` uses it for the eye layer.
- `svgFrame` frames `artBounds(art, true)`, with eyes counted at their drawn reach.
- The art's measured size still counts half-size eyes. That size drives the scale, lint, metrics, the bake manifest and the ground shadow, so no lint result changes. (Counting drawn eyes there too had pushed five forms and two yardsticks over the size, aspect or fill limits.)
- The seven `eyeCap()`s are removed: cuspecter, dockpinch, marblenip, nacrab, pebclaw, sporegrove, vigilpod. Their manifest heights drop by 2–5 units, because the caps were their top.

## Rebake: 78 forms, all intended

The bake hash (`tools/art-review/bakehash.mjs`) was compared against integ-w17 over all 874 forms. Exactly 78 changed, the full list is in `followup/rebaked-forms.txt`, and nothing changed that was not intended.

| Cause | Forms |
|---|---|
| Eye-cap removal | 7: cuspecter, dockpinch, marblenip, nacrab, pebclaw, sporegrove, vigilpod |
| Eye-extent kit fix only: an eye is a frame edge, so the frame grows to hold its outline (the art is unchanged) | 42: axofen, axoglow, axomere, axotarn, axowraith, brazmoth, brimbub, brimboil, cogwhorl, dinbellow, dingthrum, gelmoth, hauntmite, hoarsprig, ignilorn, ignisage, ignitad, jadebud, jadethorn, jadewraith, lampbeam, lampip, leycoil, newtflick, newtshade, newtwraith, oozeskip, outcrag, oxsickle, peatsnail, plushfleece, quallveil, revspool, rungkin, rungwarden, silkchime, smeltflue, tarnewtle, wallowmud, whirbolt, whirdart, zoltpillar |
| Anatomy cues | 27 forms, as in the table above (cogwhorl also in the kit-fix row) |
| dukehop Fighting cue | 3: dukehop, dukejab, dukevolt |

The total is 7 + 42 + 27 + 3 = 79, less 1 for cogwhorl counted in two rows.

## Sheets (`followup/`)

- `<family>-before.png` (integ-w17) and `<family>-after.png` (this branch), from `node tools/art-review/run.mjs preview <family>`.
- Covered: every cue family, dukehop, the seven eye-cap families, and two kit-fix-only samples (jadebud, leycoil).
- The other kit-fix families are left out: their change is the frame margin only and is invisible side by side.
- Each PNG is under 1 MB.
