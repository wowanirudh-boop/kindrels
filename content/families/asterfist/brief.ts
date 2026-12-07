import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('asterfist'),
  version: 1,
  concept:
    'A star-nosed digging mole that stands up to box: a pink many-rayed star nose, huge spade fists with digging claws, and indigo velvet fur flecked with pale star dots.',
  inspiration: [
    'the star-nosed mole (fleshy ring of nose rays, spade forepaws, velvet fur)',
    'a bare-knuckle boxer’s stance',
    'star clusters seen in a night sky',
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
  motion: 'bobs on its short legs and throws straight digging punches; sniffs with its star',
  typeLogic:
    'Fighting: it digs and boxes with two huge spade fists. Astra: its nose is a star of pink rays it reads the dark with, and its indigo fur carries pale dot clusters like a night sky.',
  palette: { base: '#4A3F7A', second: '#C9BEE8', accent: '#F08CB0', extra: '#F2E6CF' },
  typeCueSlot: 'base',
  shapeCues: {
    fighting: 'two huge spade fists with long cream claws, raised in a guard on a squat upright body',
    astra: 'a ring of pink rays round the snout (a star) and pale dot clusters on indigo fur',
  },
  hook: 'a pink star nose: a ring of fleshy rays round the snout tip (22 rays; 11 visible)',
  anchors: [
    'huge spade hands turned palm-out, with pink palms and five cream digging claws',
    'indigo-plum velvet fur with a pale lavender chest and pale star-dot clusters',
  ],
  eyes: 'bead, two, small and dark in the fur (a mole’s eyes); a short mouth line under the snout',
  stages: [
    {
      formId: formId('asterfist'),
      name: 'Asterfist',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['fighting', 'astra'],
      change: 'single form: a squat upright mole in a boxing guard',
      anatomy: ['legs', 'hands', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Curlguard/Platefist (a scaled pangolin boxer with steel claws); Asterfist is velvet-furred, has no scales and is led by its star nose.',
    'Archetypes avoided: a brown mole with a pink nose that only digs; a blue fighting jackal with aura spikes; a pink star-shaped sea creature. The star is a fleshy nose on a mole, never a gem or a separate star shape.',
    'No worn items: the pink palms are bare skin, not gloves.',
  ],
  nameNotes: 'Aster (star) + fist. A single form.',
  alternates: ['Starmole', 'Rayfist'],
  lore: 'Miners in the primordial caverns say an Asterfist can feel a cave-in coming through its nose and punches a new tunnel before it lands.',
};
