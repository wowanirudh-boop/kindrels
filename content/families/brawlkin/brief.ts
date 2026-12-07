import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('brawlkin'),
  version: 1,
  concept:
    'A mantis-shrimp boxer of the tidal flats: club-like red raptorial fists that punch hard enough to crack shells, stalked eyes and a segmented tail fan; the final stands up in a boxer stance.',
  inspiration: [
    'peacock mantis shrimp: smashing dactyl clubs, banded stalked eyes, colourful tail fan and antennal scales',
    'a bare-knuckle boxer: tucked guard, a jab and a cross, a raised stance',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['tidal flats', 'oyster reefs in the delta mouth', 'the flooded catacombs under the stilt towns'],
  plan: 'crustacean',
  motion: 'a bouncing guard; strikes with a punch',
  typeLogic:
    'Fighting: its clubs strike faster than a bullet and crack crab shells; it boxes anything that enters its burrow.',
  palette: { base: '#3BA37A', second: '#E3F0C6', accent: '#E0413A', extra: '#5A55C4' },
  typeCueSlot: 'accent',
  shapeCues: {
    fighting: 'big rounded red fists on trapezoid forearms, a squared boxer guard',
  },
  hook: 'faceted club heels on folded raptorial arms, red on the striking face',
  anchors: [
    'stalked violet eyes with a dark midband',
    'a segmented green body with a pale belly',
    'a violet-spotted tail fan',
  ],
  eyes: 'eyes on stalks, violet with a dark midband across each (a three-band eye); no other face beyond small mouthparts',
  stages: [
    {
      formId: formId('brawlkin'),
      name: 'Brawlkin',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['fighting'],
      change: 'base: a small curled shrimp with its two red fists tucked under its chin',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('brawlprawn'),
      name: 'Brawlprawn',
      stage: 2,
      from: formId('brawlkin'),
      cls: 's',
      scale: 1,
      types: ['fighting'],
      change:
        "rears its front up with fists cocked; grows violet antennal scales that flick like a fighter's hands",
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
    {
      formId: formId('brawlhammer'),
      name: 'Brawlhammer',
      stage: 3,
      from: formId('brawlprawn'),
      cls: 'm',
      scale: 1,
      types: ['fighting'],
      change:
        'stands upright on its tail fan in a boxer stance, one fist jabbing; a spiked shoulder shield grows over its carapace',
      anatomy: ['claws', 'legs', 'shell', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Platefist (a red-brown pangolin boxer) also fights with its fists; Brawlhammer is a green segmented shrimp with stalked eyes, so the two never share a silhouette or a colour.',
    'Archetypes avoided: a blue crab whose one claw is huge; a lobster with two big pincer claws that becomes a dark armoured lobster; a boxing kangaroo. Brawlkin has clubs, not pincers, and stays green and red.',
  ],
  nameNotes: 'Brawl + kin (small kin of brawlers); brawl + prawn; brawl + hammer (the club strike).',
  alternates: ['Clubkin', 'Punchprawn'],
  lore: 'Divers hear a Brawlhammer before they see it: each punch cracks like a pistol shot under the water.',
};
