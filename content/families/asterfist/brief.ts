import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('asterfist'),
  version: 2,
  concept:
    'A giant anteater that rears up on its hind legs and flag tail to fight, holding its great hooked foreclaws up like folded fists; its indigo coat carries a black shoulder stripe flecked with gold star dots, and its tail is speckled like a night sky.',
  inspiration: [
    'the giant anteater: a long tube snout, small round ears, a huge flag tail, a black-and-pale shoulder stripe and great foreclaws it walks on folded; it rears on its hind legs and tail to fight',
    'a boxer holding a high guard',
    'a band of stars across the night sky',
  ],
  catalog: {
    kind: 'shared',
    home: 'first-wilds',
    tier: 6,
    regions: ['terrace', 'fjord', 'canopy', 'sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: [
    'First Wilds primordial caverns and ancient grassland burrows',
    'Terrace Valleys field banks',
    'Fjord Isles peat meadows',
    'Canopy Ruins soft forest floor',
    'Sky Shelf alpine turf',
    'Iron Capital park lawns',
  ],
  plan: 'biped',
  motion: 'sways upright on its hind legs and tail with the claws up; strike attack (a hooking claw swipe)',
  typeLogic:
    'Fighting: it rears up and fights with two great hooked foreclaws held up like fists, braced on a wide stance and its tail. Astra: its coat is dusk indigo, its shoulder stripe is a band of night sky with gold star dots, and its tail is speckled with stars.',
  palette: { base: '#55588E', second: '#DCD6EE', accent: '#F2C94C', extra: '#24213F' },
  typeCueSlot: 'base',
  shapeCues: {
    fighting: 'a reared, wide-based stance with two great hooked claw-fists raised in a guard',
    astra: 'gold star-dot clusters on a night-black shoulder stripe and on an indigo tail',
  },
  hook: 'great gold hooked foreclaws held up like folded fists on a reared anteater',
  anchors: [
    'a long narrow tube snout dipping forward, with a small round ear',
    'a black shoulder stripe with pale rims and gold star dots',
    'a huge flag tail propped on the ground behind',
  ],
  eyes: 'bead, two, small and dark high on the snout base (an anteater’s small eyes); no mouth line beyond the snout tip',
  stages: [
    {
      formId: formId('asterbud'),
      name: 'Asterbud',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['fighting', 'astra'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'hands', 'claws', 'tail'],
    },
    {
      formId: formId('cometcuff'),
      name: 'Meteorclaw',
      stage: 2,
      from: formId('asterbud'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'astra'],
      change: 'A developing crest and the emerging markings of Asterfist',
      anatomy: ['legs', 'hands', 'claws', 'tail'],
    },
    {
      formId: formId('asterfist'),
      name: 'Asterfist',
      stage: 3,
      from: formId('cometcuff'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'astra'],
      change: 'single form: a reared giant anteater in a high claw guard, propped on its tail',
      anatomy: ['legs', 'hands', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Curlguard/Platefist (a scaled pangolin boxer); Asterfist has no scales, a long tube snout and a flag tail, and is led by its raised claws.',
    'Archetypes avoided: a blue fighting jackal with aura spikes; a bear in a boxing stance (the long snout and the flag tail make the anteater read). The star dots are markings on fur, never stickers or gems.',
    'No worn items: the pale forelegs and black wrist bands are its own fur pattern, not gloves or cuffs.',
  ],
  nameNotes:
    'Aster (star) + fist: its claws fold like fists, and its stripe is a band of stars. A single form. The name is kept from version 1.',
  alternates: ['Starclaw', 'Astralhook'],
  lore: 'Ranchers in the old grasslands leave a reared Asterfist alone: it holds its claws up all night, they say, so the stars on its back can find their way home.',
};
