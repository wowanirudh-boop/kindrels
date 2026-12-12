// Catalog slot: fw-x2-10
import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('vanacurl'),
  version: 2,
  concept:
    'A crested porcupine of the fossil cliffs whose quills grow as gunmetal needles tipped with pale steel and rust-ore; it dens in the cliff caves, gnaws fossil bone and ore for its minerals, and grows into a guardian that raises its quills into a towering fan and shakes stone rattle quills at its tail.',
  inspiration: [
    'crested porcupines: a long pale crest on the crown and nape, banded quills raised into a fan in display, hollow rattle quills on the tail, a blunt dark face and orange iron-stained incisors',
    'porcupines that collect and gnaw bones in cave dens, a known agent at fossil sites',
    'iron ore seams in cliff rock and hand-forged steel needles',
  ],
  catalog: { kind: 'exclusive', home: 'first-wilds', regions: ['first-wilds'] },
  habitats: ['First Wilds fossil cliffs and their cave dens', 'the scree slopes below the cliffs'],
  plan: 'round',
  motion:
    'Vanacurl bobs and pounces; Vanaguard breathes and slams (it charges backwards into foes, quills first)',
  typeLogic:
    'Metal: it gnaws iron ore and fossil bone out of the cliff and grows quills of gunmetal needle steel, tipped with pale steel and rust-ore. Rock: its hollow tail quills set into stone caps that rattle like scree, and its incisors are iron-hard.',
  palette: { base: '#5C6676', second: '#DDE2E8', accent: '#C0652F', extra: '#3A332E' },
  typeCueSlot: 'base',
  shapeCues: {
    metal:
      'straight, needle-sharp gunmetal quills with bevelled pale steel and rust-ore tips; a metal-sheen crest',
    rock: 'angular stone-capped rattle quills at the tail',
  },
  hook: 'a crest of long pale steel quills sweeping back from the crown over a coat of gunmetal needle quills',
  anchors: [
    'dark gunmetal quills with pale steel tips, every third tip rust-ore',
    'a blunt, deep dark face with a big round nose and rust-orange chisel incisors',
    'angular pale stone rattle quills at the tail',
  ],
  eyes: 'round glossy eyes high on the blunt face; stern and lidded on Vanaguard',
  stages: [
    {
      formId: formId('vanacurl'),
      name: 'Vanacurl',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['metal', 'rock'],
      change:
        'base: a round, low porcupette on four stubby legs, its quills laid back in a soft coat, a short pale crest on the crown and two small stone rattle quills at the tail',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('vanaspire'),
      name: 'Vanaspire',
      stage: 2,
      from: formId('vanacurl'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'rock'],
      change: 'A developing crest and the emerging markings of Vanaguard',
      anatomy: ['legs', 'claws', 'jaws'],
    },
    {
      formId: formId('vanaguard'),
      name: 'Vanaguard',
      stage: 3,
      from: formId('vanaspire'),
      cls: 'm',
      scale: 1,
      types: ['metal', 'rock'],
      change:
        'it stands up on long legs with the head held low, the quills raised into a towering fan twice its body height, the crest standing tall from the nape and a cluster of big stone rattle quills at the tail',
      anatomy: ['legs', 'claws', 'jaws', 'tail'],
      branchNote: 'Suggested condition: level 32.',
    },
  ],
  lookAlikeWatch: [
    'Not the hedgehog lines in the catalog: a porcupine with long quills swept back (not a short-spined dome), a pale crest on the crown, a blunt deep face and orange incisors; it never rolls into a ball.',
    'Not the armadillo or pill bug lines it replaces: no plates, no rolling.',
    'Archetypes avoided: a steel-armoured bug that rolls into a spiky wheel; a hedgehog with a pointed snout; a spiked iron shell creature.',
  ],
  nameNotes:
    'Vana (vanadium, a steel-making metal) + curl (the porcupette sleeps curled in its quills); Van + guard (it guards its cave den, quills raised). Shared Vana- prefix. If the owner prefers a name that shows the quills, the proposed alternative for stage 1 is Vanaquill.',
  alternates: ['Vanaquill', 'Ironquill'],
  lore: 'Fossil hunters on the cliffs follow the gnaw marks: a Vanacurl den is always full of old bones, and the best ones are already cleaned.',
};
