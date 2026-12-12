import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('eeriefoal'),
  version: 1,
  concept:
    'A ghost seahorse that drifts through estuary fog: a horse-like head with fin ears and a tube snout, a ringed pot belly, a dorsal fan, and a curled tail that frays into wisps; it grows into a long-maned ghost sea-steed.',
  inspiration: [
    'seahorses: tube snout, coronet, ringed body plates, dorsal fan and prehensile curled tail',
    'a foal and a horse (fin ears, long face, flowing mane)',
    'river fog and will-o-the-wisp lights',
  ],
  catalog: {
    kind: 'shared',
    home: 'first-wilds',
    tier: 4,
    regions: ['tidewater', 'canopy', 'iron-capital', 'first-wilds'],
  },
  habitats: ['foggy tidal estuary', 'flooded ruins', 'mist over canal locks'],
  plan: 'floater',
  motion: 'hover idle (bobs upright like a seahorse); swoop attack',
  typeLogic:
    'Ghost: a drifting spirit of drowned estuaries with no feet, its tail tapering into wisps (tapering wisps, lavender and grey).',
  palette: { base: '#B9B2E0', second: '#6C5FA6', accent: '#7FE3D4', extra: '#F3F0FF' },
  typeCueSlot: 'base',
  shapeCues: { ghost: 'no feet; a curled tail fraying into tapering wisps; lavender and dusk violet' },
  hook: 'a curled seahorse tail that frays into three tapering wisps',
  anchors: [
    'a long horse-like head with a tube snout and fin ears',
    'a ringed pot belly with a violet dorsal fan',
  ],
  eyes: 'gentle on Eeriefoal, keen on Eeriesteed; ghost-teal irises; two eyes',
  stages: [
    {
      formId: formId('eeriefoal'),
      name: 'Eeriefoal',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ghost'],
      change:
        'base: a big-headed seahorse foal with a short snout, a round ringed belly, a small dorsal fan and a short wispy tail curl',
      anatomy: ['floating', 'noLegs', 'fins', 'tail'],
    },
    {
      formId: formId('eeriecolt'),
      name: 'Eeriecolt',
      stage: 2,
      from: formId('eeriefoal'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change: 'A developing crest and the emerging markings of Eeriesteed',
      anatomy: ['floating', 'noLegs', 'fins', 'tail'],
    },
    {
      formId: formId('eeriesteed'),
      name: 'Eeriesteed',
      stage: 3,
      from: formId('eeriecolt'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'grows a long S-curved neck and a long equine face; adds a flowing violet wisp mane down the neck; the tail curl and its wisps lengthen',
      anatomy: ['floating', 'noLegs', 'fins', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Not a sheet ghost or a blob: every form keeps a seahorse anatomy (snout, eyes, fin ears, belly rings, dorsal fan, curled tail).',
    'Archetypes avoided: a small blue seahorse that grows into a sea dragon; a round purple gas ghost with a grin; a flaming horse.',
  ],
  nameNotes: 'Eerie + foal; Eerie + steed. Shared "Eerie".',
  alternates: ['Mistfoal', 'Fogsteed'],
  lore: 'On foggy nights estuary fishers hear hooves on the water and know an Eeriesteed is leading the drowned home.',
};
