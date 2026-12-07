import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dartmite'),
  version: 2,
  concept:
    'A high-altitude jumping spider: a big boxy head with a flat face and two huge forward eyes, short thick fuzzy legs and a compact abdomen; its cuticle sets into burnished, riveted steel plates. It stalks the terrace walls and pounces.',
  inspiration: [
    'high-mountain jumping spiders that hunt on sunlit rock (huge front eyes, fuzzy bodies, iridescent scales, the raised-foreleg courtship display)',
    'riveted plate armour and burnished temple brass',
    'spring-loaded jumpers: the crouch before the leap, hind legs folded high',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['sunlit terrace walls', 'scree above the tea fields', 'the high pass'],
  plan: 'arachnid',
  motion:
    'breathe idle with a twitchy crouch; pounce attack (a short jump onto the foe); Dartchrome waves its raised forelimbs',
  typeLogic:
    'Bug: a jumping spider with eight jointed legs and a banded abdomen. Metal: its cuticle sets into burnished steel plates held by rivets (a cap on the head, plates on the abdomen, chrome forelimbs at the last stage), so the plates carry the Metal cue.',
  palette: { base: '#2FA37A', second: '#1E3B3A', accent: '#B9C6CF', extra: '#F1E7CC' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'eight jointed legs in pairs, a banded segmented abdomen',
    metal: 'a curved steel cap and abdomen plates with round rivets; chrome forelimbs with ring seams',
  },
  hook: 'a riveted steel cap over the top of the boxy head, above two huge front eyes (chrome forelimbs raised on Dartchrome)',
  anchors: [
    'two huge round front eyes on a boxy head',
    'fuzzy cream pedipalps held in front of the face',
    'short thick legs with a cream ring below each near knee',
    'iridescent green fur with a dark banded abdomen',
  ],
  eyes: 'two very large round front eyes (the main pair) with dark irises on the flat front face of the head box; two small dark side eyes along the upper flank',
  stages: [
    {
      formId: formId('dartmite'),
      name: 'Dartmite',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug', 'metal'],
      change:
        'base: a round fuzzy spiderling crouched low, the head box most of its size, huge eyes, a riveted steel cap',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('dartlunge'),
      name: 'Dartlunge',
      stage: 2,
      from: formId('dartmite'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'metal'],
      change:
        'a spring-loaded crouch: the head tilted down and forward, the abdomen raised, hind legs folded with the knees high above the back, the big first legs thrust forward; adds riveted steel plates over the abdomen and a dark fur crest over the eyes',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('dartchrome'),
      name: 'Dartchrome',
      stage: 3,
      from: formId('dartlunge'),
      cls: 'l',
      scale: 1,
      types: ['bug', 'metal'],
      change:
        'a big armoured jumper rearing up, head tilted back, its first legs raised high as chrome-plated, ringed and clawed forelimbs (the jumping-spider display); the fur crest stands tall and the eyes grow larger',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Grovescarab and Seedroller (green insects with jointed legs); keep eight legs, the boxy head with two huge eyes and the steel plates.',
    'Other arachnids: Noxfuzz is the hairy purple tarantula with a big abdomen; Dartmite has the biggest head and eyes of any arachnid, a small abdomen and short legs.',
    'Archetypes avoided: a red-and-black tarantula; a spider with a skull or face pattern on the abdomen; a web-spinning spider hanging from a thread; a long-legged harvestman.',
    'The plates sit flush on the cuticle with rivets and seams, so they read as grown armour, never as a helmet.',
  ],
  nameNotes:
    'Dart (the jump) + mite; dart + lunge; dart + chrome. Shared morpheme: "Dart" for the jumping hunt.',
  alternates: ['Leapmite', 'Rivetick'],
  lore: 'Terrace farmers leave a Dartmite in the tea rows: it jumps on every pest and never on the leaves.',
};
