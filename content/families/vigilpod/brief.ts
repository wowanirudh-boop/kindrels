// Catalog slot: fw-x2-02
import { familyId, formId } from "../../../src/contracts/ids";
import type { FamilyBrief } from "../../art/plans/types";

export const brief: FamilyBrief = {
  familyId: familyId("vigilpod"),
  version: 2,
  concept:
    "A living-fossil horseshoe crab that reads the stars: its smooth domed shell is dotted like a star map, and when it grows it levers its front up on its tail spike to face the sky, the dots join into a glowing constellation and the spike tip glows like a comet.",
  inspiration: [
    "horseshoe crabs (the domed horseshoe shell, hinged abdomen with side spines, long tail spine, compound eyes)",
    "star charts and constellation lines",
    "comets and their glowing tails",
  ],
  catalog: { kind: "exclusive", home: "first-wilds", regions: ["first-wilds"] },
  habitats: [
    "First Wilds tidal estuary beaches on clear nights",
    "the mud flats below the fossil cliffs",
  ],
  plan: "crustacean",
  motion:
    "both stages breathe slowly and strike with the claws; Vigilstar breathes slower",
  typeLogic:
    "Psychic: it keeps an unblinking vigil and senses what is coming from the turn of the sky. Astra: its shell is a living star map that lights up with the night sky.",
  palette: {
    base: "#4A4FA0",
    second: "#ECEAFB",
    accent: "#B07AE8",
    extra: "#FFE29A",
  },
  typeCueSlot: "accent",
  shapeCues: {
    psychic:
      "violet compound eyes that watch without blinking and a violet glow on the shell",
    astra:
      "star-white dots scattered like a star map, joined into a constellation with a bright star",
  },
  hook: "a smooth domed horseshoe shell dotted like a star map, with a spined hinged tail plate and a long tail spike lying low behind",
  anchors: [
    "deep indigo-blue domed shell with a star-white rim",
    "star-white star-map dots",
    "violet compound eyes",
    "the hinged spined abdomen and the long tail spine lying low behind",
  ],
  eyes: "compound eyes with violet irises, set high on the front of the dome",
  stages: [
    {
      formId: formId("vigilpod"),
      name: "Vigilpod",
      stage: 1,
      cls: "s",
      scale: 1,
      types: ["psychic", "astra"],
      change:
        "base: a low horseshoe dome seen from above with a few star dots and two compound eyes, jointed legs with small pincers peeking under the rim, a hinged spined tail plate and a long tail spike lying low on the sand",
      anatomy: ["claws", "legs", "shell", "tail"],
    },
    {
      formId: formId("vigilstar"),
      name: "Vigilstar",
      stage: 2,
      from: formId("vigilpod"),
      cls: "l",
      scale: 1,
      types: ["psychic", "astra"],
      change:
        "levers its front up off the sand on its planted tail spike to face the night sky, showing its walking legs; the star dots on its dome join into a constellation with a violet star and a gold bright star, and the spike tip glows pale gold like a comet",
      anatomy: ["claws", "legs", "shell", "tail"],
      branchNote: "Suggested condition: level up at night under a clear sky.",
    },
  ],
  lookAlikeWatch: [
    "Not a helmet or a bowl with eyes: jointed legs, pincers, the hinged abdomen and the tail spine stay visible. The tail spike lies low or is planted as a lever, never raised like a pole.",
    "Archetypes avoided: a brown fossil shell creature with eyes peering from under a dome; a starfish with a jewel core; a trilobite with a single plate.",
  ],
  nameNotes: "Vigil + pod; vigil + star. Shared Vigil- prefix.",
  alternates: ["Starwatch", "Domewatch"],
  lore: "On the night before a great storm, every Vigilpod on the estuary turns its tail spine the same way.",
};
