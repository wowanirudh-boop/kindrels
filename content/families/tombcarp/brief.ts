import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tombcarp'),
  version: 1,
  concept:
    'The ghost of an old canal carp that still swims the air above drowned locks and sunken barge yards, lighting its way with a lantern glow in its throat.',
  inspiration: [
    'koi and common carp (barbels, big shingled scales, a lip-pursed mouth)',
    'veil-tail goldfish and their long fin rays',
    'canal lock lanterns and will-o-the-wisp tales',
  ],
  catalog: {
    kind: 'shared',
    home: 'iron-capital',
    tier: 6,
    regions: ['tidewater', 'terrace', 'starwell', 'sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'Iron Capital drowned canal locks',
    'flooded mill races',
    'still ponds near old ruins',
    'misty river bends',
  ],
  plan: 'swimmer',
  motion: 'drifts through the air with a slow swim; lunges with an open mouth',
  typeLogic:
    'Ghost: a fish out of water that never touches it, pale lavender with tattered veil fins that taper into wisps; no feet. Its only light is the lantern glow in its throat.',
  palette: { base: '#B9C3E6', second: '#F4F1FA', accent: '#6B4FA0', extra: '#3C3F6E' },
  typeCueSlot: 'base',
  shapeCues: {
    ghost: 'long tattered veil fins that taper into wisps, floating with no feet, pale lavender-grey',
  },
  hook: 'a huge tattered veil tail with fin rays, trailing behind a floating carp',
  anchors: ['big shingled scales in rows', 'two drooping violet barbels', 'a lantern glow in the throat'],
  eyes: 'glow eyes with violet irises, set high on the head',
  stages: [
    {
      formId: formId('tombfry'),
      name: 'Tombfry',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['ghost'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['fins', 'tail', 'noLegs', 'floating'],
    },
    {
      formId: formId('cryptfin'),
      name: 'Cryptfin',
      stage: 2,
      from: formId('tombfry'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change: 'A developing crest and the emerging markings of Tombcarp',
      anatomy: ['fins', 'tail', 'noLegs', 'floating'],
    },
    {
      formId: formId('tombcarp'),
      name: 'Tombcarp',
      stage: 3,
      from: formId('cryptfin'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'single form: a floating ghost carp with veil fins, barbels, shingled scales and a throat lantern',
      anatomy: ['fins', 'tail', 'noLegs', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Must not read as a small furry canid or feline with a neck ruff: a fish, no fur.',
    'Not a goldfish with a crown or a flopping red carp: pale lavender, floating, ragged veil fins and a throat lantern.',
    'Not the pilot whale calf (Narwee): no tusk, no fluke; a carp mouth with barbels and scales.',
  ],
  nameNotes: 'Tomb + carp: a carp that haunts the canal locks where boats were lost.',
  alternates: ['Tarnkoi', 'Tallowfin', 'Twilkoi'],
  lore: 'Lock keepers leave the lowest lantern unlit; a Tombcarp will hang in its place until morning.',
};
