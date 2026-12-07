// Catalog slot: ic-x3-03 (forms ic-x3-03-a, ic-x3-03-b, ic-x3-03-c)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('smudgelid'),
  version: 1,
  concept:
    'A smokestack slow loris with huge glowing eyes ringed in pink inside dark teardrop fur patches; it climbs chimneys at a hypnotic crawl and stares foes into stillness.',
  inspiration: [
    'slow loris: round head, huge forward eyes in dark patches, a pale nose stripe, long slow grasping limbs',
    'factory smokestacks and soot plumes at dusk, the ring bands on a chimney',
    'hypnotist spirals: concentric rings that hold a stare',
  ],
  catalog: { kind: 'exclusive', home: 'iron-capital', regions: ['iron-capital'] },
  habitats: [
    'smokestacks and chimney ladders above the foundries',
    'warm rooftops of the capital wards at night',
    'the soot-dark rafters of metro depots',
  ],
  plan: 'climber',
  motion: 'a slow, deliberate sway; pounces after a long stare',
  typeLogic:
    'Psychic: its unblinking ringed stare hypnotises prey. Each eye sits in concentric rings (fur patch, glow ring, eye), set symmetrically about the nose stripe.',
  palette: { base: '#B07AA6', second: '#D2C8CE', accent: '#F28DB8', extra: '#4E4450' },
  typeCueSlot: 'base',
  shapeCues: {
    psychic:
      'concentric rings round each eye (dark teardrop patch, pink glow ring, glowing eye), symmetric about the pale nose stripe',
  },
  hook: 'huge glowing pink eyes, each ringed in pink inside a dark teardrop fur patch that runs down to the muzzle',
  anchors: [
    'dusk-mauve smoky fur with an ash belly',
    'a pale nose stripe that widens onto the forehead, and a small pink nose',
    'long, thin grasping arms with long-fingered gripping hands',
  ],
  eyes: 'glow style, huge and round with pink irises; a steady, unblinking stare',
  stages: [
    {
      formId: formId('smudgelid'),
      name: 'Smudgelid',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['psychic'],
      change: 'base: a round, hunched furball with a big head, ringed eyes and four long thin limbs',
      anatomy: ['legs', 'hands', 'jaws'],
    },
    {
      formId: formId('smoglid'),
      name: 'Smoglid',
      stage: 2,
      from: formId('smudgelid'),
      cls: 's',
      scale: 1,
      types: ['psychic'],
      change:
        'longer body and limbs, rising onto its hind legs to reach; a soot plume of head fur streams up and back',
      anatomy: ['legs', 'hands', 'jaws'],
    },
    {
      formId: formId('stacklid'),
      name: 'Stacklid',
      stage: 3,
      from: formId('smoglid'),
      cls: 'm',
      scale: 1,
      types: ['psychic'],
      change: 'a big, long-armed loris with one arm raised high; a mane of smoke tufts round the shoulders',
      anatomy: ['legs', 'hands', 'jaws', 'claws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Echolet (big-eared normal puffball); Smudgelid has small hidden ears, ringed eyes and long limbs, never big ears.',
    'Archetypes avoided: a hypnotic tapir with a pendulum; a big-eyed ghost lemur; a pink psychic monkey with a curled tail.',
    'No smokestack object: the chimney appears only as soot fur and ringed bands of colour on a living primate.',
  ],
  nameNotes: 'Smudge (soot smudge, a dark eye patch) + lid (eyelid); smog + lid; stack (smokestack) + lid.',
  alternates: ['Sootlid', 'Lorismog'],
  lore: 'Chimney sweeps say not to meet a Stacklid’s eyes; the last one who did lost the whole night on one rung.',
};
