// Catalog slot: sh-2-30 (sh-2-30-a, sh-2-30-b, sk-rb-02)
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('rivglim'),
  version: 1,
  concept:
    'A land snail that grows its shell as riveted brass plates around a glowing lens window. It lights the way along dark ledges; one line grows a crystal sphere that holds a flame.',
  inspiration: [
    'garden and tree snails: eye-stalks, a soft muscular foot and a frilled mantle',
    'riveted brass ship lanterns and lighthouse lenses',
    'scrying spheres',
  ],
  catalog: {
    kind: 'shared',
    home: 'sky-shelf',
    tier: 8,
    regions: [
      'tidewater',
      'terrace',
      'starwell',
      'fjord',
      'canopy',
      'sky-shelf',
      'iron-capital',
      'first-wilds',
    ],
  },
  habitats: ['damp ledges under the floating islands', 'old lamp posts along the gondola walkways'],
  plan: 'shelled',
  motion: 'breathe idle with a slow stalk sway; slam attack (the shell swings)',
  typeLogic:
    'Metal: the shell is riveted brass plates. Light: a lens window at the heart of the coil glows, and on Rivlantern the spire tip throws star rays. Psychic/fire branch: the coil opens into a violet crystal sphere that holds a flame, with small orbiting crystal beads.',
  palette: { base: '#D9B23A', second: '#4F6E80', accent: '#FFF0A0', extra: '#8A5A24' },
  typeCueSlot: 'accent',
  shapeCues: {
    metal: 'riveted brass plates with straight seams, a bevelled bronze bezel ring around the lens',
    light: 'a round glowing lens window; on the final, radial star points at the spire tip',
    psychic: 'a perfect crystal sphere and small orbiting crystal beads (circles, symmetry)',
    fire: 'a teardrop flame burning inside the sphere',
  },
  hook: 'a riveted brass spiral shell with a glowing lens window at the heart of its coil',
  anchors: [
    'soft slate-teal snail body with a frilled mantle and a long creased foot',
    'two eye-stalks with round eyes at the tips and two small lower feelers',
    'brass gold shell with bronze rivets',
  ],
  eyes: 'round eyes on the tips of two eye-stalks (a real snail’s eyes), large enough to read at 48 px',
  stages: [
    {
      formId: formId('rivglim'),
      name: 'Rivglim',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['metal', 'light'],
      change: 'base: a low snail with a round riveted brass coil and one small glowing lens window',
      anatomy: ['shell', 'noLegs'],
    },
    {
      formId: formId('rivgleam'),
      name: 'Rivshine',
      stage: 2,
      from: formId('rivglim'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'light'],
      change: 'A developing crest and the emerging markings of Rivlantern',
      anatomy: ['shell', 'noLegs'],
    },
    {
      formId: formId('rivlantern'),
      name: 'Rivlantern',
      stage: 3,
      from: formId('rivgleam'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'light'],
      change:
        'the shell grows a tall stepped spire with a second lens; the spire tip throws star rays; it rears its head up high on a long neck',
      anatomy: ['shell', 'noLegs'],
    },
    {
      formId: formId('rivscry'),
      name: 'Rivscry',
      stage: 3,
      from: formId('rivgleam'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'fire'],
      change:
        'the coil opens into a violet crystal sphere holding a flame, cradled in a brass cup with a brass tendril; it stretches low and forward to gaze',
      anatomy: ['shell', 'noLegs'],
      branchNote:
        'Suggested condition: evolves when levelled up at night beside the gondola beacon fires on Sky Shelf.',
    },
  ],
  lookAlikeWatch: [
    'Never a lamp or lantern with a face: the soft body, foot, mantle, eye-stalks and feelers are always larger and clearer than any lantern detail; no handle, no glass chimney.',
    'Archetypes avoided: a shell-hiding snail with a pointed drill shell; a slug that hides in a spiked shell; a teapot or bell creature.',
    'Rivscry is not a crystal ball on a stand: the sphere sits in the brass coil on the snail’s back like a shell.',
  ],
  nameNotes: 'Rivet + glim (a glimmer of light); rivet + lantern; rivet + scry (to see in a crystal).',
  alternates: ['Brasswhorl', 'Glimshell'],
  lore: 'Gondola workers leave a dish of rainwater by the walkway lamps; a Rivglim that drinks there keeps the path lit all night.',
};
