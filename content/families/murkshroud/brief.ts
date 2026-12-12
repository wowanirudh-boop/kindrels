import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('murkshroud'),
  version: 1,
  concept:
    'The Wanderer: a vast plum-black night moth that drifts over the canopy like a hooded cloak, with pale zig-zag bands and a pair of gold comma eye marks on its huge scalloped wings.',
  inspiration: [
    'the black witch moth (huge dark scalloped wings, zig-zag bands, comma and eye marks; a long-distance migrant and an omen in folklore)',
    'a hooded travelling cloak with a fur-lined collar',
    'luna and swallowtail moths for the long hindwing tails',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: [
    'the canopy at night along the migration route',
    'the walkway towns at dusk',
    'the savanna forest edge',
  ],
  plan: 'moth',
  motion: 'hovers with slow, heavy wingbeats; swoops in low',
  typeLogic:
    'Dark: an omen of the night, plum-black with pale mauve zig-zag bands; its wings wrap it like a hooded cloak and the comma marks watch like eyes.',
  palette: { base: '#5A3D5E', second: '#C4A9BC', accent: '#E8C76A', extra: '#241828' },
  typeCueSlot: 'base',
  shapeCues: {
    dark: 'huge plum-black scalloped wings with pale wavy zig-zag bands, a fur hood around the head and watching comma eye marks with black pupils',
  },
  hook: 'a pair of gold comma eye marks on huge scalloped wings',
  anchors: [
    'plum-black wings with a scalloped margin, mauve zig-zag bands and long hindwing tails',
    'a plum hood around the head with a fuzzy mauve thorax collar',
    'feathery mauve antennae',
  ],
  eyes: 'compound, very large and near-black, filling the face under the hood',
  stages: [
    {
      formId: formId('murkmote'),
      name: 'Murkmote',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['dark'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('dimcloak'),
      name: 'Dimcloak',
      stage: 2,
      from: formId('murkmote'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change: 'A developing crest and the emerging markings of Murkshroud',
      anatomy: ['wings', 'floating', 'legs'],
    },
    {
      formId: formId('murkshroud'),
      name: 'Murkshroud',
      stage: 3,
      from: formId('dimcloak'),
      cls: 'l',
      scale: 1,
      types: ['dark'],
      change:
        'single legendary form: a vast hooded night moth with scalloped, tailed wings and comma eye marks',
      anatomy: ['wings', 'floating', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: a fluffy orange-and-white sun moth with flame wings, a purple poison moth with big round eyes and dust, a cocoon-to-butterfly bug with blue wings.',
    'No orange, no fluff mane, no dust clouds: dark plum, scalloped edges, gold comma marks and pale zig-zag bands carry the read.',
    'Nearest roster forms: Choirwing and Hushfang (membrane wings, bat ears): Murkshroud has scaled, scalloped insect wings, antennae and no ears.',
  ],
  nameNotes: 'Murk (night gloom) + shroud (the cloak). 10 letters.',
  alternates: ['Mirkcloak', 'Mothmantle', 'Murkwing'],
  lore: 'Walkway towns say that when Murkshroud lands on a lantern a traveller is coming home; it has flown the whole migration road since before the ruins fell.',
};
