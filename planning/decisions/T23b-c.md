# T23b share c (batches P09–P12): minor decisions

Track T23b (creature redesign pass), share c = families whose production batch is P09, P10, P11 or P12.

1. **Which repeat to keep.** For each repeated concept the share keeps a family only where it is the best of the concept; otherwise it gets a new real-animal concept in the same slot:
   - mantis-shrimp boxer: Pugrill (P11) is redesigned (a skeleton shrimp); the P01 boxer is the stronger batch's version.
   - star-nosed mole: Umbersnout (P12) is redesigned (an echidna).
   - rolling armadillo: Pangroll (P11) is redesigned (a drumming grouse); the P04 family is the original.
   - sail-finned mudskipper: Oozeskip (P10) is redesigned (a capybara); the review named it the repeat.
   - mushroom with a face: Mushrime (P09) and Poxpuff (P11) are both redesigned (a frost leaf-tailed gecko; a spotted skunk); a mushroom family outside this share (not on the weakest list) keeps the concept.
   - pika: Rockpika (P12) is **kept**: the review reads it as an animal, while the other pika (P03) is on the weakest list as a mound with a face.
   Rationale: the review's "weakest 20" names these share-c families as the repeats; replacement concepts were checked against every brief in `content/families/` (no existing skunk, echidna, capybara, grouse, skeleton shrimp, tent bat or leaf-tailed gecko).
2. **Plan changes.** A new concept may change the body plan where the old plan forced the object read (fungus → saurian, quadruped; plant → chiropter; crustacean stays). Plan counts stay far under the cap of 28. Rationale: T23b keeps slot, types, stage count and data shape; the plan is not bound in `plan.json`.
3. **Names kept where the roots still fit** (Poxpuff: pox + puff of musk; Pangroll: clang + drum roll; Pugrill: pugilist + krill-like crustacean; Umbersnout; Ulucairn). Renames only where a root named the old object (see the redesign record). Rationale: fewer id changes for the integrator; T23b allows keeping ids unless the name changes.
4. **Not changed:** Mythroll (P09, an armadillo ball) is not in the review's repeats table and is at the bar in its batch record; Pagorime (P11, final stage of a seal line) is a walrus bull but not in the walrus table. Both are flagged for the integrator rather than redesigned.
