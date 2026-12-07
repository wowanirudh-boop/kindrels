# ART2-C: minor decisions (art pass 2, group C)

Track ART2-C, 2026-12-07, branch `claude/art2-c` from main 3d5f9c0. Input: B1 round three (`claude/B1c` 45b32e5, `planning/art-review/blind/after-t23c/pass-fail.tsv` and B1.md §12.3).

Method: seven sub-agents redrew the families in parallel, one group each. The lead reviewed every preview and sent four families back for another loop: oakshoot, oozeskip (twice: finish, then the rig frame), nimbdip and meltbead (rig frame; that one turned out to be clean). Each entry below gives the decision, then the rationale.

## Scope

- **27 families**, not 29. The task named 29 but listed 27:
  lycespin, lyngdrone, maltap, mantlegrip, marblenip, maulbruin, mazemite, meltbead, mudlid, mulchip, nacrab, nettlepuff, nimbdip, nivisnout, noxfuzz, oakshoot, oasthatch, oozeskip, outcrag, pallidew, pebclaw, prongstat, pugrill, quagback, quarrox, quobwrack, raggard.
- gaunstrike is not in this group, so it was untouched. "Gaunstrike-tier weak finishes" was read as the six families here with finish ≤ 2: lycespin, nacrab, nettlepuff, nivisnout, oozeskip and quobwrack, plus pugrill at 1.

## Rules applied to every family

- **Art only.** Only `content/families/<f>/art.ts` changed, plus the generated `src/game/art/bake/manifest.generated.ts`.
  - No `brief.ts`, `data.ts`, `pins.ts`, kit or plan file changed. The diff on stats, learnsets, moves, anatomy and habitats is therefore 0 by construction.
  - Every form still draws each part of its `data.ts` anatomy.
- **Manifest regenerated** with `node tools/budget/manifest.mjs`, because the redrawn bounding boxes changed. Its diff touches only rows of the 27 families.
- **No kit change.** No sub-agent needed one. Every helper is local to its family's `art.ts`.
- **legacyOffset:** lyngdrone keeps it, and `tests/sim/art/kit-offset.test.ts` is untouched.
- **Provenance:** redrawn forms use batch `ART2-C`. Brief versions are unchanged.
- **Eyes:** every form has two detailed eyes, and every form reads as an animal (owner rule v0.56). This required a concept change for quobwrack and real eyes for nettlepuff (below).
- **Ghost palette kept on raggard.** Its look-alike was fixed by silhouette only.

## Concept and palette decisions

- **pugrill stays a skeleton shrimp**, following the integrator's direction over B1's mantis-shrimp fix, which brawlkin already uses.
  - The hydroid stalk prop is removed.
  - The body has 3 thick segments, a big head with large eyes, and gnathopods held in a boxer's guard with wraps.
  - Stage features: crest and dorsal spikes at stage 2; armour plates, club palms and a low lunge at stage 3.
