import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot sh-2-37 (forms: sh-2-37-a = itchspin, sh-2-37-b = itchweaver, te-rb-05 = itchpounce), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('itchspin'),
  version: 1,
  concept:
    'A terrace field spider that flicks irritant bristles from tufts on its striped abdomen; it grows into a tall orb weaver, or on the terraces into a fluffy jumping spider.',
  inspiration: [
    'tarantulas and their urticating (itching) hairs',
    'garden orb weavers with tall striped abdomens',
    'jumping spiders with big front eyes and raised front legs',
  ],
  catalog: {
    kind: 'shared',
    home: 'terrace',
    tier: 4,
    regions: ['terrace', 'starwell', 'fjord', 'sky-shelf'],
  },
  habitats: ['terrace field margins', 'dry-stone walls', 'tall grass on ridge tops'],
  plan: 'arachnid',
  motion: 'breathe idle; pounce attack',
  typeLogic:
    'Poison: the bristles itch and sting, and the violet body with yellow warning stripes says so. Itchpounce, the Terrace branch, keeps the type and the colours but hunts by jumping.',
  palette: { base: '#8A4FB0', second: '#F2E15A', accent: '#3A2A44', extra: '#F4F0E6' },
  typeCueSlot: 'base',
  shapeCues: {
    poison: 'a violet bulb abdomen with yellow warning stripes and bristle tufts',
  },
  hook: 'pale-tipped bristle tufts on the striped abdomen',
  anchors: [
    'violet body with yellow warning stripes',
    'striped legs with dark joints',
    'dark fangs under a round face',
  ],
  eyes: 'bead, big and glossy, on the front of the head; Itchpounce has two huge round front eyes',
  stages: [
    {
      formId: formId('itchspin'),
      name: 'Itchspin',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['poison'],
      change: 'base: a round field spider with a big face, a striped abdomen and three bristle tufts',
      anatomy: ['legs', 'jaws', 'stinger'],
    },
    {
      formId: formId('itchweaver'),
      name: 'Itchweaver',
      stage: 2,
      from: formId('itchspin'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change:
        'a tall orb weaver: the abdomen stands high and is covered in bristle tufts, long arched legs, spinnerets trailing a silk thread',
      anatomy: ['legs', 'jaws', 'stinger'],
    },
    {
      formId: formId('itchpounce'),
      name: 'Itchpounce',
      stage: 2,
      from: formId('itchspin'),
      cls: 'm',
      scale: 1,
      types: ['poison'],
      change:
        'a compact jumping spider: two huge front eyes, hairy front legs raised to pounce and a fluffy bristle crest; same colours',
      anatomy: ['legs', 'jaws', 'stinger'],
      branchNote:
        'Terrace Highlands only: Itchspin levels up in the barley terraces (climate plains; the barley-grass habitat once Terrace habitats are registered).',
    },
  ],
  lookAlikeWatch: [
    'Roster: no other spider; Itchweaver must not read as a giant hairy tarantula (tall abdomen, long thin legs).',
    'Archetypes avoided: a red-and-yellow spider with a face pattern on its back; a spider with a horn; a cute ball with eight stubs.',
  ],
  nameNotes: 'Itch + spin; itch + weaver; itch + pounce. All share "itch".',
  alternates: ['Bristlespin', 'Pruritick'],
  lore: 'Terrace farmers wear long sleeves at harvest because Itchspin nest in the stubble.',
};
