# ART2-D: minor decisions (art pass 2, group D, 26 families)

Track ART2-D, 2026-12-07. Base: main 3d5f9c0 (includes integ-w17). Input: B1 round three
(`claude/B1c` 45b32e5): `planning/art-review/blind/after-t23c/pass-fail.tsv` and B1.md §12.3.
Families: riftspin rimestilt scaldwade seedgaze sheenink shockbarb sootflit sporestar strataclaw
sunpray tektibun tickeen tombcarp tongpinch tuskpup twigjab ulubell umbersnout vanacurl vigilpod
wispaw woblobe wynmote zastrino zodiweb zoltpillar.

Each entry gives the decision, then the rationale.

## Method

- Five sub-agents redrew the families in parallel, grouped by animal type so that look-alikes inside
  the group were handled by one agent: (A) riftspin, zodiweb, twigjab; (B) tektibun, umbersnout,
  vanacurl, strataclaw, tuskpup, zastrino; (C) woblobe, tombcarp, vigilpod, sheenink, shockbarb,
  ulubell; (D) rimestilt, scaldwade, seedgaze, tickeen, sootflit, wispaw; (E) sporestar, wynmote,
  zoltpillar, tongpinch, sunpray.
- The lead looked at every final preview and sent back six families for another loop: scaldwade (a
  second neck read and share warnings), wispaw (a blob silhouette at 48 px), sunpray (a leg tangle),
  tektibun (glass beads that read as eyes, share warnings, a spiky-ball final), umbersnout (an
  eye-size lint error), and twigjab (the clubs read as fly eyes, a stick body).
- Look-alike partners (cloakit, roastork, sepiro, mortwig, bloomote, raggard, tapermoth, prongstat,
  tenebrit, cowlwhip, lycespin, spindot, kavespin) were rendered and compared at 48 px. None was
  edited.

## Rules applied to every family

- **Art only.** Only `art.ts` changed, plus the descriptive text of `brief.ts` for pinned families
  (see below). No kit, plan, tool or test file was changed. No kit change is requested.
- **Briefs.** A brief was edited only where the family is in `tools/family-data/pins.ts`, so the
  generator keeps reading the pinned text. Edited: riftspin, rimestilt, sheenink, shockbarb,
  sporestar, tektibun, tuskpup, twigjab, ulubell, vigilpod, wynmote, zastrino, zodiweb, zoltpillar.
  Each bumped its `version`, and its `data.ts` was regenerated.
- **Gameplay data unchanged.** Across all 14 regenerated `data.ts` files, the diff against 3d5f9c0
  is `briefVersion` plus catalog and description text only. Types, base, learnset, movePlan,
  teachable, talents, evolutions, anatomy and habitats are unchanged. `pins.ts` is unchanged.
- **Unpinned briefs were not edited, though their text now lags the art.** Editing them would change
  the generated data. For the integrator:
  - scaldwade: the brief palette is coral with a charcoal extra and "charcoal stilt legs". The art
    is orange-coral with ash-grey wings, tail and legs and a peach throat.
  - woblobe: the anchors and palette say teal with a cream belly. The art is mud-olive with blue fin
    webs, and the stage-3 maw is a short round gape.
  - umbersnout: Umberdelve's text still says "nose-down into a soil heap". It now rears on its spade
    claws, and there is no heap.
  - vanacurl: the brief has no tail club and no rump-high pose.
  - strataclaw: the hook says the strata "rise into a cliff". The rock is now a crust on the back.
  - seedgaze: the hook mentions seeds speckled in the disc, which were removed because they read as
    a smeared mouth at 48 px.
  - sunpray: stage 1 is described as "folded in the praying pose". It now holds its arms in a guard.
  - tickeen, wispaw and sootflit gained small anatomy cues that are not in the text.
- **Anatomy.** Every pinned anatomy part is still drawn. Props were removed only where they were
  not anatomy: tuskpup's rock ledge, umbersnout's soil heap, riftspin's bolas balls and silk bridge,
  and strataclaw's cliff.
- **Eyes and animals.** Every form has detailed eyes and is an animal. Riftloom is no longer a
  frame on wheels.
- **Ghost palettes kept** (owner decision) for tombcarp, wispaw, sootflit and ulubell. Their
  legibility and separation come from shape and from value in the existing slots: tombcarp's dark
  hood, wispaw's raised flag tail and dark mask, sootflit's side-on swoop with a smoke tail, and
  ulubell's flared, leaning bell.
- **Batch.** Redrawn art uses `batch = 'art2-d'`. The tests accept it.
- **umbersnout keeps `legacyOffset`.** Stage 1 only gained a soil crust, drawn with absolute paths.
  Umberdelve was redrawn. The pinned list in `tests/sim/art/kit-offset.test.ts` is unchanged and
  passes.