- **oozeskip stays a capybara on one plan** (quadruped, base #8FA05A on all four forms).
  - A sub-agent raised that a toad would nearly duplicate bubomire (an olive squat toad with violet steam), and that the brief says "not a frog". The lead chose the capybara.
  - Growth is shown by features: pup → swimming in a wallow with an ooze mantle → digging bull with a soil cake and spade claws (the Terra cue) → mineral crust with sulphur druses on hip and shoulder (not a ridge on the back).
- **quobwrack is now a wrack frogfish.** This is a concept change, flagged to the integrator.
  - Why: the faceless kelp breaks the owner rule that every form is an animal with detailed eyes, and B1 asked for eyes and a head.
  - Why a frogfish: it keeps the bladderwrack look and gives a real animal for both anatomy tags. `hands` are pectoral fin-arms, and `roots` are holdfast-like pelvic grip rays.
  - Kept: plan `plant`, type grass, palette.
- **nettlepuff has two real eyes** under the front of the float. B1 asked for eyes. The polyp-knot "eyes" from T23d read as no face, which the owner rule rejects.
- **nivisnout stays a frost weevil**, because a shrew does not fit bug/ice (as in T23d).
  - New: a head capsule with eyes on it, a curved rostrum and elbowed antennae.
  - New: six short chunky legs.
  - Palette: second #6E87AE → #5F79A3, for leg contrast.
- **Palette moves for 48 px separation:**
  - **lycespin** leaves the plum group (tenebrit, cowlwhip, zodiweb). Old → new: #DC86B6 / #5C2452 / #F8ECDD / #8FD8EA → flower yellow #F2D445, scarlet #D4363F, white #FFF8E8, stem green #5F9C3A. A real flower crab spider is yellow or white.
  - **mudlid** reverses voidhatch's values: light terracotta body #DB8C52 under a dark soil lid #55392A with clay strata. Voidhatch is a dark body with a pale sac.
  - **mulchip** moves from #C2502C to crimson-rust #A82E2A, away from gnashnip's orange #E0622A. A big leaf held high is its 48 px read.
  - **nacrab** moves from muddy olive #7C8566 to slate teal-olive #55705F, with a nacre rim and pearl spots. It does not take B1's mud red, because dockpinch is rust and copper.
  - **nimbdip** becomes a pied kingfisher: white #EEF0EB, black #24272C, teal accent #2FA3B0, and river clay #A8683A on nimbburrow. The teal and orange scheme matched zingfish at 48 px. A pied kingfisher really does hover, which suits nimbstorm.
  - **outcrag** moves from slate #5C6070 to red granite #8A6E5E with sandstone plates, away from hailcub's blue slate.
  - **mantlegrip** moves its base from #3D3740 to charcoal slate #575362, so the shape reads at 48 px. It stays darker than sparkflue (#8E8995) and much longer.
- **Stage breaks fixed:**
  - oastvolt keeps soot #3F302C. Its storm look moves to accents only. Finals ΔE 20.8 → 0.0.
  - noxcinder keeps the violet line base (#7C3896). Its fire and terra cues are in accents. Finals ΔE 38.9 → 6.2.
- **maulbruin:** stage 1 walks on all fours, and the final rears with a gold-tipped mane. This moves away from B1's low franchise note about a standing boxer bear.
- **quagback:** the standing-stone pillars are dropped (franchise note) and replaced by a peat stook. The final is raised on pillar legs with a long neck.

## Bake-hash proof

- `tools/art-review/bakehash.mjs` was run on main 3d5f9c0 and on the final tree. Of 874 forms, **60 changed, all inside the 27 families**. **0 changed outside them.**
- The 5 unchanged forms of these families are maltap, meltbead, oasthatch, quagback and quarrox. Each is a stage 1, intentionally kept because only a later stage needed a new feature.

## Text now contradicting the art (proposed for the integrator; not edited here because the track is art only)

Every one of these families is either pinned, or has no stats driven by the changed fields. Updating the text would change only `CATALOG_TEXT`.

- **nettlepuff:** concept "It has no face"; the eyes field "no face … polyp knots".
- **quobwrack:** concept "A living bladderwrack … with no face"; eyes field; both stage change texts; lookAlikeWatch "no face". All need to describe the wrack frogfish.
- **oozeskip:**
  - oozebarrow change: "lying flat in its own mud mound …". It now stands and digs.
  - oozecrust change: "a row of big yellow sulphur crystals along its back". The crystals are now druses on hip and shoulder.
  - shapeCues.terra.
- **oasthatch:** oastvolt change and shapeCues.electric say "on slate hide". It is soot hide now.
- **pugrill:** concept, anchors and stage texts mention the hydroid stalk and "five beaded segments". The art has 3 segments and no stalk. The finger is maroon and the wraps are tan.
- **nacrab:** palette and "olive" wording. Nacrebrawl's "two equal closed chelae" is now one giant chela plus a small jab claw.
- **lycespin:** "heather-pink", "lace folium", "dew-beaded silk thread", "plum irises". Stage 2 now sits on a daisy.
- **mudlid:** palette and "sandstone lid". Stage 1 now peeks out from under the raised lid rather than sitting on it.
- **noxfuzz:** the stage 2 and stage 3 change texts are swapped relative to the art (hair-flick at stage 2, threat crown at stage 3). "Basalt plum" on the cinder branch is now violet.
- **mulchip:** Mulchant "drops the leaf". It now keeps a larger leaf. The palette hexes are old.
- **nimbdip:** palette and anchors (turquoise, rufous) are now pied. Nimbstorm is upright, with black and teal streamers.
- **maulbruin:** stage 1 "standing on its hind legs" is now on all fours. Stage 2 "forearms raised in a guard" is now reared with paws raised to slam.
- **outcrag:** "slate-grey" is now red-granite brown.
- **quagback:** quagbarrow "standing-stone scutes" is now a peat stook and bog mound.
- **mazemite:** the hook mentions two glue threads and a lace shawl. The art has one droplet jet, a net under the reared front and back papillae.
- **pallidew:** stage 1 "S-neck" is now hunched. Stage 2 does not mention the breast plumes.
- **Optional additions** (the text is not wrong, only incomplete): quarrox (glacier horns and icicle beard), oakshoot (acorn cap, bark ridge, glaive tail), meltbead (seam slit), lyngdrone (white tail).

## Grades (lead's judgement against B1's reason, from the final sheets)

A: failure fixed and reads at 48 px. B: fixed, with a minor weak spot. C: partly fixed. Several grades are below the sub-agents' own.

| Family | B1 reason (short) | Grade | Weak spot left |
|---|---|---|---|
| pugrill | finish 1, blob, same stages | B− | the face reads a little monkey-like (tan jaw patch); a red cluster at 48 px |
| oozeskip | finish 2, plan break | B− | one plan now; the finish is moderate and the pup is plain |
| oasthatch | stage break | B | the wattle is small at 48 px; stages 1–2 are the closest pair |
| mantlegrip | illegible at 48 px | B | the far legs are dark on dark; the haunch is still roundish |
| mudlid | look-alike of voidhatch | B− | the lid can read as a bean or dome; mudvault is busy |
| lycespin | finish 2, plum look-alike, same stages | B− | the leg cluster is stiff; the bloom is a smudge at 48 px |
| nacrab | finish 2, same stages | B− | nacrestone's lumps read as bubbles; the boulder claw is ball-like |
| nivisnout | finish 2 | B− | the rostrum with its raised antenna reads a little like a trunk |
| nettlepuff | finish 2, same stages | B | the stage-1 tentacles are slightly tangled |
| quobwrack | finish 2, same stages, faceless | B− | concept change; a "green frog with weed" at 48 px |
| mulchip | look-alike of gnashnip | B+ | the final's fungus strip may read as filling |
| noxfuzz | same stages | B | the noxdread crown sits close to the raised legs |
| marblenip | same stages | B− | the stage-2 stone block reads a little like a box on the back |
| pebclaw | same stages | B | the raised crusher's fingers can read as ears |
| mazemite | same stages | B− | the droplets look like bubbles |
| meltbead | line quiz | B | the lifted wing case reads a little like a helmet at 48 px |
| maltap | same stages | B | the stage-2 mane reads a little like a bib |
| maulbruin | same stages | B | the stage-1 crescent is small at 48 px; the ruff is busy |
| outcrag | look-alike of hailcub | B− | the brow slab reads a little like a cap brim |
| quarrox | same stages | B | the icicle beard can read as small tusks |
| oakshoot | same stages | B− | the acorn cup is small at 48 px; the bark ridge reads only by shape |
| lyngdrone | line quiz (single form) | B | a single form, so the quiz failure cannot be fixed directly |
| raggard | look-alike of wispaw | B | the swallow fork is not obvious at 48 px |
| nimbdip | same stages, look-alike of zingfish | B | the stage-1 silhouette is a generic small bird; it separates mostly by colour |
| pallidew | same stages | B− | the S-neck is moderate (height cap); the breast plumes are pale on pale |
| prongstat | same stages, look-alike of zoltpillar | B− | the face still leans a little rodent |
| quagback | same stages | B− | the peat stook reads a little like a chimney or block crest |

## Lint warnings (not failures)

- **Colour-share warnings already present before this track and still present:**
  - maltap and malgloom (extra);
  - quarrox (extra);
  - outbastion (extra).
- **New warnings:**
  - lyceweaver: accent 20% (the daisy petals);
  - noxdread: accent 22% (the bristle crown);
  - mudlid: base 38%;
  - pugmauler: extra 15%.
- **Removed:** pallimorn's accent warning, nimbstorm's extra warning, nettlepuff's base warning and both quobwrack extra warnings.

## Sheets

- `planning/art-review/pass2/art2-c/<family>.png`: before (main 3d5f9c0) above after. Each half is the review preview at 75% scale, quantised to 256 colours. Every sheet is under 300 KB.
