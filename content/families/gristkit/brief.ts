import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gristkit'),
  version: 4,
  concept:
    'A rust-cinnamon desert ground squirrel that shades itself under its own broad, flat, sparse-haired tail held up like a sunshade; dry static gathers at the hair tips as small sparks and runs down the tail as a lightning-bolt marking. The young forages low on all fours with the tail arched over its back; the adult stands bolt upright on watch, puffed cheek pouches full, with the tail raised straight up behind it like a crackling banner.',
  inspiration: [
    'Cape ground squirrels, which flick their flat, sparsely haired tails up over their backs as sunshades in the open desert',
    'ground squirrels standing upright on sentry duty at the burrow mouth',
    'static electricity making dry hair stand on end and crackle',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['savanna steppe burrows', 'the dune sea edges by the fallen star-gate'],
  plan: 'biped',
  motion:
    'sway idle with the tail sunshade tilting; strike attack with a static jolt from the tail hair tips',
  typeLogic:
    'Electric: dry static gathers at the tips of the sparse tail hairs and jumps off as yellow sparks, and a yellow lightning-bolt marking runs down the middle of the tail. Normal: a plain, soft-bodied burrowing mammal with one white flank stripe.',
  palette: { base: '#BE7840', second: '#5A3626', accent: '#FFD43A', extra: '#FFF8EC' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric:
      'yellow zigzag sparks at the tail hair tips and a yellow lightning-bolt marking down the middle of the tail',
    normal: 'a plain, soft rust-cinnamon body with a darker back and one crisp white flank stripe',
  },
  hook: 'a broad, flat, sparse-haired tail held over itself as a sunshade, combed into separate locks with pale tips, sparks and a lightning-bolt marking: arched over the back while it forages on all fours at stage 1, raised straight up behind it as it stands sentinel at stage 2',
  anchors: [
    'rust-cinnamon fur with a darker back and one crisp white flank stripe',
    'white eye rings, small rounded ears and dark digging claws',
    'a flat combed tail with a yellow lightning-bolt centre line and pale hair tips',
  ],
  eyes: 'round and dark with white eye rings; keen on the upright sentinel',
  stages: [
    {
      formId: formId('gristkit'),
      name: 'Gristkit',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['electric', 'normal'],
      change:
        'base: a low forager on all fours, nose to the ground, the broad flat tail arched up and forward over its back as a sunshade',
      anatomy: ['legs', 'hands', 'tail', 'claws'],
    },
    {
      formId: formId('gristpaw'),
      name: 'Gristpaw',
      stage: 2,
      from: formId('gristkit'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'normal'],
      change: 'A developing crest and the emerging markings of Gristshade',
      anatomy: ['legs', 'hands', 'tail', 'claws'],
    },
    {
      formId: formId('gristshade'),
      name: 'Gristshade',
      stage: 3,
      from: formId('gristpaw'),
      cls: 'm',
      scale: 1,
      types: ['electric', 'normal'],
      change:
        'rises bolt upright on its hind legs as a sentinel, forepaws tucked at the chest and cheek pouches puffed; the flat tail is raised straight up behind it as a tall banner with sparks at more of its hair tips; the flank stripe runs upright between dark bands',
      anatomy: ['legs', 'hands', 'tail', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: the meerkat sentry (Heedkit) stands upright too; this line is a squirrel read by the flat sunshade tail, not a sentinel with a crest.',
    'Archetypes avoided: a white or cream electric squirrel with a huge round fluffy tail (this line is rust-cinnamon with a darker back, and its tail is broad, flat and sparse, combed into separate locks); a small yellow electric rodent with cheek circles and a zigzag tail (no cheek marks; the body is never yellow, yellow only on sparks and a bolt marking inside a broad cinnamon tail); a chipmunk with several back stripes (one white flank stripe only).',
  ],
  nameNotes:
    'Slot sw-x2-01. Grist (grizzled, sand-coloured fur; also the dry grit it lives in) + kit; grist + shade (the tail sunshade). Both stages keep "Grist". Renamed from Guardkit when the concept changed from a meerkat sentry to a ground squirrel; the v4 redesign (flat sparse tail, sandy-cinnamon coat, forage crouch) keeps both names.',
  alternates: ['Gristail', 'Grisol'],
  lore: 'Herders say a Gristshade on watch makes your hair stand up from across the dune, and that its tail hums before a dust storm.',
};
