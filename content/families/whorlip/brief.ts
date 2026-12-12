import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('whorlip'),
  version: 1,
  concept:
    'A tidewater sea snail whose broad acid-green foot sweats a stinging slime; the globe-shelled young plough the mud flats, and the adult grows a spired cone shell and hunts with a venom harpoon.',
  inspiration: [
    'moon snails: a globe shell with a low spire on a huge foot that wraps the shell',
    'cone snails: a spired cone shell with spiral bands, a raised siphon and a harpoon-tipped proboscis',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['tidal mud flats', 'warm rock pools'],
  plan: 'shelled',
  motion: 'Whorlip breathes and slams its shell down; Venowhorl breathes and strikes with its harpoon',
  typeLogic:
    'Poison: the acid-green foot with drip-shaped papillae and pale bubble spots, and the venom harpoon. Water: a wet glossy shell and gel skin, a siphon raised like a snorkel.',
  palette: { base: '#7A4FA0', second: '#A8D83C', accent: '#E8F6B4', extra: '#3E2558' },
  typeCueSlot: 'second',
  shapeCues: {
    poison:
      'drip-shaped papillae and round bubble spots on an acid-green foot; a barbed venom harpoon at stage 2',
    water: 'a wet glossy shell, a gel foot and a siphon tube raised like a snorkel',
  },
  hook: 'a violet spiral shell carried on a broad acid-green foot: a globe with a winding dark band at stage 1, a tall stepped cone at stage 2',
  anchors: [
    'violet shell with dark plum spiral bands and a pale lip',
    'acid-green foot with drip papillae and pale bubble spots',
    'two eye stalks with dark tips, and a siphon tube',
  ],
  eyes: 'small bead eyes on the tips of two eye stalks (keen at stage 2); the shell carries no face',
  stages: [
    {
      formId: formId('whorlip'),
      name: 'Whorlip',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['poison', 'water'],
      change:
        'base: a moon snail with a round globe shell and a low spire, a broad foot wrapping its front, eye stalks, a short siphon and an oral tentacle',
      anatomy: ['shell', 'noLegs'],
    },
    {
      formId: formId('whorlshell'),
      name: 'Whorlshell',
      stage: 2,
      from: formId('whorlip'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'water'],
      change: 'A developing crest and the emerging markings of Venowhorl',
      anatomy: ['shell', 'noLegs'],
    },
    {
      formId: formId('venowhorl'),
      name: 'Venowhorl',
      stage: 3,
      from: formId('whorlshell'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'water'],
      change:
        'the shell grows into a tall cone with a stepped, knobbed spire; the siphon lengthens and a harpoon-tipped proboscis reaches forward from the mouth',
      anatomy: ['shell', 'noLegs', 'stinger'],
    },
  ],
  lookAlikeWatch: [
    'No face on the shell: the eyes stay on the stalks, the shell is a real spiral shell.',
    'Archetypes avoided: a pink slug with a spiral shell; a land snail with a house-shaped shell; a sea slug with frilly gills.',
    'Not a hermit crab: no legs or claws come out of the shell, only the foot.',
  ],
  nameNotes: 'Whorl (a turn of a shell) + lip (the shell lip); venom + whorl.',
  alternates: ['Moonwhorl', 'Conespire'],
  lore: 'Tidewater children learn early not to lift a Whorlip: the slime on its foot stings for a day.',
};
