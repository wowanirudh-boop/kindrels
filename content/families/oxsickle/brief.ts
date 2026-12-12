import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('oxsickle'),
  version: 1,
  concept:
    'A verdigris-green mantis whose raptorial forelegs are oxidised bronze sickle blades with a bright worn edge; its thorax is plated like carved ruin stone, and leaf-like covers fold over its long abdomen.',
  inspiration: [
    'leaf mantises: a tall prothorax, folded raptorial forelegs and leaf-veined wing covers',
    'old bronze harvest sickles and temple fittings gone green with verdigris, bright only where they are worn',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['overgrown ruins', 'step-pyramid', 'rainforest canopy'],
  plan: 'mantid',
  motion: 'sway idle (a slow rocking stalk); strike attack (both sickles snap out)',
  typeLogic:
    'Bug: a jointed, segmented mantis. Metal: its forelegs and thorax plates are living bronze, oxidised green, with bevelled blade edges.',
  palette: { base: '#4FAE8C', second: '#CFE9B4', accent: '#C98A34', extra: '#F6D47A' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'segmented abdomen bands, paired jointed legs and a triangular head with compound eyes',
    metal: 'bevelled bronze sickle blades with a bright worn-gold edge and ring joints',
  },
  hook: 'two oxidised bronze sickle-blade forelegs with a bright bronze cutting edge',
  anchors: [
    'verdigris green body with bronze bands on the abdomen and bronze foot hooks',
    'pale leaf-green wing covers with dark veins',
    'carved plate seams on the tall thorax',
  ],
  eyes: 'compound, bronze-irised, set at the outer corners of a triangular head',
  stages: [
    {
      formId: formId('oxbud'),
      name: 'Oxbud',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['bug', 'metal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('scythorn'),
      name: 'Serrathorn',
      stage: 2,
      from: formId('oxbud'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'metal'],
      change: 'A developing crest and the emerging markings of Oxsickle',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
    {
      formId: formId('oxsickle'),
      name: 'Oxsickle',
      stage: 3,
      from: formId('scythorn'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'metal'],
      change:
        'single form: an upright mantis with two bronze sickle forelegs held ready, a carved-plate thorax, leaf wing covers over a banded abdomen and four jointed walking legs',
      anatomy: ['legs', 'claws', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other mantids and insects; here the blades are the identifier, so no other mantis on the roster has metal forelegs.',
    'Archetypes avoided: a green mantis with scythe arms and a wide wing fan; a red armoured beetle with pincer arms; a bladed bipedal warrior with knife arms.',
    'Kept clearly insect: six legs, leaf wing covers and a long abdomen; the blades are forelegs with joints and spines, not held weapons.',
  ],
  nameNotes:
    'Oxide (verdigris) and ox-strong + sickle. Catalog slot ca-x1-02; form slots ca-x1-02 (Oxsickle).',
  alternates: ['Oxblade', 'Oxyscythe'],
  lore: 'Harvesters at the ruin terraces leave the last row of grain uncut, so that the Oxsickles have something to reap.',
};
