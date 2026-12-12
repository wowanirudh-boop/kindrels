import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('dazfume'),
  version: 1,
  concept:
    'A bombardier beetle of the sulphur vents: banded magenta elytra and a swivelling abdomen tip that puffs a hot toxic burst.',
  inspiration: [
    'bombardier beetles, which mix two chemicals in an abdominal chamber and fire a boiling spray',
    'sulphur fumaroles and their yellow crusts on geothermal terraces',
  ],
  catalog: { kind: 'exclusive', home: 'terrace', regions: ['terrace'] },
  habitats: ['sulphur vents above the terraces', 'warm stone walls near hot springs'],
  plan: 'insect',
  motion:
    'skittering bob idle with a twitch of the abdomen; pounce attack (Dazscorch strikes with the spray)',
  typeLogic:
    'Fire: the spray is boiling hot and the elytra carry ember bands. Poison: the burst is a caustic sulphur fume, shown as the yellow cloud.',
  palette: { base: '#A8336E', second: '#3B2340', accent: '#F28A2E', extra: '#F2DA4E' },
  typeCueSlot: 'accent',
  shapeCues: {
    fire: 'ember-orange bands on the shell and a hot orange core inside each puff',
    poison: 'billowing round sulphur-yellow cloud at the abdomen tip',
  },
  hook: 'a curled abdomen tip behind the shell firing a round sulphur puff',
  anchors: [
    'domed magenta elytra crossed by orange bands, dark plum underside rim',
    'dark plum jointed legs with knee caps and tarsal hooks',
    'round magenta head with curved mandibles and clubbed antennae',
  ],
  eyes: 'bead eyes, two, high on the head; Dazscorch narrows to keen eyes',
  stages: [
    {
      formId: formId('dazfume'),
      name: 'Dazfume',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['fire', 'poison'],
      change:
        'base: a compact, big-headed banded beetle crouched low on short legs, with one curled abdomen nozzle and a single puff',
      anatomy: ['legs', 'jaws', 'wings'],
    },
    {
      formId: formId('dazhaze'),
      name: 'Dazhaze',
      stage: 2,
      from: formId('dazfume'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'poison'],
      change: 'A developing crest and the emerging markings of Dazscorch',
      anatomy: ['legs', 'jaws', 'wings'],
    },
    {
      formId: formId('dazscorch'),
      name: 'Dazscorch',
      stage: 3,
      from: formId('dazhaze'),
      cls: 'm',
      scale: 1,
      types: ['fire', 'poison'],
      change:
        'larger and taller-legged, braced head-down to charge with the rump hoisted high; the abdomen splits into twin nozzles firing a double burst upward; three heat-vent ridges rise along the shell',
      anatomy: ['legs', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Seedroller and Grovescarab (green beetles) share the insect plan; keep the magenta shell, the rear nozzle and the puff as the read, and no load carried on the back.',
    'Archetypes avoided: a beetle rolling a dung ball; a horned rhinoceros beetle; a ladybird with round spots; a fire ant.',
    'The puff stays behind the body, never on the head, so it reads as a spray, not a flame crown.',
  ],
  nameNotes:
    'Daz (dazzle, the flash of the burst) + fume; daz + scorch. Shared morpheme "Daz-" carries the line.',
  alternates: ['Fumebeetle', 'Sulphuff'],
  lore: 'Terrace farmers follow the pop of a Dazfume at dawn to find new warm vents for drying tea.',
};
