// Catalog slot: sh-2-05
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('leerpine'),
  version: 1,
  concept:
    'A quick, darting pine-marten thief of the pine islands: an inky climber with a bandit mask, a cream bib and a plumed tail it hides its loot under.',
  inspiration: [
    'pine marten: long body, cream throat bib, bushy tail, tree-climbing claws',
    'island folk tales of a masked thief that steals bright things from boats',
  ],
  catalog: { kind: 'shared', home: 'fjord', tier: 3, regions: ['starwell', 'fjord', 'sky-shelf'] },
  habitats: ['Fjord Isles pine islets', 'Starwell forest edges', 'Sky Shelf cliff pines'],
  plan: 'climber',
  motion: 'sways on a branch with its tail swinging, pounces to snatch',
  typeLogic:
    'Normal: a plain furry climber with a cream bib. Dark: the near-black mask across the eyes and, on Leersable, near-black gloved forepaws carry the Dark cue.',
  palette: { base: '#3F4582', second: '#F2E3BF', accent: '#1E1A30', extra: '#E3A93E' },
  typeCueSlot: 'accent',
  shapeCues: {
    normal: 'a soft furry body with round ears and a plain plumed tail',
    dark: 'a near-black mask band across the eyes and a sly, low-browed look',
  },
  hook: 'a huge plumed tail, longer than the body, with a cream tip, curled over the back',
  anchors: ['inky indigo fur', 'cream bib from chin to chest', 'near-black bandit mask with amber eyes'],
  eyes: 'keen with amber irises, set in the mask band; a sly lid on Leersable',
  stages: [
    {
      formId: formId('leerpine'),
      name: 'Leerpine',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['normal', 'dark'],
      change:
        'base: a round kit crouched on all fours with a big masked head and its tail curled up like a question mark',
      anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
    },
    {
      formId: formId('leerbough'),
      name: 'Leerbough',
      stage: 2,
      from: formId('leerpine'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'dark'],
      change: 'A developing crest and the emerging markings of Leersable',
      anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
    },
    {
      formId: formId('leersable'),
      name: 'Leersable',
      stage: 3,
      from: formId('leerbough'),
      cls: 'm',
      scale: 1,
      types: ['normal', 'dark'],
      change:
        'a long sleek body reared up on tiptoe in a sneaking pose, forepaws raised; adds near-black thief gloves with hooked claws; the tail sweeps up in an S',
      anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Hushfang (masked, stalking cave bat); Leerpine has no wings, round ears and a plumed tail, and its body is indigo, not mauve.',
    'Archetypes avoided: a raccoon with a ringed tail; a striped-tail ferret that stands on its tail; a dark fox with a red mane.',
    'The tail has no rings: one cream tip only.',
  ],
  nameNotes: 'Leer (sly look) + pine; leer + sable (dark fur). Shared sound: "leer".',
  alternates: ['Pinefilch', 'Maskmarten'],
  lore: 'Fishers leave one bright button on the jetty; a Leerpine that takes it leaves the nets alone.',
};
