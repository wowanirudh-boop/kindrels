// Catalog slot: fj-x1-02
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('limbopus'),
  version: 2,
  concept:
    'A glass octopus that haunts a drowned church in the fjord: its body is so clear it is nearly invisible, showing only two rod-like eyes and a faint amber gut, and it jets through the cold nave mantle-first with its slender arms streaming behind.',
  inspiration: [
    'glass octopus: a transparent deep-sea octopus whose rod-shaped eyes and spindle-shaped gut are the only things you can see',
    'jet-propelled squid and octopus swimming mantle-first with the arms trailed in a bundle',
    'cold light leaking through the stained glass of a flooded nave',
  ],
  catalog: { kind: 'exclusive', home: 'fjord', regions: ['fjord'] },
  habitats: ['the drowned church under the fjord', 'cold, still harbour depths at night'],
  plan: 'tentacled',
  motion: 'sway idle as it hangs mid-jet; strike attack whipping the trailing arms forward',
  typeLogic:
    'Ghost: a see-through, nearly invisible body that floats with no feet, outlined by a faint teal glow; only its inner organs give it away.',
  palette: { base: '#D3F1EC', second: '#3F7E86', accent: '#62E3D3', extra: '#C99A55' },
  typeCueSlot: 'base',
  shapeCues: {
    ghost: 'a pale glassy see-through body with a teal glow rim, visible inner organs and no feet',
  },
  hook: 'a see-through glass body with its rod eyes and amber gut showing inside',
  anchors: [
    'clear glassy aqua mantle with a teal glow rim',
    'two dark teal rod-like optic organs and an amber spindle gut inside',
    'slender arms streamed back behind in a bundle',
  ],
  eyes: 'oval, two, small and teal-irised on top of dark rod-like optic organs at the arm base',
  stages: [
    {
      formId: formId('limblet'),
      name: 'Limblet',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['ghost'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('reachbud'),
      name: 'Reachbud',
      stage: 2,
      from: formId('limblet'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change: 'A developing crest and the emerging markings of Limbopus',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
    {
      formId: formId('limbopus'),
      name: 'Limbopus',
      stage: 3,
      from: formId('reachbud'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'single form: a clear glass octopus jetting diagonally mantle-first, rod eyes and gut visible, arms streaming behind',
      anatomy: ['tentacles', 'noLegs', 'floating'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Hazepod (a lavender fog octopus with curling arm tips); Limbopus is clear and glassy, jets diagonally with straight streaming arms and shows its organs inside.',
    'Archetypes avoided: a chandelier or lamp with flames on hanging arms; a sheet ghost with arms; a jellyfish with a crown.',
    'No flames and no hanging arms: the arms always trail behind the jetting body.',
  ],
  nameNotes: 'Limbo + -opus (octopus): a creature caught between seen and unseen. Still fits.',
  alternates: ['Glassopus', 'Naveling'],
  lore: 'Divers in the drowned nave sometimes see two dark rods and a speck of amber cross the altar light, and nothing else: a Limbopus passing.',
};
