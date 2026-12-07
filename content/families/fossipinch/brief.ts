import { familyId, formId } from "../../../src/contracts/ids";
import type { FamilyBrief } from "../../art/plans/types";

// Catalog slot sh-2-36 (forms: sh-2-36-a = fossipinch, sh-2-36-b = fossiclast), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId("fossipinch"),
  version: 3,
  concept:
    "A box crab whose high domed carapace is fossil-bearing limestone with an ammonite set in it; it folds its two broad crested claws flat over its face like a shield, and the adult flings them open to threaten.",
  inspiration: [
    "box crabs: a compact domed carapace and broad flattened claws with toothed crests, folded against the face",
    "ammonite fossils in split limestone",
    "scree slopes and lichen-flecked boulders",
  ],
  catalog: {
    kind: "shared",
    home: "terrace",
    tier: 3,
    regions: ["terrace", "starwell", "fjord"],
  },
  habitats: [
    "terrace stream beds",
    "scree under the quarries",
    "fjord shingle",
  ],
  plan: "crustacean",
  motion:
    "breathe idle; strike attack with a claw (Fossiclast slams with the crushing claw)",
  typeLogic:
    "Rock: its shell is a dome of limestone with a fossil in it, and its claws close over its face like a stone door when it hides in scree.",
  palette: {
    base: "#CDB58C",
    second: "#7A5A3A",
    accent: "#C8922A",
    extra: "#3E2E22",
  },
  typeCueSlot: "base",
  shapeCues: {
    rock: "a limestone dome with strata seams, a spiral ammonite fossil set in it, and toothed stone crests on the claws",
  },
  hook: "two broad crested umber claws folded flat over the face like a shield, under a pale limestone dome with an ammonite",
  anchors: [
    "pale limestone dome with strata seams and an ochre ammonite",
    "broad umber claws with toothed crests and ochre knobs",
    "stalked bead eyes peeking over the claws",
  ],
  eyes: "bead, two, on short stalks peeking over the folded claws",
  stages: [
    {
      formId: formId("fossipinch"),
      name: "Fossipinch",
      stage: 1,
      cls: "s",
      scale: 1,
      types: ["rock"],
      change:
        "base: a compact box crab, a tall limestone dome with a small ammonite, both crested claws folded up over its face as a shield, short legs peeking out below",
      anatomy: ["claws", "legs", "shell"],
    },
    {
      formId: formId("fossiclast"),
      name: "Fossiclast",
      stage: 2,
      from: formId("fossipinch"),
      cls: "m",
      scale: 1,
      types: ["rock"],
      change:
        "the claws open out from the shield and rise in a threat pose, fingers gaping; the dome grows broader and its crown rises into a fossil crest holding a large ammonite",
      anatomy: ["claws", "legs", "shell"],
    },
  ],
  lookAlikeWatch: [
    "Roster: Tongpinch (teal crab with raised claws) and Pebclaw (grey, low and wide): keep this one warm cream and umber, compact and domed, claws folded at stage 1.",
    "Keep the fossil set in the stone of the dome, never a snail shell riding on top.",
    "Archetypes avoided: a hermit crab in a borrowed shell; a fossil skeleton creature; a living boulder with arms.",
  ],
  nameNotes:
    'Fossil + pinch; fossil + -clast (a broken rock fragment). Shared "fossi" root.',
  alternates: ["Ammocrab", "Stratapinch"],
  lore: "Quarry workers split stones on the terrace and sometimes find a Fossipinch still asleep inside.",
};
