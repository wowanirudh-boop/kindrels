// Catalog slot: sh-3-21 (sh-3-21-a, sh-3-21-b, sh-3-21-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rakulit'),
  version: 1,
  concept:
    'A kiln lizard of fired terracotta whose back is dipped in cream crackle glaze; clay heat vents rise along its spine and grow into chimneys.',
  inspiration: [
    'monitor lizards and skinks basking on warm rock',
    'raku pottery: red clay, white crackle glaze, pots pulled glowing from a small kiln',
  ],
  catalog: { kind: 'shared', home: 'sky-shelf', tier: 2, regions: ['sky-shelf', 'first-wilds'] },
  habitats: ['sun-baked island ledges', 'old kiln yards by the gondola stations'],
  plan: 'saurian',
  motion: 'slow breathe with a vent glow pulse; lunge attack (Rakumaw slams)',
  typeLogic:
    'Fire: a living kiln that glows from its vents. Terra: it is made of fired clay and digs basking hollows in the island soil.',
  palette: { base: '#D4552E', second: '#F1E1C8', accent: '#FFC93C', extra: '#3A2A2C' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'glowing teardrop vent mouths and ember-gold heat in each chimney',
    terra: 'flat-bottomed clay mounds and chimney stacks, a low wide stance',
  },
  hook: 'clay heat vents along the spine: two vents, then three, then a row of tall glowing chimneys',
  anchors: [
    'cream crackle glaze over the back, dripping down the flanks',
    'terracotta red clay body with soot-black claws',
    'a blunt lizard snout with a soot nostril',
  ],
  eyes: 'keen with gold irises (watchful, warm); a long smile line along the jaw',
  stages: [
    {
      formId: formId('rakulit'),
      name: 'Rakulit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire', 'terra'],
      change: 'base: a big-headed gecko-like hatchling, head held up, tail curled over; two small vents',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('rakuskink'),
      name: 'Rakuskink',
      stage: 2,
      from: formId('rakulit'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'terra'],
      change: 'stretches into a long, low skink with the head flat and forward; three vents in a row',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
    {
      formId: formId('rakumaw'),
      name: 'Rakumaw',
      stage: 3,
      from: formId('rakuskink'),
      cls: 'l',
      scale: 1,
      types: ['fire', 'terra'],
      change:
        'stands high on straight legs as a monitor with the neck raised; the vents become four tall chimneys over a heavy plated back',
      anatomy: ['legs', 'tail', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Zapsand is a low stone lizard too; Rakulit is red clay with cream glaze and vents, never angular slabs or glass.',
    'Archetypes avoided: an orange upright fire lizard with a flame on its tail; a fire salamander with a burning back.',
    'The tail never carries flame; heat shows only inside the vents, and the body stays a deep clay red, not orange.',
  ],
  nameNotes: 'Raku (the glaze firing) + lit (lit kiln); Raku + skink; Raku + maw (the kiln mouth).',
  alternates: ['Kilnkin', 'Glazemaw'],
  lore: 'Potters leave unfired cups on the ledges at night and find them glazed by morning.',
};
