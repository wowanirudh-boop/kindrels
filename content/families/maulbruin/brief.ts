import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('maulbruin'),
  version: 1,
  concept:
    'A short-furred black canopy bear with a glowing golden crescent on its chest; the cub grows into an upright brawler whose crescent has become a sunburst.',
  inspiration: [
    'sun bear: the smallest bear, short black fur, a cream-gold chest crescent, a pale muzzle and very long curved climbing claws',
    'dawn over the canopy and the sun discs carved over the ruin gateways',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['canopy walkways and fig trees', 'savanna edge of the forest'],
  plan: 'biped',
  motion: 'sways on its hind legs; strikes with its claws (Maulshine slams with both forearms)',
  typeLogic:
    'Fighting: a bear that stands and brawls with heavy forearms and long claws. Light: the golden chest crescent glows and throws rays like the rising sun.',
  palette: { base: '#3A2F3A', second: '#D8B98E', accent: '#F2B630', extra: '#EFE6D2' },
  typeCueSlot: 'accent',
  shapeCues: {
    fighting: 'upright stance with clawed paws raised; heavy forearms in a guard at stage 2',
    light:
      'a glowing golden chest crescent with short rays, growing into a broad blaze with rays rising from its horns',
  },
  hook: 'the golden chest crescent that glows with rays',
  anchors: [
    'short near-black fur and small round ears',
    'pale tan muzzle with a dark nose',
    'golden chest crescent with rays',
    'long ivory climbing claws',
  ],
  eyes: 'small gentle eyes with amber irises, set close above the muzzle',
  stages: [
    {
      formId: formId('maulbruin'),
      name: 'Maulbruin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fighting', 'light'],
      change:
        'base: a black bear cub standing on its hind legs, a pale muzzle, long ivory climbing claws and a glowing gold chest crescent with short rays',
      anatomy: ['legs', 'hands', 'claws'],
    },
    {
      formId: formId('maulhide'),
      name: 'Bruinhide',
      stage: 2,
      from: formId('maulbruin'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'light'],
      change: 'A developing crest and the emerging markings of Maulshine',
      anatomy: ['legs', 'hands', 'claws'],
    },
    {
      formId: formId('maulshine'),
      name: 'Maulshine',
      stage: 3,
      from: formId('maulhide'),
      cls: 'l',
      scale: 1,
      types: ['fighting', 'light'],
      change:
        'an upright fighter with heavy forearms raised in a guard; the crescent grows into a broad glowing blaze with a soft furred edge and short rays rising from its horns',
      anatomy: ['legs', 'hands', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Platefist (an upright brawler with raised forearms) and Curlguard; this line is black-furred, eared and golden-chested, with no plates.',
    'Archetypes avoided: a black-and-white bamboo bear; a round teddy cub holding something sweet; a ringed-chest sleepy brown bear; a moon-marked bear (the crescent here is a sun with rays, gold on black, a U opening upwards, with rays).',
  ],
  nameNotes: 'Maul + cub; maul + shine (the light). Distinct by more than two letters.',
  alternates: ['Dawncub', 'Sunmaul'],
  lore: 'Walkway towns hang a gold disc by the gate; a Maulshine that sees it leaves the honey stores alone.',
};
