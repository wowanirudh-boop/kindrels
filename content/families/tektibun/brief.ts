import { familyId, formId } from "../../../src/contracts/ids";
import type { FamilyBrief } from "../../art/plans/types";

export const brief: FamilyBrief = {
  familyId: familyId("tektibun"),
  version: 2,
  concept:
    "A hedgehog that fell with a meteorite: its quills grow in pitted indigo crust plates split by glowing molten seams, and a comet crest of molten quills streams off its brow. In the Iron Capital foundries it can cool into hammered meteoric iron.",
  inspiration: [
    "hedgehogs: a dome of quills over a small pointed face, curling into a ball and raising the quills when threatened",
    "fallen meteorites: fusion crust, regmaglypt pits and molten seams",
    "comets and their streaming tails",
    "cut meteoric iron with its crosshatched etch pattern",
  ],
  catalog: {
    kind: "shared",
    home: "iron-capital",
    tier: 4,
    regions: ["tidewater", "sky-shelf", "iron-capital", "first-wilds"],
  },
  habitats: [
    "impact craters on the Sky Shelf",
    "foundry yards of the Iron Capital",
    "night beaches",
    "First Wilds clearings",
  ],
  plan: "round",
  motion:
    "bobs with a flickering tail and pounces; Tektiforge bobs heavily and slams",
  typeLogic:
    "Astra: a piece of the night sky that fell, deep indigo crust with pits. Fire: the molten seams between the quill plates and the comet crest. The Iron Capital branch cools into Metal: the seams close, the quills set as forged indigo meteoric iron with a metal sheen (the base hue is kept), and only ember tips stay on the brow quills and in the eyes.",
  palette: {
    base: "#2F3A66",
    second: "#F2E6D8",
    accent: "#FF8A3A",
    extra: "#1E2240",
  },
  typeCueSlot: "accent",
  shapeCues: {
    astra:
      "a domed night-blue quill coat with crater pits and a comet-trail crest",
    fire: "orange molten seams between the crust plates and teardrop flame locks in the brow crest",
    metal:
      "straight-edged forged quills with a metal sheen, bristling out like a spiked star",
  },
  hook: "a dome of pitted indigo crust quills split by molten seams, with a molten comet crest streaming off the brow",
  anchors: [
    "quill coat in indigo crust plates with crater pits and molten seams",
    "small cream hedgehog face with a pointed snout and dark nose",
    "orange comet crest on the brow",
    "short indigo legs with pale clawed paws",
  ],
  eyes: "round eyes on the small face; keen on Tektiflare; Tektiforge has stern eyes with an ember iris",
  stages: [
    {
      formId: formId("tektibun"),
      name: "Tektibun",
      stage: 1,
      cls: "s",
      scale: 1,
      types: ["astra", "fire"],
      change:
        "base: a hoglet half-curled under its domed crust quills, face peeking out, a small comet crest",
      anatomy: ["legs", "claws", "tail"],
    },
    {
      formId: formId("tektiflare"),
      name: "Tektiflare",
      stage: 2,
      from: formId("tektibun"),
      cls: "m",
      scale: 1,
      types: ["astra", "fire"],
      change:
        "uncurls and charges low on four legs; the quills sweep back like a comet trail over wider molten seams and the crest streams long",
      anatomy: ["legs", "claws", "tail"],
      branchNote: "Suggested condition: level up while it is night.",
    },
    {
      formId: formId("tektiforge"),
      name: "Tektiforge",
      stage: 2,
      from: formId("tektibun"),
      cls: "m",
      scale: 1,
      types: ["metal"],
      change:
        "Iron Capital regional branch: cools into forged meteoric iron and braces in a defensive bristle, head tucked and every quill raised into a spiked star; ember tips stay on the brow quills",
      anatomy: ["legs", "claws", "tail"],
      branchNote:
        "Iron Capital regional branch: level up in the Iron Capital (foundry quench).",
    },
  ],
  lookAlikeWatch: [
    "Must not read as a rock with a face: a hedgehog face, legs and quills at every stage.",
    "Archetype avoided: a round fire hedgehog with flames erupting from its back. The fire here is molten seams between quill plates and a brow crest; no flames on the back or rump.",
    "Roster hedgehogs: Prongstat (lemon spark quills, rears up), Hurlbur (green stem quills, rears up), Pebblume (stone geode back), Vanacurl (porcupine), Umbersnout (echidna). Tektibun is indigo with orange seams and stays on four legs; the final bristles instead of rearing.",
  ],
  nameNotes:
    "Tektite + bun (small round); tekti- + flare; tekti- + forge (the Iron Capital foundry branch).",
  alternates: ["Tektipip", "Tektimane", "Tektisteel"],
  lore: "Foundry workers say a Tektibun that rolls into the quench trough comes out as iron and never burns again.",
};
