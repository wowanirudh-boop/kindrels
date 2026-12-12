import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bladedart'),
  version: 1,
  concept:
    'A hawker dragonfly of the delta whose four wings harden into thin steel blades, veined like folded smith-work; it hunts midges over the reed beds and its wings ring when they cut the air.',
  inspiration: [
    'hawker dragonflies: huge wraparound compound eyes, striped thorax, long segmented abdomen, four net-veined wings with a dark wing spot',
    'forged blades: the fuller groove and folded-steel ripple pattern along a blade',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['reed maze channels', 'rice-grass floodplain', 'Lantern Market barge masts'],
  plan: 'insect',
  motion: 'hover idle; swoop attack (a slicing pass)',
  typeLogic:
    'Air: a hovering flier with swept wings. Metal: the wings are steel blades with a fuller groove and a brass wing spot, and the abdomen tip grows into shears.',
  palette: { base: '#5D79C8', second: '#DCE4EE', accent: '#E9B949', extra: '#26305A' },
  typeCueSlot: 'second',
  shapeCues: {
    air: 'four swept wings spread in a V, hovering with the legs tucked',
    metal:
      'straight-edged steel blade wings with a bevel groove and a brass spot, banded like forged segments',
  },
  hook: 'four steel blade wings with a fuller groove and a brass wing spot',
  anchors: [
    'periwinkle-blue body with navy thorax stripes and abdomen bands',
    'huge glossy compound eyes meeting on top of the head',
    'pale steel blade wings with brass spots',
  ],
  eyes: 'compound, two, very large, meeting over the crown; a pale face plate below them with a short mouth line',
  stages: [
    {
      formId: formId('bladedart'),
      name: 'Bladedart',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['air', 'metal'],
      change: 'base: a big-eyed young dragonfly with a short abdomen and four short, stubby blade wings',
      anatomy: ['legs', 'jaws', 'wings', 'tail'],
    },
    {
      formId: formId('bladestreak'),
      name: 'Bladestreak',
      stage: 2,
      from: formId('bladedart'),
      cls: 's',
      scale: 1,
      types: ['air', 'metal'],
      change: 'A developing crest and the emerging markings of Bladehawker',
      anatomy: ['legs', 'jaws', 'wings', 'tail'],
    },
    {
      formId: formId('bladehawker'),
      name: 'Bladehawker',
      stage: 3,
      from: formId('bladestreak'),
      cls: 's',
      scale: 1,
      types: ['air', 'metal'],
      change:
        'the abdomen grows long and the wings into long swept blades; the abdomen tip forks into a pair of steel shear claspers',
      anatomy: ['legs', 'jaws', 'wings', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Grovescarab (insect plan, raised leaf wings on a beetle standing on six legs) — Bladedart never stands: it hovers with its legs tucked, has a long thin abdomen, no wing cases and no horn, and its wings are straight-edged steel, not leaves. Brazflit (moth) has broad soft wings and feathery antennae; these wings are narrow blades.',
    'Archetypes avoided: a dragonfly with a sword for a tail; a mechanical drone or robot insect (it is a living insect, with eyes, a face and jointed legs); a giant prehistoric dragonfly with a scythe-arm.',
  ],
  nameNotes: 'Blade + dart (a darter dragonfly); blade + wing.',
  alternates: ['Steeldart', 'Edgewing'],
  lore: 'Reed cutters in the delta listen for the ring of a Bladehawker; where it hunts, the reeds are cut clean.',
};
