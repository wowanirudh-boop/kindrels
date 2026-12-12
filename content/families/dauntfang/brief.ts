import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dauntfang'),
  version: 1,
  concept:
    'A cliff-running raptor dragon: jade scales, a long level counterbalance tail, powerful hind legs with a raised sickle claw, small clawed arms and swept-back horns.',
  inspiration: [
    'small running raptors with a raised killing claw and a stiff balancing tail',
    'jade carvings of horned guardian dragons on terrace shrines',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['cliff paths above the terraces', 'scree slopes and narrow ledges'],
  plan: 'theropod',
  motion: 'alert breathe with small head jerks; lunge attack, leading with the sickle claw',
  typeLogic:
    'Dragon: a proud, ancient-blooded hunter; the swept ivory horns, and on Dauntcrest the bony frill, carry the cue.',
  palette: { base: '#3D8F6A', second: '#E4ECC4', accent: '#F0DDA8', extra: '#1F4F48' },
  typeCueSlot: 'accent',
  shapeCues: {
    dragon: 'swept-back ivory horns over a long fanged snout; a fanned bony frill on the final stage',
  },
  hook: 'swept ivory horns on a long-snouted raptor head, with a raised sickle claw',
  anchors: [
    'jade body with a pale lime belly and dark teal back stripes',
    'long level tail held out as a counterweight',
    'powerful hind legs with a raised ivory sickle claw',
    'small clawed forearms tucked under the chest',
  ],
  eyes: 'keen ivory-irised eyes, two, high behind the snout; Dauntcrest narrows to stern eyes',
  stages: [
    {
      formId: formId('dauntfang'),
      name: 'Dauntfang',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['dragon'],
      change: 'base: a lean running raptor with swept horns and a raised sickle claw',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('dauntjaw'),
      name: 'Dauntjaw',
      stage: 2,
      from: formId('dauntfang'),
      cls: 'm',
      scale: 1,
      types: ['dragon'],
      change: 'A developing crest and the emerging markings of Dauntcrest',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
    },
    {
      formId: formId('dauntcrest'),
      name: 'Dauntcrest',
      stage: 3,
      from: formId('dauntjaw'),
      cls: 'l',
      scale: 1,
      types: ['dragon'],
      change:
        'heavier; a tall teal bony frill fans up behind the head, and a row of armoured plates runs down the spine',
      anatomy: ['legs', 'tail', 'jaws', 'claws', 'horns'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Zapsand (low plated lizard) and Draftkite (crimson winged drake); keep the upright two-legged run, the level tail and the jade colour as the read.',
    'Archetypes avoided: a green tree-gecko with leaf arms; a red-crested fire raptor; a frilled spitting dinosaur from films; a long-necked plant-eating dinosaur.',
    'The frill fans behind the skull and never encircles the face, so it reads as bone, not as a collar.',
  ],
  nameNotes: 'Daunt (to intimidate) + fang; daunt + crest. Shared morpheme "Daunt-" carries the line.',
  alternates: ['Cliffang', 'Jaderunner'],
  lore: 'Ledge-runners say a Dauntcrest will race any herder up the cliff path, and never lets one win.',
};
