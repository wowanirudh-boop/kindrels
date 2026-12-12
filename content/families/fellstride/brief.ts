import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

// Catalog slot te-x1-02 (forms: te-x1-02 = fellstride), batch P04.
export const brief: FamilyBrief = {
  familyId: familyId('fellstride'),
  version: 1,
  concept:
    'A wild high-pass camelid with a very long neck, banana ears and a woolly topknot; a thick fleece skirt hangs from its chest while its charcoal legs stay bare and slender on two-toed padded feet.',
  inspiration: [
    'vicuña and guanaco of the high passes',
    'the long winter fleece of a bactrian camel',
    'mountain goats standing sure-footed on a ledge',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['the high pass', 'windy grass shelves above the terraces'],
  plan: 'longneck',
  motion: 'slow neck sway; strike attack (a sharp kick or a spit)',
  typeLogic: 'Normal: a plain grazing animal whose strength is its stride and its fleece.',
  palette: { base: '#E9E1D6', second: '#3D3A44', accent: '#C4674A', extra: '#F4C9A0' },
  typeCueSlot: 'base',
  shapeCues: { normal: 'plain rounded fleece masses and soft wedge ears' },
  hook: 'a tall thin neck crowned by a woolly topknot and long banana ears',
  anchors: [
    'warm off-white fleece with terracotta bands on the neck',
    'charcoal face and slender charcoal legs',
    'two-toed padded feet and a pom-pom tail',
  ],
  eyes: 'gentle, heavy-lashed lids in the charcoal skin, amber-dark irises; a peach muzzle with a split lip seam',
  stages: [
    {
      formId: formId('fellkit'),
      name: 'Fellcub',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['normal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('duskstride'),
      name: 'Duskstride',
      stage: 2,
      from: formId('fellkit'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change: 'A developing crest and the emerging markings of Fellstride',
      anatomy: ['legs', 'tail', 'jaws'],
    },
    {
      formId: formId('fellstride'),
      name: 'Fellstride',
      stage: 3,
      from: formId('duskstride'),
      cls: 'l',
      scale: 1,
      types: ['normal'],
      change: 'single form: a long-necked camelid with a fleece skirt and a topknot',
      anatomy: ['legs', 'tail', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Slateling line (woolly yak with slate steps); Fellstride has no ridge, a tall thin neck and bare slender legs.',
    'Archetypes avoided: a fluffy white llama with a cotton-candy fleece and a smug face; a giraffe with patches.',
    'The fleece is a skirt on the chest and body only; the legs stay bare and charcoal.',
  ],
  nameNotes: 'Fell (a high, bare hillside; also a fleece) + stride. Single form.',
  alternates: ['Passcuna', 'Wooltall'],
  lore: 'Pass guides follow a Fellstride in fog: it never sets a foot where the scree will slide.',
};
