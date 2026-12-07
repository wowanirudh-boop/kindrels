import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dartmite'),
  version: 1,
  concept:
    'A high-altitude jumping spider whose carapace and leg joints grow burnished, riveted metal plates; it stalks the terrace walls and pounces.',
  inspiration: [
    'high-mountain jumping spiders that hunt on sunlit rock (huge front eyes, fuzzy bodies, iridescent scales)',
    'riveted plate armour and burnished temple brass',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['sunlit terrace walls', 'scree above the tea fields', 'the high pass'],
  plan: 'arachnid',
  motion: 'breathe idle with a twitchy crouch; pounce attack (a short jump onto the foe)',
  typeLogic:
    'Bug: a jumping spider with segmented legs and a banded abdomen. Metal: its cuticle sets into burnished steel plates held by rivets, so the plates carry the Metal cue.',
  palette: { base: '#2FA37A', second: '#1E3B3A', accent: '#B9C6CF', extra: '#F1E7CC' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'eight jointed legs in pairs, a banded segmented abdomen',
    metal: 'bevelled steel plates with straight edges and round rivets; ringed knee caps',
  },
  hook: 'a bevelled, riveted steel plate on the carapace above two huge front eyes',
  anchors: [
    'two huge round front eyes on a boxy head',
    'fuzzy cream pedipalps held in front of the face',
    'steel knee caps on the near legs',
    'iridescent teal fur with dark banded abdomen',
  ],
  eyes: 'two very large round front eyes (the main pair) with dark irises, close together on the flat front face; small dark side eyes',
  stages: [
    {
      formId: formId('dartmite'),
      name: 'Dartmite',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['bug', 'metal'],
      change: 'base: a round fuzzy spiderling crouched low, big eyes, a small riveted cap plate',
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
        'a longer body tilted forward in a spring-loaded crouch, hind legs folded high; adds riveted steel plates over the abdomen',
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
        'a big armoured jumper rearing up with its first legs raised as chrome-plated, clawed forelimbs',
      anatomy: ['legs', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Grovescarab and Seedroller (green insects with jointed legs); keep eight legs, the boxy head with two huge eyes and the steel plates.',
    'Archetypes avoided: a red-and-black tarantula; a spider with a skull or face pattern on the abdomen; a web-spinning spider hanging from a thread; a long-legged harvestman.',
    'The plates sit flush on the cuticle with rivets and seams, so they read as grown armour, never as a helmet.',
  ],
  nameNotes:
    'Dart (the jump) + mite; dart + lunge; dart + chrome. Shared morpheme: "Dart" for the jumping hunt.',
  alternates: ['Leapmite', 'Rivetick'],
  lore: 'Terrace farmers leave a Dartmite in the tea rows: it jumps on every pest and never on the leaves.',
};
