import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('arcfledge'),
  version: 1,
  concept:
    'A storm egret of the tidal estuary: a white wading bird whose crest and breeding plumes are lightning filaments that flash when a storm rolls in.',
  inspiration: [
    'great egrets and their lacy breeding plumes (aigrettes)',
    'lightning filaments and the glow of a storm front over tidal flats',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds tidal estuary shallows', 'reed beds below the fossil cliffs'],
  plan: 'wader',
  motion: 'bob idle on stilt legs; strike attack with the dagger bill',
  typeLogic:
    'Electric: the crest and breeding plumes are zigzag lightning filaments that charge in storms. Light: the plumes and lores glow, and the adult plumes end in radiant star points that flash to dazzle fish.',
  palette: { base: '#F1EEDC', second: '#4E5A6E', accent: '#F5CE2E', extra: '#9FE0EE' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'zigzag lightning bolts as crest and plume filaments',
    light: 'four-point radiant stars at the plume tips; glowing pale-cyan lores',
  },
  hook: 'a crest of zigzag lightning plumes rising from the back of the head, kept at both stages',
  anchors: [
    'white plumage on slate stilt legs with long toes',
    'a long yellow dagger bill with pale-cyan lores and keen yellow eyes',
  ],
  eyes: 'keen with a yellow iris (the accent), two, set just behind the bill',
  stages: [
    {
      formId: formId('arcfledge'),
      name: 'Arcfledge',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'light'],
      change: 'base: a downy round chick on slate stilts, short neck, two zigzag crest bolts',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('arcpinion'),
      name: 'Arcpinion',
      stage: 2,
      from: formId('arcfledge'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'light'],
      change: 'A developing crest and the emerging markings of Arcstilt',
      anatomy: ['beak', 'wings', 'legs'],
    },
    {
      formId: formId('arcstilt'),
      name: 'Arcstilt',
      stage: 3,
      from: formId('arcpinion'),
      cls: 'l',
      scale: 1,
      types: ['electric', 'light'],
      change:
        'grows tall and slim with a long S-neck; adds trailing breeding plumes of lightning tipped with light stars',
      anatomy: ['beak', 'wings', 'legs'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster form: Beaconbill (a lit bill on a seabird). Arcfledge is a white stilt-legged heron shape with a plain dagger bill; the light lives in the plumes, not the bill.',
    'Archetypes avoided: a yellow electric rodent; a three-headed or spiky electric bird with a bolt-shaped body. The bird body stays a plain white egret; only the plumes are bolts.',
  ],
  nameNotes:
    'Arc (electric arc) + fledge (a fledgling); arc + stilt (its long wading legs). Both names share the arc- root.',
  alternates: ['Voltheron', 'Flashwade'],
  lore: 'Estuary fishers say a storm is an hour away when the Arcstilts start to glow in the reeds.',
};
