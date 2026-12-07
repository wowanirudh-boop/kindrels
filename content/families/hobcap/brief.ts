// Catalog slot: sh-2-43; forms: hobcap=sh-2-43-a, hobglimmer=sh-2-43-b
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('hobcap'),
  version: 1,
  concept:
    'A ghost fungus that glows in the tombs: a lopsided funnel cap whose back rim frays into tapering wisps, over a little stem body with stubby feet and a face under the cap.',
  inspiration: [
    'ghost fungus and other glowing funnel-capped mushrooms that grow in clusters on dead wood',
    'hobgoblin house spirits that keep to dark corners',
    'lamp-less tomb passages',
  ],
  catalog: { kind: 'shared', home: 'starwell', tier: 3, regions: ['starwell', 'terrace', 'fjord'] },
  habitats: ['cliff tombs', 'dead-wood hollows', 'cave mouths'],
  plan: 'fungus',
  motion: 'sway idle; slam attack with the cap',
  typeLogic:
    'Ghost: a fungus that feeds in tombs and glows; the rim of its cap frays into tapering wisps that drift like a spirit trailing behind it.',
  palette: { base: '#CFE8C8', second: '#7C9A88', accent: '#9F8BD6', extra: '#8EF2C4' },
  typeCueSlot: 'accent',
  shapeCues: {
    ghost: 'the back rim of the funnel cap frays into tapering lavender wisps; pale ghost colours',
  },
  hook: 'a lopsided funnel cap whose back rim frays into tapering lavender wisps',
  anchors: [
    'pale mint funnel cap with gill lines on the grey-green underside',
    'little stem body with stubby clawed feet',
    'round dark eyes under the cap brim',
  ],
  eyes: 'round, two, on the stem under the front brim; a small mouth line',
  stages: [
    {
      formId: formId('hobcap'),
      name: 'Hobcap',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['ghost'],
      change: 'base: a small stem body on stubby feet under a big lopsided funnel cap with three wisps',
      anatomy: ['legs', 'hands'],
    },
    {
      formId: formId('hobglimmer'),
      name: 'Hobglimmer',
      stage: 2,
      from: formId('hobcap'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'grows tall with long fibrous arms; a cluster of small glowing funnel caps sprouts from its shoulder and the big cap glows with spots',
      anatomy: ['legs', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Archetypes avoided: a mushroom-backed crab or bug; a red spotted toadstool sprite. Hobcap is a pale funnel cap (not a dome) with wisps, on its own little stem body.',
    'Not an object with a face: it has feet with toes, arms with fingers and a stem body that bends.',
    'Nearest roster forms: other fungus-plan forms in the batch; Hobcap is the only funnel-capped ghost.',
  ],
  nameNotes: 'Hob (a house spirit) + cap; hob + glimmer (it glows).',
  alternates: ['Wispcap', 'Tombshroom'],
  lore: 'Tomb robbers say a Hobglimmer cluster is the only lamp in the old passages that never needs oil, and never shows the way out.',
};
