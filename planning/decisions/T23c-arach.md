# T23c-arach: arachnid plan and families, minor decisions

Track T23c-arach (branch `claude/T23c-arach`), 2026-12-07. The source is the blind review B1 (`planning/art-review/blind/B1.md` on `claude/B1`), section 5: the dark arachnid cluster.

## Owned paths

- `content/art/plans/arachnid.ts`
- `planning/art-review/T23c/arach*`
- `planning/decisions/T23c-arach.md` (this file)
- The family folders below (`content/families/<id>/`): the 15 arachnid-plan families B1 lists and `lycespin` (also on the arachnid plan, not in B1's list). The two crustacean-plan crabs B1 put in the same cluster (fossipinch, pebclaw) moved to T23d on the integrator's call; they stay in the table only as a record.

| Family | Plan | Stages (ids kept) | Types (kept) | New real-animal reading | Identity marker |
|---|---|---|---|---|---|
| brookskip | arachnid | brookskip, brookweaver | bug | raft (fishing) spider | pale side stripes; feet on ripple rings |
| cowlspin | arachnid | cowlspin, cowlfang | dark | whip scorpion (vinegaroon) | raised spiny palps, whip tail |
| dartmite | arachnid | dartmite, dartlunge, dartchrome | bug/metal | jumping spider | big front face with two huge eyes, riveted plates |
| gnashnip | arachnid | gnashnip, gnashfang | bug | sun spider (solifuge) | huge forward jaws, palps held like arms |
| itchspin | arachnid | itchspin, itchweaver, itchpounce (branch) | poison | velvet and spider mites | plush round body with no waist; silk tent (weaver) |
| jawdash | arachnid | jawdash | bug | sand scorpion | tail curled high with a sting; pincers |
| kavespin | arachnid | kavespin, kavelurk | dark | cave spider | hangs head-down from a dripping silk line (final) |
| lycespin | arachnid | lycespin, lyceweaver | bug | flower crab spider | front legs held wide open like crab arms |
| mudlid | arachnid | mudlid, mudlatch, mudvault | terra/bug | trapdoor spider (concept kept from T23b) | stone lid |
| noxfuzz | arachnid | noxfuzz, noxbristle, noxdread, noxcinder (branch) | poison/bug; fire/terra | tarantula | thick hairy legs; hair-flicking |
| riftspin | arachnid | riftspin, riftweave, riftloom | electric/rock | bolas spider | knobby crystal abdomen; a glowing bolas on a line |
| sablespin | arachnid | sablespin, sabletrap | metal/dark | pseudoscorpion | long pincer arms, teardrop body, no tail |
| spindot | arachnid | spindot, spinorbit | astra/bug | spiny orb-weaver (kite spider) | six-spined star plate; head-down in an orb web |
| tenebrit | arachnid | tenebrit, tenebrach | dark/poison | harvestman | tiny waistless body slung between very long legs |
| voidhatch | arachnid | voidhatch, voidlidder (renamed by N1) | terra/dark | wolf spider mother | egg sac, then spiderlings riding on its back |
| zodiweb | arachnid | zodiweb, zodispin, zodivolt (branch) | dark/astra; dark/electric | net-casting spider | stick body, two huge eyes, a silk net held in the front legs |
| ~~fossipinch~~ (T23d) | crustacean | fossipinch, fossiclast | rock | box crab | claws held up over the face like a shield; fossil spiral |
| ~~pebclaw~~ (T23d) | crustacean | pebclaw, pebtor | rock/water | stone crab | low wide stance, one black-tipped crusher claw |

## Decisions

1. **Plan fix as helpers, not a plan parameter.** Families draw their own pieces, so the plan yardstick alone changes no family. `arachnid.ts` now exports `aLeg` (a bent leg, one capsule per segment so each knee is a sharp bend, an optional pale band below the knee and an optional tarsal pad), `carapace` (head-thorax with a raised head cap and groove) and `fangs`. The yardstick uses them: knees above the body line, shins splayed outward, head and fangs forward, the abdomen behind on a waist, pale knee bands. `kit.ts` (T23c-stages) is not touched. Rationale: the brief keeps `kit.ts` out of this track; helpers in the plan file are picked up by the plan collector without any change (it reads only the `plan` export).
2. **Leg depth instead of leg columns.** Where eight long legs would stand as parallel columns (the B1 "stilt arch"), feet are placed on a ground ellipse around the body: near feet low, far feet higher. Rationale: a 1.6 aspect cap and a 200–240 unit largest dimension force arachnids tall; spreading the feet in depth breaks the columns without widening the form.
3. **Concept changes keep slots, types, stage counts and ids.** Each family gets a different real arachnid (table above). Briefs are bumped to version 2 where the concept changed, and `npm run family:data` is rerun for those families.
4. **The two crabs left this track.** fossipinch and pebclaw are crustacean-plan crabs; the integrator moved them to T23d, which owns all five crabs. Any work done on them here is not in this branch.
5. **Far legs use the base slot.** The renderer already shades far-side pieces; a separate dark slot for far legs pushed the extra share far over 8%.
6. **No `k` below 1 on forms built with `aLeg`.** Scaling shrinks the leg radius under the 10-unit minimum; forms are drawn at size instead.
7. **Spinorbit's base share (36%) stays under the 50% target.** The orb web is pale silk in the second slot and is the stage's whole silhouette change; it is a warning, not an error, and the integrator accepted it.
8. **Harvestman legs stay at the lint floor, not thinner.** The integrator asked for legs about half as thick. Lint's minimum feature thickness is 10 units (`CAPS.minThickness`, engine-owned), and the legs are already at 10.4. Instead the body is larger (the visual mass) and the legs run longer, so they read thinner relative to the form.
9. **Stats and learnsets pinned to main (integrator ruling).** Regenerating data from the v2 briefs changed 70 values across the 16 families (base stats, talent paths, learnsets, move plans, teachable tags, anatomy). `tools/family-data/pins.ts` now holds, per family, the brief text and stage anatomy the generator read on main 5145e1c, and `build.ts` reads them through `generatorBrief()` for stats, talents, moves, teachables, habitats and `FormDef.anatomy`. Catalog text follows the new briefs. Diff against main 5145e1c, counted over types, base, learnset, movePlan, teachable, talentPaths, talentExtras, evolutions, anatomy and habitats: 70 before, 0 after. `FormDef.anatomy` is pinned too, because moves check `requires` against it. The art's own anatomy tags follow the new animals (for example Jawdash's tail and stinger) and are not read by gameplay. Rationale: `FORM_OVERRIDES` can pin base stats and talent paths but not learnsets, and `SEED_IDS` only pins the random seed, not the brief text that drives leanings and coverage.
10. **Brookskip goes olive** (base #4E3D27 → #545A2E, extra #21180E → #1F2410) to separate the brown trio (brookskip, mudlid, voidhatch), on the integrator's call.

## Follow-up round (on integ-w17)

11. **Anatomy cues, not anatomy changes.** Pinned gameplay anatomy stays (owner rule). Forms whose art lacked a pinned part get a drawn cue, and their art tags gain that part (list and cues in `planning/art-review/T23c/followup.md`). Extra art tags are kept, because gameplay never reads art tags. brimbub and brimboil are left unchanged and listed for an owner decision: their concept needs legs, but gameplay pins `noLegs`.
12. **Brief wording follows the cues** for rheokit and snugcheek (anchors, shape cues, look-alike notes, hook). Concept and stage text are untouched, so the catalog text is unchanged. Both families are pinned, so their stats and moves are unchanged too.
13. **Eye extent counted twice on purpose.** The frame holds an eye's drawn reach, while the art's measured size (scale, lint, metrics, manifest) keeps half-size eyes. Counting the reach in the measured size too would have pushed five forms and two yardsticks over lint limits that the eye's outline ring should not decide.
14. **Dukehop's wraps are charcoal** rather than T23c-stages' cream, to keep the cream slot under its share target on franchise's art.
15. **Branch.** The follow-up round is on `claude/T23c-arach`, not `claude/T23-followup`, because this session may push only to `claude/T23c-arach`.
