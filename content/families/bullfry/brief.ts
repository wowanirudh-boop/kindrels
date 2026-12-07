import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('bullfry'),
  version: 2,
  concept:
    'A darting delta archerfish that knocks insects off the reeds with a beam-straight jet of water: an upturned jaw, a big eye near the snout and dark bars on a silver-blue body; the final grows a humped nape, a ribbed cannon-throat pouch along the jaw, a spined nape and long trailing fins.',
  inspiration: [
    'archerfish spitting water jets at insects on overhanging leaves',
    'harbour signal cannons and bamboo water pistols at the Lantern Market',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['mangrove channels under the roots', 'canals between the floating market barges'],
  plan: 'swimmer',
  motion: 'swim idle; lunge attack (Bullarcher strikes from range)',
  typeLogic: 'Water: a fish that hunts with water jets; fins, fin rays and a droplet-shaped body.',
  palette: { base: '#5BA6C9', second: '#EEF4F2', accent: '#FFC857', extra: '#23324D' },
  typeCueSlot: 'base',
  shapeCues: {
    water: 'a teardrop fish body with fanned rayed fins, a forked tail fluke and an upturned spout jaw',
  },
  hook: 'a jutting upturned lower jaw like a spout, under a big eye set near the snout',
  anchors: [
    'silver-blue body with a pale belly and dark navy back bars',
    'big gold-ringed eye near the snout',
    'gold pectoral fins and a rayed tail fan',
  ],
  eyes: 'wide, large, with gold irises, set high near the snout (aiming eyes)',
  stages: [
    {
      formId: formId('bullfry'),
      name: 'Bullfry',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['water'],
      change:
        'base: a chubby fry with a huge eye, a small upturned spout jaw, three back bars and stubby fins',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
    {
      formId: formId('bullspout'),
      name: 'Bullspout',
      stage: 2,
      from: formId('bullfry'),
      cls: 's',
      scale: 1,
      types: ['water'],
      change:
        'stretches into a sleek, flat-backed archer tilted snout-up to aim, its spout jaw gaping open; long rayed dorsal and anal fins open at the rear',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
    {
      formId: formId('bullarcher'),
      name: 'Bullarcher',
      stage: 3,
      from: formId('bullspout'),
      cls: 'm',
      scale: 1,
      types: ['water'],
      change:
        'a deep, hump-naped hunter: a ribbed cannon-throat pouch swells along the jaw line, three hard spines rise from the hunched nape, and the dorsal and anal fins trail back past the tail as long rayed streamers, with long hanging pelvic fins',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Not a plain cartoon fish: scale rows, fin rays, gill seams and the archer jaw are kept on every stage.',
    'Danger list: a fish that becomes a sea serpent. This line stays a deep-bodied fish; it never lengthens into a serpent or a dragon.',
    'Not a turtle with back cannons: the cannon is its own ringed throat, never a mounted barrel.',
  ],
  nameNotes: 'Bull (a bulging forehead) + fry; bull + spout; bull + archer.',
  alternates: ['Spoutfry', 'Jetarcher'],
  lore: 'Lantern Market cooks keep a Bullarcher in the canal: no moth ever reaches the fish stall.',
};