- **Manifest regenerated** (`node tools/budget/manifest.mjs`). It was not edited by hand. Only my
  forms' rows changed (51 lines).

## Concept and design decisions

- **riftspin:** every form is a spider. The bolas balls, lines and silk bridge are gone, because the
  final read as a vehicle. The crystal crown grows each stage, and Riftloom rears with a split geode
  showing a cyan core. A new dark extra slot (#3A4558) separates the far legs.
- **tektibun (franchise medium, the strongest):** it stays a hedgehog (the brief species) but is now
  a long-eared desert hedgehog.
  - Sand base #D2A766, a dark face mask and big upright ears.
  - A low, flat quill dome with a few black tektite shards. The fire cue is a thin ember underside
    sheen.
  - No navy, no cream face, no flame quills or crest, and no curled ball.
  - Tektiforge braces rump-high with its face and legs visible, under a smooth ridged metal dome.

  B1's echidna option was rejected because umbersnout is the echidna. Its "flame on the tail tip"
  option was rejected as a franchise risk of its own.
- **woblobe (franchise medium):** it keeps the brief's "first fish to walk" concept: lobe-finned
  fish, then fish-amphibian, then a big amphibian. Every crocodile cue is dropped: no teal and cream,
  no spiky back fins and no long snout. It is now mud-olive #7A7044 with dark mottling, blue fin webs
  and a blunt round head. The lead's seal suggestion was not used, because it contradicts the brief.
- **zodiweb (plum look-alike group):** petrol blue #25587A with pale gold, which is lighter than the
  plum group. Midnight blue was rejected because spindot is already a navy astra spider, and kavespin
  is dark sea-green. It now has a solid abdomen with a gold orb-web disc and thick banded legs. Its
  middle stage holds a square silk net, as net-casting spiders do. The final has a bolt across the
  disc as its electric cue.
- **twigjab (top 20 weakest):** the palette moves from brown to lichen olive-grey #7E8462 with rust,
  away from mortwig's red-brown. It has a thicker body, a wedge head and folded mantis forelegs whose
  knuckle swells into a wood club in the mid value. Twigmaul raises the clubs and flashes a rust
  hindwing. Twigwader is a flat water-scorpion branch.
- **tombcarp and vigilpod (illegible at 48 px):**
  - tombcarp has a dark extra-slot hood over the crown, big glow eyes, one dorsal fin and a
    three-lobed veil tail.
  - vigilpod is drawn front three-quarter with a star-white brim around an indigo dome and two big
    eyes. Its final stands level.
- **strataclaw (Terra cue):** the body is a visible rust badger-mole. The rock is reduced to a
  crust on the back with strata bands. It thrusts out spade claws and kicks dust.
- **Look-alike separations:**
  - rimestilt: snow white with a black cap and mask, and navy wings and legs (cloakit is flat grey).
  - scaldwade: orange with ash-grey wings and legs (roastork is crimson and black).
  - sheenink: harbour teal (sepiro is pink).
  - wynmote: Wynclipse has dark, wide, flat wings (tapermoth is a pale V).
  - zoltpillar: a long reared caterpillar with a big head (prongstat is a spike ball).
  - wispaw: a tall raised flag tail and a dark mask (raggard is a diagonal floater).
  - ulubell: a tall flared, leaning bell with a dark inner rim (bloomote is a round upright dome).
    Ulucairn stays a jellyfish standing on soil, not an anemone.
- **Stage growth** (stages looked the same): seedgaze, sheenink, shockbarb, sootflit, sporestar,
  sunpray, tickeen, tongpinch, tuskpup, umbersnout and vanacurl each got a posture and silhouette
  change plus a new anatomical feature on the later stage. These are listed in the grade table.
- **zastrino** (single form, no pre-evolution): a second tall ice horn and a frost-tipped mane, so
  the form reads as one line on its own. A throat beard was tried and dropped, because it read as
  extra legs.

## Verification

- `npm run check` passes: typecheck, biome, layers, purity, namescan, and vitest with 219 files,
  3122 passed, 1 expected fail and 14 skipped.
- `npm run build` passes.
- The bakery tests (`src/game/art/bake/bakery.test.ts`) pass after the manifest was regenerated.
- **Bake hash** (`tools/art-review/bakehash.mjs`), 3d5f9c0 against this branch:
  - 54 forms changed, all in the 26 families;
  - 0 forms changed outside them, and the other 817 forms are byte-identical;
  - unchanged by design: tuskpup/tuskpup, tuskpup/tuskfloe and ulubell/ulushroud.
- **Stage lint:** no pair of the 26 families is above 0.275. The highest is woblobe's
  wobstride→wobmaw at 0.235.
- **Finals lint:** none of the families is flagged, and the base ΔE is 0 on every chain except
  typed branches below the threshold.
- **Remaining lint warnings** (shares only; warnings are not gates):
  - riftweave: extra 13%;
  - wynclipse: base 24%, kept because the dark wings carry the separation from tapermoth;
  - shockveil: base 39%;
  - ulucairn: extra 31% (soil crust);
  - umberdelve: accent 18%.

## Sheets

`planning/art-review/pass2/art2-d/<family>.png` shows the before preview (main 3d5f9c0) above the
after preview. Each is the review sheet: the line-up, then per stage the 48 px silhouette, the 48 and
64 px icons, the 160 px card and both battle rigs. Sheets are scaled to 75% and quantised to 256
colours; every sheet is under 1 MB.

## Grades (the lead's judgement against B1's reason, from the final sheets)

A: fixed and reads at 48 px. B: fixed, with a minor weak spot. C: partly fixed. D: not fixed. Grades
are often below the sub-agents' own.

| Family | B1 reason (short) | Grade | Weak spot left |
|---|---|---|---|
| riftspin | finish 2, final reads as a vehicle, line break | B | busy pale leg bands at 48 px; stage-2 head small among the legs |
| tektibun | franchise medium, near high | B | fire cue now faint; a stage-1 shard can read as a closed eye |
| woblobe | franchise medium | B | Wobstride and Wobmaw close (IoU 71%); Wobmaw's head a little toad-like |
| tombcarp | illegible at 48 px, line quiz | B− | dorsal fin and tail still merge into one ragged outline at 48 px |
| vigilpod | illegible at 48 px | B− | the final's leg cluster reads a little like a tick; both forms dome-dominant |
| zodiweb | finish 2, plum look-alike | B− | the square net reads a little like a kite; eyes slightly googly |
| twigjab | finish 2, same stages, mortwig look-alike | C+ | still leggy and stick-like at 48 px; stages 1 and 2 close |
| strataclaw | body hidden, weak Terra cue, line quiz | B− | still a rust mound with a rock top at 48 px; snout anteater-like |
| rimestilt | 48 px look-alike of cloakit | B | chunky stilt legs |
| scaldwade | 48 px look-alike of roastork | B | separation rests on hue and value; the pose plan is the same |
| seedgaze | same stages | B− | Swivelgaze a little griffin-like |
| sheenink | same stages, sepiro look-alike | B | the papillae read slightly like ears |
| shockbarb | same stages, type quiz 0/2 | B− | stage 2 keeps the level pose; the fist fin is small at 48 px |
| sootflit | same stages | B | Sootwraith's face is turned to the viewer on a side-on body |
| sporestar | same stages | B | Terra dust reads as pebbles; the throat fan is a blue patch |
| sunpray | same stages, type quiz 0/2 | C+ | the stage-1 nymph reads a little like a quadruped with a striped tail |
| tickeen | same stages | B+ | the eye rings look a little like goggles at card size |
| tongpinch | same stages | B | the stage-1 hammer is a generic big claw; the anvil ridge is subtle |
| tuskpup | same stages | B | the rock cue is only the coat, the spots and the stone tusks |
| ulubell | bloomote look-alike, anemone final | B− | still lavender beside bloomote (shape separates them); Ulucairn's crust share is high |
| umbersnout | same stages | B | the dust puffs read a little like pebbles |
| vanacurl | same stages | B | the tail club reads a bit like a bone knob |
| wispaw | raggard look-alike | B− | the mask reads a little raccoon-like; stage-1 icon still compact |
| wynmote | tapermoth look-alike | B | the line goes from pale to dark (base slot kept) |
| zastrino | line quiz | B− | frost tips small at 48 px; the mane locks are close to a back ridge |
| zoltpillar | prongstat look-alike | B− | amber still near prongstat's yellow; the crest locks read as scales |

Summary: 1 at B+, 12 at B, 11 at B−, 2 at C+. No A. The C+ families, twigjab and sunpray, are the
candidates for another pass. Both are mantids, where thin limbs fight the 48 px floor.

## Open for the integrator

- **Next blind pass:**
  - tektibun: check the franchise read is cleared.
  - woblobe: check the franchise read is cleared.
  - zodiweb: check it against the plum group, spindot and kavespin.
  - twigjab: the mantis with clubbed forelegs is a possible boxing read beside exojab and rusefist.
- **Brief text that lags the art** in unpinned families: see "Rules applied" above.
