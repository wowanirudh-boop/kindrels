import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('cablefry'),
  version: 3,
  concept:
    'An electric catfish of the muddy delta channels: its long barbels crackle with sparks as it feels for prey, and yellow lightning bands zigzag down its slate-teal sides.',
  inspiration: [
    'electric catfish: a plump, finless-backed river catfish that stuns prey',
    'long sensory barbels of bottom-feeding catfish, and the stone-plated armour of suckermouth catfish in fast water',
  ],
  catalog: {
    kind: 'shared',
    home: 'tidewater',
    tier: 4,
    regions: ['tidewater', 'terrace', 'starwell', 'fjord'],
  },
  habitats: [
    'muddy channels under the floating markets',
    'flooded rice-grass',
    'rocky headwater rapids (Cablecrag)',
  ],
  plan: 'swimmer',
  motion: 'swim idle with barbels trailing and sparking; lunge attack with a crackle down every barbel',
  typeLogic:
    'Electric: the zigzag spark barbels and the yellow lightning bands. Cablecrag keeps the sparks and adds Rock in the angular stone plates of an armoured rapids catfish.',
  palette: { base: '#3E7C84', second: '#DCEDE4', accent: '#FFD640', extra: '#26465A' },
  typeCueSlot: 'accent',
  shapeCues: {
    electric: 'barbel tips crackling into small sharp sparks; zigzag yellow lightning bands across the body',
    rock: 'a row of angular stone scutes along the flank and a spined stone ridge along the back (Cablecrag)',
  },
  hook: 'thin dark whisker barbels from the lips, each tipped with a small yellow spark',
  anchors: [
    'broad, flat catfish head with a wide mouth and small eyes set high',
    'yellow zigzag lightning bands on a slate-teal body',
    'rounded, rayed tail fin',
  ],
  eyes: 'round at stages 1 and 2, keen on finals; set high on the broad head; yellow irises',
  stages: [
    {
      formId: formId('cablefry'),
      name: 'Cablefry',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['electric'],
      change:
        'base: a stubby, tadpole-like fry with an oversized round head, a short body, one zigzag band and two short spark-tipped barbels',
      anatomy: ['fins', 'tail', 'noLegs'],
    },
    {
      formId: formId('cablebarb'),
      name: 'Cablebarb',
      stage: 2,
      from: formId('cablefry'),
      cls: 'm',
      scale: 1,
      types: ['electric'],
      change:
        'a longer body with three lightning bands, a lateral line, a spined pectoral fin and an adipose fin; four barbels (two chin barbels added)',
      anatomy: ['fins', 'tail', 'noLegs'],
    },
    {
      formId: formId('cablemaw'),
      name: 'Cablemaw',
      stage: 3,
      from: formId('cablebarb'),
      cls: 'l',
      scale: 1,
      types: ['electric'],
      change:
        'a heavy catfish with a massive, blunt, flat head, a huge wide mouth line, small eyes set far forward, a long tapering tail with a long anal fin; the long barbel forks into twin sparks',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
    },
    {
      formId: formId('cablecrag'),
      name: 'Cablecrag',
      stage: 3,
      from: formId('cablebarb'),
      cls: 'l',
      scale: 1,
      types: ['electric', 'rock'],
      change:
        'a long, low armoured catfish: grows a row of angular stone scutes along each flank and a long, low dorsal ridge of stone-tipped spines; the lips become a small underslung sucker mouth for clinging in fast water; the spark barbels and lightning bands stay',
      anatomy: ['fins', 'tail', 'noLegs', 'jaws'],
      branchNote:
        'Branch form: a Cablebarb that evolves while clinging in the rocky Tidewater headwater rapids below the snow line.',
    },
  ],
  lookAlikeWatch: [
    'Roster: other fish and rays; keep the zigzag spark barbels as the only hook and the broad flat catfish head.',
    'Archetypes avoided: a whiskered blue mud fish with a smiling face; a plain gold carp that only splashes; an eel with glowing spots; a fish that grows into a sea serpent.',
    'The barbels are anatomy (thin catfish barbels from the lips), never cartoon whiskers on the cheeks and never arm-like.',
    'Cablecrag stays a fish (pectoral fins, forked tail, gill line, no sail and no wheel-like mouth disc), never a sea serpent.',
  ],
  nameNotes:
    'Cable (a crackling wire, the barbels) + fry (young fish); barb for barbels; maw for the wide mouth; crag for the rapids rock.',
  alternates: ['Voltbarb', 'Sparkcat'],
  lore: 'Floating-market cooks never net a Cablemaw: the last one lit every lantern on the barge at once.',
};
