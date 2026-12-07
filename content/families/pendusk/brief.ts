import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('pendusk'),
  version: 1,
  concept:
    'A slow climber that lives hanging under the floating islands in permanent shade: a night-eyed loris that grows into a big shaggy sloth-ape with long hook-clawed arms.',
  inspiration: [
    'slow loris: huge night eyes, a pale stripe between them, a slow deliberate grip',
    'three-toed sloth: hook claws, long arms, fur that grows to hang downwards',
    'the crescent moon seen from the shadow under an island',
  ],
  catalog: { kind: 'exclusive', home: 'sky-shelf', regions: ['sky-shelf'] },
  habitats: ['the shaded undersides of the islands', 'root curtains and gondola cables under the shelf'],
  plan: 'climber',
  motion: 'slow sway idle; pounce attack (Penduloth slams with both arms)',
  typeLogic:
    'Dark: it never leaves the shade under the islands and hunts moths at night. Pale crescents on its chest, shoulders and tail tip, and hook claws, carry the cue.',
  palette: { base: '#3B2C45', second: '#E6D8C6', accent: '#E9B949', extra: '#7B5E8A' },
  typeCueSlot: 'second',
  shapeCues: {
    dark: 'crescents and hooks: a pale crescent chest mark, a crescent tail tip and curved hook claws on near-black plum',
  },
  hook: 'huge amber night eyes over a pale crescent, with a tail that curls into a crescent tip',
  anchors: [
    'plum-black fur with a cream crescent on the chest',
    'a pale stripe between huge amber eyes and a pale muzzle',
    'cream hook claws',
    'a curling tail ending in a cream crescent',
  ],
  eyes: 'round and huge with amber irises (night eyes); a pale stripe runs up between them; a small calm mouth',
  stages: [
    {
      formId: formId('pendusk'),
      name: 'Pendusk',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['dark'],
      change:
        'base: a small round loris crouched on long thin arms, huge eyes, a curled crescent-tipped tail',
      anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
    },
    {
      formId: formId('pendangle'),
      name: 'Pendangle',
      stage: 2,
      from: formId('pendusk'),
      cls: 'm',
      scale: 1,
      types: ['dark'],
      change:
        'longer and leaner; one long arm raised high with its hook claws open as if reaching for the underside of an island',
      anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
    },
    {
      formId: formId('penduloth'),
      name: 'Penduloth',
      stage: 3,
      from: formId('pendangle'),
      cls: 'l',
      scale: 1,
      types: ['dark'],
      change:
        'a big hunched sloth-ape: very long arms on huge hook claws, shaggy fur that hangs in long locks, crescents on the shoulders',
      anatomy: ['legs', 'tail', 'hands', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Not a bat: there are no wings, membranes or capes anywhere; the arms are furred limbs with hands and hook claws.',
    'Nearest roster forms: Echolet and Hushfang (dusky mammals). Pendusk has small round ears, a long curling tail and no membranes.',
    'Archetypes avoided: a sleepy sloth with a smile and a tree; a dark cat with a moon on its forehead (the crescents are on the chest, shoulders and tail tip, never on the forehead).',
  ],
  nameNotes: 'Pendulous + dusk; pend(ant) + dangle; pendulum + sloth.',
  alternates: ['Pallorus', 'Penumbrill', 'Pendrowse'],
  lore: 'Gondola crews say a Penduloth under the cable means fair weather: it only hangs out when the shade is cool.',
};
