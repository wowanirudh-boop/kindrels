import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('eavehang'),
  version: 1,
  concept:
    'A slow, shaggy climber that sleeps hooked under the eaves of stone huts: long arms with three great hooked claws, a koala face with a dark sloth mask, and a coat tinted green by algae.',
  inspiration: [
    'the three-toed sloth: hooked claws, a dark eye mask, algae growing in its coat',
    'the koala: round fluffy ears and a broad dark nose',
    'the deep eaves of old stone huts, where animals shelter from rain',
  ],
  catalog: {
    kind: 'shared',
    home: 'first-wilds',
    tier: 4,
    regions: ['tidewater', 'sky-shelf', 'iron-capital', 'first-wilds'],
  },
  habitats: ['giant-tree forest', 'village eaves and barns', 'tidal estuary mangroves'],
  plan: 'climber',
  motion: 'slow sway idle, the raised arm swinging a little; pounce attack (a slow, heavy swipe)',
  typeLogic:
    'Normal: a plain, gentle mammal of villages and trees, built from soft rounds in warm neutral colours.',
  palette: { base: '#B89A74', second: '#F1E4C8', accent: '#4A3A30', extra: '#8C9B62' },
  typeCueSlot: 'base',
  shapeCues: { normal: 'plain soft rounds: a round head, round ears, a shaggy round body' },
  hook: 'one long shaggy arm raised high, three great dark hooked claws curled to hang from a ledge',
  anchors: [
    'round fluffy koala ears with cream tufts',
    'a dark mask band across sleepy eyes on a cream face, a broad dark nose',
    'shaggy fringes hanging under the arms, with a green algae tuft on the back',
  ],
  eyes: 'sleepy, two, half-lidded inside the dark mask; a small calm mouth seam under the nose',
  stages: [
    {
      formId: formId('eaveling'),
      name: 'Eaveglide',
      stage: 1,
      cls: 'xs',
      scale: 0.95,
      types: ['normal'],
      change: 'Round-eyed juvenile with the first traces of the family markings',
      anatomy: ['legs', 'hands', 'jaws', 'claws'],
    },
    {
      formId: formId('rafterhook'),
      name: 'Rafterhook',
      stage: 2,
      from: formId('eaveling'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change: 'A developing crest and the emerging markings of Eavehang',
      anatomy: ['legs', 'hands', 'jaws', 'claws'],
    },
    {
      formId: formId('eavehang'),
      name: 'Eavehang',
      stage: 3,
      from: formId('rafterhook'),
      cls: 'm',
      scale: 1,
      types: ['normal'],
      change:
        'single form: hunched on short legs, one arm to the ground, the other raised with its hooked claws',
      anatomy: ['legs', 'hands', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Echolet line (round-eared mauve bats): Eavehang is tan, shaggy, long-armed and masked, with no membranes.',
    'Archetypes avoided: a lazy pink-and-brown sloth that slacks on its back (Eavehang stands hunched, tan with a green tint, mask and koala ears); a sleepy koala that never wakes, holding a log (no prop, the arm hooks the air).',
    'The raised arm reads as a limb with a hand and claws, never a hook-shaped object.',
  ],
  nameNotes: 'Eave + hang: it hangs under eaves. Single form.',
  alternates: ['Slothave', 'Hookoala'],
  lore: 'A village with an Eavehang under its eaves is said never to lose a roof to a storm.',
};
