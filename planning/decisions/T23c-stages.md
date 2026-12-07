# T23c-stages: minor decisions (stage lint, type-cue kit, flat evolution lines)

Each line: decision, then rationale.

## Stage-distinctness lint

- **Where it lives:** `tools/art-review/stages.ts` (features and score) and `tools/art-review/stage-report.ts` (catalog report), run as a warning-only test in `tools/art-review/art.test.ts` and as `node tools/art-review/run.mjs stages x` (one TSV row per consecutive stage pair). `src/engine/art-render/` is not this track's, so the lint only imports its raster helpers.
- **Features.** Each stage is scaled to a common height (64 px grid, 160 px wide) and compared on: silhouette IoU at a common height, best over ±6 px horizontal shifts (`hIoU`); the area-weighted mean movement of each bone's centroid, in body heights (`pose`); the change of each bone's principal-axis angle (`turn`); the Jaccard distance of the piece-id sets (`parts`); the |log| change of width over height (`aspect`); and the mean palette ΔE (`tone`). Bones and piece ids are shared within a family, so they match stage to stage without hand mapping.
- **Score.** `score = hIoU − 3·pose − 0.5·parts − 0.25·aspect`, averaged over a family's consecutive pairs (branches give one pair per parent and child). Flag above **0.275**. `turn` and `tone` are measured and printed but weighted 0: neither improved the fit. The mean over pairs fitted better than the worst pair, because B1's flag judges the whole line.
- **Calibration data.** The features were computed on B1's own commit (`3533f3e`, a worktree), not on the current main, because T23b has redrawn many families since. Labels: B1's `same_stage_flag` for the 298 multi-form families (185 flagged). Data: `planning/art-review/T23c/stages-b1-pairs.tsv`; script: `planning/art-review/T23c/stages-calibrate.py`.
- **The bar constraint overrides four grader labels.** B1's graders flagged four of the nine bar families (scrapmutt, velkit, wardnub, wobfin) as same-stage. The brief says not to flag the bar families, so the threshold sits just above the flattest bar family (wardnub, 0.273). This caps recall: the flattest bar pairs (wobstride to wobmaw, height IoU 0.80) are flatter than about half of the flagged lines.
- **Weights.** Grid and random search over the five weights, maximising F1 under the bar constraint, then rounded to a simple set that fitted as well (F1 0.627 at the best bar-safe threshold, against 0.605 for the raw search optimum).
- **Result on B1's commit (the shipped lint, threshold 0.275):** 113 families flagged; precision **0.81** (92 of 113 agree with the graders), recall **0.50** (92 of 185); AUC 0.75. Five-fold cross-validation of the whole search: precision 0.83, recall 0.51. Height IoU alone, at a bar-safe threshold, reaches only 0.13 recall at 0.80 precision; the pose term carries most of the gain.
- **Warning, not failure.** The test prints the offenders (`stage lint: N families with flat stages …`) and passes. It does fail if the lint's self-test breaks (a form against itself must score as flat, a quadruped against a serpent as distinct).
- **Grader noise.** The graders were language-model agents (B1 §1) and two of them split the catalog, so the labels themselves are noisy. Precision is the number to trust; the lint misses about half the lines a grader would flag, mostly lines that change only a prop.

## Type-cue kit (`content/art/plans/kit.ts`, additive)

- **Helpers:** Ghost `wispTrail`, `hollowEyes`, `hemBand` (waves: a pale faded hem); Light `rayFrill`, `glowRim`, `prismFacets`, `rayMarks`; Fighting `wraps`, `scarBrow`; Terra `strata`, `spadeClaws`, `dustKick`, `hemBand` (teeth: a soil crust).
- **No existing helper changed.** The bake output (art JSON plus the rig and 48 px icon SVG) of all 874 forms was hashed before and after the kit change: identical.
- **No opacity.** The contract has no per-prim opacity, so "translucent" and "faded" are drawn as a pale hem band in a lighter slot and a body that tapers into lobes, not as alpha.
- **The halo is a frill.** A floating ring would be an accessory that ignores anatomy; `rayFrill` draws a solid fan of rays rooted behind the head or neck (a frill of skin, fin or feather), and `glowRim` lights the upper edge of a body piece.
- **Size floor.** Every helper draws a few large shapes (bands ≥ 7 units, puffs ≥ 0.6 of the first, at most three facets or five rays), so nothing turns to speckle at 48 px (GDD v0.56).
- **`wispTrail` fans its lobes across the trail direction**, whatever the slope of the attach line, after a first draft collapsed into one spike when the attach line ran along the trail.

## Final-form consistency lint (added at the integrator's request)

