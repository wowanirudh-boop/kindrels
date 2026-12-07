import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cogwhorl'),
  version: 1,
  concept:
    'A calm nautilus of the delta mouth whose rose shell grows brass cog-teeth along its keel; it drifts in the flooded catacombs reading the tides, and the ring-marked whorls of its shell glow when it thinks.',
  inspiration: [
    'chambered nautilus: hood, pinhole eyes, a beard of many short tentacles, a tiger-striped coiled shell',
    'fossil ammonites weathering out of desert dunes, and brass gear wheels and orreries',
  ],
  catalog: { kind: 'shared', home: 'tidewater', tier: 3, regions: ['tidewater', 'starwell', 'fjord'] },
  habitats: ['flooded catacombs', 'deep channels at the delta mouth', 'the dune belt (as fossil shells)'],
  plan: 'shelled',
  motion:
    'bob idle with the tentacle beard swaying; slam attack: it rolls its cog shell forward like a wheel',
  typeLogic:
    'Metal: the brass cog-teeth on the shell keel and the brass lip of the aperture. Psychic: the concentric ring whorls of the shell with a calm glowing eye-spot at the centre, and the symmetric bead-set halo ring of Cogoracle.',
  palette: { base: '#E9AEBF', second: '#7C4A76', accent: '#D9A441', extra: '#FFF1DE' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'straight-edged brass cog-teeth around the keel, a brass aperture lip',
    psychic: 'concentric whorl rings with a glowing circle at the centre; a symmetric halo ring on the final',
  },
  hook: 'a coiled rose shell whose brass keel nubs grow into a ring of cog-teeth',
  anchors: [
    'plum leathery hood over the head',
    'a beard of short curling tentacles',
    'concentric whorls with a pale glowing eye-spot at the centre of the coil',
  ],
  eyes: 'gentle, two, under the hood at the front of the head; plum irises; calm and patient',
  stages: [
    {
      formId: formId('cogwhorl'),
      name: 'Cogwhorl',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['metal', 'psychic'],
      change:
        'base: a small plain-edged shell with only three brass nubs; the big-eyed head and the tentacle beard are larger than the shell',
      anatomy: ['shell', 'tentacles'],
    },
    {
      formId: formId('cogchamber'),
      name: 'Cogchamber',
      stage: 2,
      from: formId('cogwhorl'),
      cls: 's',
      scale: 1,
      types: ['metal', 'psychic'],
      change:
        'the shell outgrows the head and gains a full row of brass cog-teeth, with wavy ammonite suture lines across the whorl; the hood spreads wider',
      anatomy: ['shell', 'tentacles'],
    },
    {
      formId: formId('cogoracle'),
      name: 'Cogoracle',
      stage: 3,
      from: formId('cogchamber'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'psychic'],
      change:
        'a symmetric plum halo ring set with six pale beads stands behind the shell; long tentacles rise in a calm, poised fan',
      anatomy: ['shell', 'tentacles'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other shelled and tentacled forms; keep the cog-toothed coil as the only hook.',
    'Archetypes avoided: a spiral-shelled fossil with a spiky beaked face; a hermit crab in a shell; a snail with eye stalks; a spinning-top or clock creature.',
    'Always an animal: a hood, eyes and tentacles come out of the shell aperture; the face is never painted on the shell.',
  ],
  nameNotes:
    'Cog + whorl (a coil of the shell); chamber for the shell chambers; oracle for the calm psychic final.',
  alternates: ['Gearnaut', 'Coglius'],
  lore: 'Catacomb keepers say a Cogoracle can tell the next flood tide by the turning of its halo.',
};
