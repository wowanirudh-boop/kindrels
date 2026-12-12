import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('beamwhelk'),
  version: 1,
  concept:
    'A sea snail of the tidal flats whose tall spire shell is part stone and glows at the tip, so fishers follow it home through the fog like the tidal lighthouse.',
  inspiration: [
    'whelks and turret snails: a muscular foot, eye stalks, a siphon tube, a stacked spire shell',
    'the tidal lighthouse: a banded tower with a lamp at the top',
    'tide-pool rock crusted with knobs and barnacle bumps',
  ],
  catalog: { kind: 'exclusive', home: 'tidewater', regions: ['tidewater'] },
  habitats: ['tidal flats', 'the tidal lighthouse rocks', 'the sunken customs house'],
  plan: 'shelled',
  motion:
    'slow breathe idle while the eye stalks sway and the lamp pulses; slam attack (the shell rocks down)',
  typeLogic:
    'Light: the shell tip is a living lamp that pulses with radial star points. Rock: the spire is mineral, stacked in angular whorls that grow stony knobs.',
  palette: { base: '#F2D36B', second: '#6F8FA8', accent: '#FFFCEB', extra: '#7D6E8E' },
  typeCueSlot: 'accent',
  shapeCues: {
    light: 'a radial star of light at the spire tip, a glowing lamp lens',
    rock: 'angular stacked whorls with seams, stone knobs on the whorl shoulders',
  },
  hook: 'a tall stacked spire shell whose tip glows like a lighthouse lamp',
  anchors: [
    'a slate-blue living foot with a pale sole rim',
    'two eye stalks with the eyes at their tips and two short feelers',
    'a soft siphon tube curling up from the shell lip',
    'spiral slate bands around the golden shell',
  ],
  eyes: 'round, two, at the tips of the eye stalks (the face is on the snail, never on the shell); a small mouth on the head',
  stages: [
    {
      formId: formId('beamwhelk'),
      name: 'Beamwhelk',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['light', 'rock'],
      change: 'base: a plump snail with a short three-whorl spire, a small lamp tip and big eye-stalk eyes',
      anatomy: ['shell', 'noLegs'],
    },
    {
      formId: formId('beamcoil'),
      name: 'Beamcoil',
      stage: 2,
      from: formId('beamwhelk'),
      cls: 'm',
      scale: 1,
      types: ['light', 'rock'],
      change: 'A developing crest and the emerging markings of Beamspire',
      anatomy: ['shell', 'noLegs'],
    },
    {
      formId: formId('beamspire'),
      name: 'Beamspire',
      stage: 3,
      from: formId('beamcoil'),
      cls: 'm',
      scale: 1,
      types: ['light', 'rock'],
      change:
        'the spire stacks up into a tall five-whorl tower with a bright star lamp; adds stone knobs on each whorl shoulder',
      anatomy: ['shell', 'noLegs'],
    },
  ],
  lookAlikeWatch: [
    'Never an object with a face: the eyes stay on stalks on the snail head, the shell has no face.',
    'Archetypes avoided: a slow pink sea-snail hermit with a shell biting its tail; a spiral-shelled fossil with tentacles; a hermit crab in a cone.',
    'Roster: other shelled forms are domes; this one is a tall spire on a gliding foot.',
  ],
  nameNotes: 'Beam (lamp light) + whelk; beam + spire. Shared morpheme "beam".',
  alternates: ['Lampwhelk', 'Spirelamp'],
  lore: 'When the fog is thick, a line of Beamwhelk lamps across the flats shows the safe path between the channels.',
};
