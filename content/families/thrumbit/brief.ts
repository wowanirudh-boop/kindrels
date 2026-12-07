import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('thrumbit'),
  version: 1,
  concept:
    'An electric millipede that hums along tram rails, drinking stray current through spark-tipped antennae; it coils like a wire spring and stretches out as long as a tram.',
  inspiration: [
    'giant pill-millipedes and flat-backed millipedes (plates, many legs, coiling)',
    'tram overhead wires, trolley poles and their sparks',
  ],
  catalog: { kind: 'shared', home: 'iron-capital', tier: 2, regions: ['canopy', 'iron-capital'] },
  habitats: ['Iron Capital tramlines and depots', 'Canopy Ruins rail cuttings'],
  plan: 'myriapod',
  motion: 'slither idle with a ripple down the legs; strike attack, antennae first',
  typeLogic:
    'Bug: segmented plates and paired jointed legs. Electric: cyan sparks at the antenna tips, a current line down the back once it coils, and charged spines on the final.',
  palette: { base: '#E0B03A', second: '#F6EBC8', accent: '#5BC8E8', extra: '#3A3550' },
  typeCueSlot: 'accent',
  shapeCues: {
    bug: 'overlapping banded segment plates on many paired jointed legs',
    electric: 'zigzag spark tips on the antennae and sharp charged spines',
  },
  hook: 'long antennae tipped with cyan zigzag sparks, like trolley poles on a wire',
  anchors: [
    'brass-yellow segment plates with slate-dark seam bands',
    'cream jointed legs in many pairs',
    'a round head with small mandibles',
  ],
  eyes: 'bead, two, glossy and dark on the head front; no pupils',
  stages: [
    {
      formId: formId('thrumbit'),
      name: 'Thrumbit',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['bug', 'electric'],
      change: 'base: a short, stubby millipede of six plates, head raised, antennae with spark tips',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('thrumcoil'),
      name: 'Thrumcoil',
      stage: 2,
      from: formId('thrumbit'),
      cls: 'm',
      scale: 1,
      types: ['bug', 'electric'],
      change:
        'longer and coiled like a wire spring, head rising from the coil; adds a cyan current line down the back',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('thrumline'),
      name: 'Thrumline',
      stage: 3,
      from: formId('thrumcoil'),
      cls: 'l',
      scale: 1,
      types: ['bug', 'electric'],
      change:
        'stretches out long and low like a tram, front end reared; antenna sparks fork, and charged spines rise along the back',
      anatomy: ['legs', 'jaws'],
    },
  ],
  lookAlikeWatch: [
    'Roster: other segmented bugs and grubs; keep the plates banded and the spark antennae as the only hook.',
    'Archetypes avoided: an electric caterpillar with a horn; a coiled wire worm with a plug head; a centipede with venom claws.',
    'No wheels, cables or tram parts on the body; the rail link lives in posture and sparks only.',
  ],
  nameNotes: 'Thrum (hum) + bit; thrum + coil; thrum + (tram) line. Shared "thrum" root.',
  alternates: ['Tramble', 'Twitchpede'],
  lore: 'Depot workers know a Thrumline is near when every lamp on the line flickers at once.',
};
