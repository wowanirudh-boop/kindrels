import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('zoltspore'),
  version: 1,
  concept:
    'A walking toxic mushroom whose gills crackle with static: a bulbous acid-green stalk body on root feet, a violet cap studded with acid warts, and zigzag yellow sparks crackling out from under the cap rim.',
  inspiration: [
    'fly agaric and other warty-capped toadstools with a bulbous stalk base',
    'static sparks and the crackle of a charged dust cloud when spores burst',
  ],
  catalog: { kind: 'shared', home: 'first-wilds', tier: 2, regions: ['iron-capital', 'first-wilds'] },
  habitats: ['primordial caverns', 'damp giant-tree forest floor', 'cellars and drains of the iron capital'],
  plan: 'fungus',
  motion:
    'sway idle with the spark fringe flickering; slam attack (it stamps and bursts a charged spore cloud)',
  typeLogic:
    'Poison: a toxic toadstool in acid green and violet, its warts swollen poison bulbs. Electric: its dry spores build static under the cap, so the gill fringe crackles with sparks.',
  palette: { base: '#B5C93A', second: '#7A3FA0', accent: '#FFE53B', extra: '#3E2450' },
  typeCueSlot: 'second',
  shapeCues: {
    poison: 'swollen acid bulbs (warts) on a violet cap, a bulbous stalk',
    electric: 'zigzag sparks with sharp corners crackling out from under the cap',
  },
  hook: 'zigzag yellow sparks crackling out from the dark gills under the cap rim, two at each side',
  anchors: [
    'a broad violet dome cap with acid-green warts standing on it',
    'a bulbous acid-green stalk body with a stern face and stubby clawed arms',
  ],
  eyes: 'stern, two, violet irises, on the stalk just under the gills; a short mouth seam',
  stages: [
    {
      formId: formId('zoltspore'),
      name: 'Zoltspore',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['poison', 'electric'],
      change: 'single form: a stout toadstool walking on splayed root feet, sparks crackling under its cap',
      anatomy: ['legs', 'roots', 'hands'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the fungus plan yardstick and any later toadstools: Zoltspore keeps the spark fringe and the warts standing proud of the cap.',
    'Archetypes avoided: a red-and-white spotted mushroom ball that puffs sleep spores (violet and acid green, a stalk body with arms and root feet); a crab carrying mushrooms on its back (no shell, the cap is its own head).',
    'The warts are bulbs growing from the cap, never stickers or spots painted on.',
  ],
  nameNotes: 'Jolt (z sound) + spore. Single form.',
  alternates: ['Voltcap', 'Zapspore'],
  lore: 'Lanterns flicker when a Zoltspore walks under them, and the cellar door handles bite.',
};