- **Where it lives:** `tools/art-review/finals.ts`. It runs as a second warning-only test in `art.test.ts`, and `node tools/art-review/run.mjs finals x` prints one row per evolution chain, comparing stage 1 with the final.
- **Rule.** A chain is flagged when the ΔE between the base palette slots of stage 1 and the final is **19 or more**, or when the body plan changes. Each branch counts as its own chain.
- **Features reported but not used in the rule:**
  - the dominant fill (the palette slot with the largest painted share): ΔE between the two forms' dominant colours;
  - the area-weighted mean colour;
  - bone-set and piece-set Jaccard distances.

  The dominant fill swaps slot on good lines (woblobe's final, a bar family: ΔE 45 with an unchanged base), so it gives false alarms. Bone topology does not separate the breaks either: nutgrub, a bar family, changes 70% of its bones from grub to beetle, while the breaks change 20–29%.
- **Calibration.** Positives are the integrator's four (tuskpup 31.4, jaspling 33.6, oozeskip 19.5, clodskip 31.5). The threshold sits just under oozeskip. Every bar family scores 0.0.
- **Result on the integrator's main at e39a498:** 20 lines flagged.
  - **Recall:** 4 of 4 on the integrator's set. It also flags every line B1 described as a colour break: rheokit, noxfuzz, tektibun, ignitad, jadebud, twillow and aerofuzz. The lines B1 flagged for other reasons (species, object reads) are not colour breaks and are not caught.
  - **Precision: 11 / 20 = 0.55** against B1's notes.
  - **The other nine:** axomere, folihop, furlin, hauntmite, hoopcoil, impkin, lithgaze, tanglewisp, twigjab. Most are branch forms that change type and palette by design. B1 calls one of them strong (tanglewisp) and another cohesive only by colour (hexember is below the threshold).

  That makes the lint a review prompt, not a verdict. It stays a warning.
- **Branch exemption: tested, not applied.** The integrator proposed exempting branch finals whose primary type differs from stage 1, to raise precision. Main at e39a498 has 20 flagged chains, and **all 20 are such branches**. That includes all four of the integrator's positives: tuskfloe, jaspernight, oozecrust and clodwyrm are type-changing branch finals. It also includes every colour break B1 named. The exemption would therefore flag nothing: recall 0, precision undefined. The lint now marks these chains (`typedBranch`) in its report but still flags them. The integrator decides.
- **Integrator's ruling:** keep the flag as it is: a warning only, ΔE ≥ 19, with the `typedBranch` column, and no exemption. Precision 0.55 is acceptable for a warning.
- **Open option, not adopted:** typed branches could be required to keep stage 1's second or accent slot, so that the line keeps one shared colour. The owner's branch rule does not require this, so it would be a new design rule and needs the owner. It has not been calibrated.

## Redraws, cues and integration

- **Which flat lines.** The families the stage lint flags most strongly on main, in order. Families owned by T23d, T23c-arach and T23c-franchise were skipped (integrator's scope messages). When T23d took over sporestar, dockpinch, marblenip, pebclaw and nettlepuff mid-task, the next flattest lines replaced them: halnip, bitternook, rimestilt, threnwhelp and wetwader.
- **Redraw rule.** Each stage changes posture or silhouette: a crouched or tucked juvenile, a mid stage in a different stance, a final that rears, spreads or lunges. Proportions mature (smaller head, longer limbs). Slots, types, ids, names, concepts, palettes, size classes and anatomy tags are kept. The stage `change` texts in the briefs were rewritten to describe the new postures.
- **Type cues: which forms.** Every form whose primary type is Ghost, Light, Fighting or Terra and whose type B1's quiz missed, outside other tracks' families. Five families on B1's list (hobcap, dormorel, shockprawn, lashrill, gleamole) were renamed and redesigned in T23b and are no longer in the catalog under those names, so they were skipped.
- **Agents did not run `git checkout` on dropped families** they had never edited. In the shared working tree that would have wiped T23d's work. This was the right call.
- **Brief text after the finals fixes.** tuskpup (no shoulder plates, wades rather than swims on the ice branch), jaspling (the teal hide stays on the dark branch) and oozeskip (the sulphur branch squats rather than sits upright) were updated to match the art. Only the catalog text changes; the generator reads the pinned text.
- **Pins.** All 32 families whose brief this track changed are in `tools/family-data/pins.ts`, with the brief fields as on main 68d48bf. Counted over types, base, learnset, movePlan, teachable, talentPaths, talentExtras, evolutions, anatomy and habitats: **0 differences** against main for those 32 families, and 0 for the whole catalog. Only `CATALOG_TEXT` changed, in 32 data files.
- **`scarBrow` changed once more, before any merge to main.** Its scar line started above the brow. Interior lines do not count toward the art bounds but do count toward rig layers, so the line spilled out of the rig frame (bakery test). It now runs inside the brow. This changes only this track's forms.
- **threnwhelp's wing ribs end at 82% of the finger length** (was 92%), for the same reason.
- **Bake identity.** Comparing art JSON, rig SVG and 48 px icon SVG against main 68d48bf, all 641 forms in families this track did not touch are byte-identical.

## Art pass 2 (B1 round three), group B: 28 families

The integrator assigned 28 families that failed B1 round three (`claude/B1c` 45b32e5, `planning/art-review/blind/after-t23c/pass-fail.tsv` and B1.md §12.3). The branch was fast-forwarded to main 3d5f9c0, which already contained this track's first pass.

### Final-form lint now checks the body plan

- **Rule.** A line is flagged when any one of these holds:
  - the final's base hue drifts (ΔE ≥ 19, unchanged);
  - a later stage keeps under 35% of stage 1's limb area (`limbKeep`; stage 1 must show at least 5% limbs);
  - a later stage's limb-bone count changes by 3 or more (`limbDelta`).

  Limb area is the share of the 64 px silhouette that only leg, arm and wing pieces cover.
- **Posture class is reported, not flagged.** Posture class is taken from the art bounds: upright, level or long. Rearing finals change it by design, and the stage lint rewards exactly that. On the calibration data it added false flags and no hits.
- **Calibration** on main 3d5f9c0 against B1 round three's 16 stage-break lines, out of 211 judged multi-form families:
  - **Rule as shipped:** precision 0.53 (10 of 19 judged flags), recall 0.62 (10 of 16).
  - **The integrator's six named lines** (ignitad, folihop, oozeskip, jadebud, oasthatch, rheokit): 6 of 6 caught.
  - **Bar families:** 0 flagged.
  - **For comparison:** the hue rule alone reaches precision 0.69 and recall 0.56, and misses oozeskip. oozeskip's legs shrink from 11% to 4% of its silhouette as it turns into a mound.
- **Misses.** charlug, eonfern, fossipinch, humdrom, lomskitter and riftspin keep their limb area and hue but change species or read (for example a vehicle frame). Silhouette statistics cannot see that.
- **Extra flags.** axomere, impkin, kuprapede, meltbead, narwee, nocivet, noxfuzz, quarrox and ulubell are typed branches or limbless-to-limbed changes that B1 did not call breaks. The lint stays a warning.

### Art decisions in pass 2

- **Ownership.** Only the 28 assigned families were edited. The bake hashes against main 3d5f9c0 show 70 changed forms, all in those 28 families, and none elsewhere. No kit change was needed.
- **Stats untouched.** The 18 families whose briefs changed here and were not yet pinned are added to `tools/family-data/pins.ts`, with the brief fields as on main 3d5f9c0. The other 10 were already pinned. Counted over types, base, learnset, movePlan, teachable, talentPaths, talentExtras, evolutions, anatomy and habitats, the diff against main is 0 for the whole catalog. Every form's anatomy tags, plan and size class are unchanged, and every form keeps its eyes.
- **Palette changes.** These were made where B1's reason needed a distinct value or a move away from a resemblance. Each stays within its own line, with final base ΔE under 19.
  - **To move away from a franchise resemblance** (medium notes): jaspling (teal to plum-grey), kavespin (green to ink-indigo), hurlbur (green mat to straw-gold tumbleweed), gnawchick (mauve to verdigris teal), gristkit (sand to rust-cinnamon) and kizzgrub (near-black second colour to heather plum).
  - **To break a 48 px look-alike:** gusherpup (slate teal to basalt red), lomskitter (dark slate back) and ignitad (the whole line to ember rose, away from the two other axolotl lines).
  - **On the requested fix:** gnashnip, to red-brown as B1's fix asked.
- **ignilorn is a Ghost form that keeps the line's rose palette.** B1's fix and the integrator's priority asked for the final to keep pink, while the standing rule says Ghost palettes stay as they are. The line break was the listed failure, so the line's palette won. The Ghost cue is carried by shape: glow eyes, a faded band and a smoke veil. Flagged to the integrator.
- **hurlbur's final no longer stands upright.** It bounds on all fours under a tumbleweed coat, to leave the upright spiny-hedgehog resemblance. Limb count and plan are unchanged.
- **hauntumbra stays the one dark form in hauntmite's line.** It is now the same cream moth body with dark crescent forewings, base ΔE 8.7. Its slot-share lint warnings come from the dark wings.
- **Second iterations** were requested after review for hailcub (stages 1 and 2 shared a stance), lomskitter (still a cirrip look-alike) and gnashnip (stage 2 still the same silhouette). All three now pass on those reasons.
