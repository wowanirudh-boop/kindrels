import { familyId, formId } from "../../../src/contracts/ids";
import type { FamilyBrief } from "../../art/plans/types";

export const brief: FamilyBrief = {
  familyId: familyId("pugrill"),
  version: 3,
  concept:
    "A skeleton shrimp of the shore beneath the Sky Shelf: a stick of a crustacean that stands upright on short hooked hind legs clutching a small stone and spars with a pair of big hinged jack-knife claws held up in a guard. Young, it is squat and hunched; it grows tall and upright, then armoured and spiked, lunging off its stone with massive claw forearms.",
  inspiration: [
    "skeleton shrimp (caprellid amphipods): a thin segmented body standing upright on hooked hind legs, big grasping claws on the second segment, gill paddles on the middle segments, two pairs of antennae",
    "skeleton shrimp males that fight with their enlarged claws",
    "a boxer in a high guard, then lunging",
  ],
  catalog: { kind: "exclusive", home: "sky-shelf", regions: ["sky-shelf"] },
  habitats: [
    "tide pools on the shore beneath the shelf",
    "weed-grown stones where fallen Astra stone meets the sea",
  ],
  plan: "crustacean",
  motion:
    "sway idle with the claws twitching in guard; strike attack (a claw jab); Pugmauler slams",
  typeLogic:
    "Fighting: it spars with its claws held up like a boxer, guard then jab then lunge. Brick red and tan, with trapezoid plates and spines on the armoured final form.",
  palette: {
    base: "#C8453A",
    second: "#F2D0A4",
    accent: "#2FA39B",
    extra: "#6E2236",
  },
  typeCueSlot: "base",
  shapeCues: {
    fighting:
      "big fists: two broad hinged claws held up in a guard, the tan finger folded like a jack-knife; maroon spines and a trapezoid plate at the last stage; brick red with tan",
  },
  hook: "a gaunt upright stick-segmented body with big hinged jack-knife claws held up in a guard",
  anchors: [
    "a thin brick-red body of stacked segments standing upright, with teal gill paddles on the middle segments",
    "big hinged claws (a broad red palm with a tan hooked finger folded against maroon spines) held up in a guard",
    "two pairs of antennae: a long red upper pair and a shorter tan lower pair",
    "short hooked hind legs clustered at the base of the body, clutching a small sea stone",
  ],
  eyes: "round house eyes set low on the side of the small head, maroon iris; keen at stage 2, stern at stage 3",
  stages: [
    {
      formId: formId("pugrill"),
      name: "Pugrill",
      stage: 1,
      cls: "s",
      scale: 1,
      types: ["fighting"],
      change:
        "base: a squat young skeleton shrimp hunched over a small stone, three thick segments curled forward on short hooked hind legs, both claws tucked up in front of its face",
      anatomy: ["claws", "legs", "shell"],
    },
    {
      formId: formId("pugstrike"),
      name: "Pugstrike",
      stage: 2,
      from: formId("pugrill"),
      cls: "m",
      scale: 1,
      types: ["fighting"],
      change:
        "tall and upright, with six segments and three gill paddles; both claws go up, one high behind the head and one forward, in a full guard",
      anatomy: ["claws", "legs", "shell"],
    },
    {
      formId: formId("pugmauler"),
      name: "Pugmauler",
      stage: 3,
      from: formId("pugstrike"),
      cls: "l",
      scale: 1,
      types: ["fighting"],
      change:
        "lunges forward off its stone: the body slants low towards the foe, the segments grow maroon dorsal spines and a trapezoid shoulder plate, and the claws become massive forearms",
      anatomy: ["claws", "legs", "shell"],
    },
  ],
  lookAlikeWatch: [
    "Danger list: a mantis shrimp. No club fists, no stalked eyes, no tail fan, no wide carapace: the body is a stick of segments standing upright and the claws are broad palms with a folding finger.",
    "Danger list: a praying mantis. It keeps crustacean antennae (two pairs), a segmented stick body with gill paddles, hooked hind legs and no wings or triangular head.",
    "Archetypes avoided: a crab or lobster with pincers; a boxing kangaroo. The claws are part of the body, never gloves.",
  ],
  nameNotes:
    "Pug (pugilist, a boxer) + grill (krill, a small crustacean); pug + strike; pug + mauler. Names kept from version 1.",
  alternates: ["Pummelprawn", "Pugsquill"],
  lore: "Tide-pool children on the shore beneath the Sky Shelf put two Pugrill on one stone to watch them spar; the one that keeps the stone keeps its guard up for the rest of the day.",
};
