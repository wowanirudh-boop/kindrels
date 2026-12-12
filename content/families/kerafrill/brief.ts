// Catalog slot: fj-x2-04
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('kerafrill'),
  version: 1,
  concept:
    'A cobalt sea slug of the fjord kelp whose back bristles with orange cerata tipped in violet venom sacs.',
  inspiration: [
    'aeolid nudibranchs, which store stinging cells in the tips of their cerata',
    'dorid nudibranchs and their feathery gill rosettes; warning colours on reef animals',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['kelp forests', 'tide pools under the sea cliffs', 'the drowned church'],
  plan: 'blob',
  motion: 'pulse idle (the cerata sway); slam attack by flattening onto the foe',
  typeLogic:
    'Poison: its cerata hold stolen stinging cells; the violet tips are the warning. A soft-bodied slug with no limbs.',
  palette: { base: '#4C6FD6', second: '#F08A2C', accent: '#9447C8', extra: '#F4EBD6' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison: 'bulb-tipped cerata in violet, warning colours, a soft dripping-edged frill',
  },
  hook: 'rows of orange finger cerata on the back, each with a violet venom bulb',
  anchors: [
    'cobalt body on a cream frilled foot',
    'two ringed rhinophore horns and two oral tentacles',
    'orange cerata with violet tips',
  ],
  eyes: 'gentle (soft lower lid), two, low on the head between the rhinophores and the oral tentacles',
  stages: [
    {
      formId: formId('kerafrill'),
      name: 'Kerafrill',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['poison'],
      change: 'base: a short sea slug with a frilled foot and seven cerata',
      anatomy: ['noLegs', 'tentacles'],
    },
    {
      formId: formId('keracrest'),
      name: 'Keracrest',
      stage: 2,
      from: formId('kerafrill'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change: 'A developing crest and the emerging markings of Keraplume',
      anatomy: ['noLegs', 'tentacles'],
    },
    {
      formId: formId('keraplume'),
      name: 'Keraplume',
      stage: 3,
      from: formId('keracrest'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change: 'longer, front raised; a big feathery gill plume opens as a crown over the rear of the back',
      anatomy: ['noLegs', 'tentacles'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a purple sludge blob. Kerafrill is cobalt, never purple overall, and has a slug anatomy: a foot, horns, tentacles and cerata.',
    'Roster: Brimbub (a blob, but a rounded flame); Kerafrill is long and low with a frilled foot.',
    'Archetypes avoided: a pink-and-blue sea slug with a lobed rubbery body; a jellyfish with a gem.',
  ],
  nameNotes: 'Kera- (from cerata, horn) + frill (its foot); Kera- + plume (its gill crown).',
  alternates: ['Ceratail', 'Fjordslug'],
  lore: 'Divers in the kelp say: if it is pretty and it is slow, do not touch it.',
};
