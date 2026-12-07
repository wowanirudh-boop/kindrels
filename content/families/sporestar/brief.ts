import { familyId, formId } from "../../../src/contracts/ids";
import type { FamilyBrief } from "../../art/plans/types";

export const brief: FamilyBrief = {
  familyId: familyId("sporestar"),
  version: 2,
  concept:
    "A harvestman of the old forest floor: one round, flat-bottomed ochre body slung between eight high-arched legs like the split rays of an earthstar, eyes on a little turret, moss tubercles on its back. Grown, it stalks on stilts with its long feeler legs raised.",
  inspiration: [
    "harvestmen (daddy-long-legs): one fused round body, eight long high-kneed legs, the second pair used as feelers, and two eyes on a turret",
    "earthstar fungi, whose split rays arch down and lift the round sac off the ground, and moss cushions on forest soil",
  ],
  catalog: { kind: "exclusive", home: "first-wilds", regions: ["first-wilds"] },
  habitats: ["old forest floor", "mossy banks under the first trees"],
  plan: "arachnid",
  motion: "bob idle, bouncing on its legs; pounce attack",
  typeLogic:
    "Terra: an earth-coloured forest-floor dweller whose body sits like a flat-bottomed mound between its legs. Grass: it lives in moss, and moss tubercles grow on its back.",
  palette: {
    base: "#B98A4E",
    second: "#EFDDBC",
    accent: "#6E9B3A",
    extra: "#5E3D26",
  },
  typeCueSlot: "accent",
  shapeCues: {
    terra: "a flat-bottomed mound of a body in ochre and umber",
    grass: "moss-green tubercle tufts sprouting on its back",
  },
  hook: "a round ochre body slung between eight high-arched legs, with eyes on a turret",
  anchors: [
    "ochre round body with an umber saddle and cream dapples",
    "eight long ochre legs with high umber knees",
    "two eyes on a turret on top of the body",
    "moss tubercles on the back",
  ],
  eyes: "bead, two, on the eye turret, umber irises",
  stages: [
    {
      formId: formId("sporestar"),
      name: "Sporestar",
      stage: 1,
      cls: "xs",
      scale: 1,
      types: ["terra", "grass"],
      change:
        "base: a small harvestman, body slung low between eight arched legs, two moss tufts",
      anatomy: ["legs"],
    },
    {
      formId: formId("sporegrove"),
      name: "Sporegrove",
      stage: 2,
      from: formId("sporestar"),
      cls: "s",
      scale: 1,
      types: ["terra", "grass"],
      change:
        "raised high on longer stilt legs mid-stride, the long feeler legs lifted forward; the moss on its back grows thick",
      anatomy: ["legs"],
    },
  ],
  lookAlikeWatch: [
    "Archetype avoided: a mushroom with a cap and a face; this is an animal, a harvestman, and has no cap.",
    "Roster spiders (Brookskip, Itchspin, Noxfuzz and others): a spider has a waist between two body parts, fangs and many eyes; Sporestar has one round body, two eyes on a turret and much higher knees.",
    "Roster: Chasmole is the star-nosed mole; Sporestar keeps the earthstar only as a likeness of its arched legs.",
  ],
  nameNotes:
    'Spore + star: the earthstar likeness of its arched legs and its mossy forest floor; spore + grove. With the harvestman concept the "spore" part is only a habitat echo.',
  alternates: ["Puffstar", "Earthstride"],
  lore: "Children in the First Wilds tap a Sporestar for luck; it bobs up and down on its legs and stalks off offended.",
};
