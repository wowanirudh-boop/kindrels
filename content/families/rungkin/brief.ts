// Catalog slot: sh-3-29 (sh-3-29-a, sh-3-29-b, sh-3-29-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rungkin'),
  version: 1,
  concept:
    'A soft grey gibbon that swings hand over hand along the gondola cables; its long tail is twisted like braided cable and hooks over the line as a third hand.',
  inspiration: [
    'gibbons: very long arms, hooked hands and a pale ring of fur around a small face',
    'braided steel gondola cables and the rungs of service ladders between islands',
  ],
  catalog: { kind: 'shared', home: 'sky-shelf', tier: 2, regions: ['sky-shelf', 'first-wilds'] },
  habitats: ['gondola cable lines', 'ladder trees on the island rims'],
  plan: 'climber',
  motion: 'gentle sway; pounce attack (Rungwarden slams a long arm down)',
  typeLogic: 'Normal: a plain, friendly animal; its strength is reach and grip, not any element.',
  palette: { base: '#B8B4C4', second: '#4E4560', accent: '#F2ECE0' },
  typeCueSlot: 'base',
  shapeCues: { normal: 'plain round head and body, soft fur wedges, warm grey neutrals' },
  hook: 'a long prehensile tail twisted like braided cable that curls into a hook',
  anchors: [
    'a pale face disc ringed by grey fur',
    'very long arms in charcoal-plum gloves of fur, with long-fingered hands and matching feet',
    'dove grey-lavender fur with a cream chest',
  ],
  eyes: 'round with dark irises (gentle, curious); a small dark nose and a short smile',
  stages: [
    {
      formId: formId('rungkin'),
      name: 'Rungkin',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal'],
      change: 'base: a big-headed baby walking on its knuckles, tail curled up in one twist',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('rungswing'),
      name: 'Rungswing',
      stage: 2,
      from: formId('rungkin'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change: 'stands upright and reaches one arm high to hook a cable; the tail loops wide for balance',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
    {
      formId: formId('rungwarden'),
      name: 'Rungwarden',
      stage: 3,
      from: formId('rungswing'),
      cls: 'l',
      scale: 1,
      types: ['normal'],
      change:
        'a heavy, calm ape that sits on its haunches with both long arms planted; the thick cable tail arches over its back into a hook',
      anatomy: ['legs', 'tail', 'hands', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Echolet and Hushfang are grey too; Rungkin has no wings, a pale face disc and very long arms.',
    'Archetypes avoided: a sloth hanging by claws; a ring-tailed lemur; a monkey with a fiery tail; a ruffed baboon.',
    'No neck ruff or mane at any stage; the tail twist, not rings, is the pattern.',
  ],
  nameNotes: 'Rung (ladder rung, cable) + kin; rung + swing; rung + warden. Shared sound: rung.',
  alternates: ['Rungling', 'Cablegib'],
  lore: 'Gondola crews say a line with a Rungwarden on it never snaps.',
};
