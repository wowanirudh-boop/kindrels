import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('axomere'),
  version: 1,
  concept:
    'A neotenic lake salamander whose feathery gill frills read the moods around it; it metamorphoses to match where it grows up, into one of six adult forms.',
  inspiration: [
    'the axolotl and its feathery external gills, kept for life (neoteny)',
    'the blind cave olm, the mudpuppy and burrowing mole salamanders',
    'still mirror lakes that reflect the sky and the moods of those who look in',
  ],
  catalog: {
    kind: 'shared',
    home: 'first-wilds',
    tier: 3,
    regions: ['tidewater', 'terrace', 'first-wilds'],
  },
  habitats: [
    'First Wilds tidal estuary pools and the mirror lakes below the origin tree',
    'Tidewater reed lagoons',
    'Terrace irrigation ponds',
    'primordial caverns (Axotarn, Axowraith) and the fossil-cliff mud flats (Axodelve)',
  ],
  plan: 'saurian',
  motion:
    'Axomere breathes with a gill flutter and pounces; Axotarn and Axodelve plod and slam; Axobrawl lunges with a punch; Axofen stalks low; Axoglow and Axowraith hover and drift',
  typeLogic:
    'Psychic base: the gills sense thoughts, arranged as a symmetric crown, with violet thought-spots. Each branch is a metamorphosis to its nursery: a frozen cave (ice/terra: frost hexagon plates on stone-grey skin), a rough shallows where it wrestles currents (fighting: huge forearms and knuckle pads), a black swamp (dark/grass: moss-green dapples and a crest of dark hooked leaves along the spine), the sunlit lake surface (light/psychic: the gills spread into a radial sun-halo and it floats), a sunless cave pool (ghost: a pale olm whose tail frays into wisps, no hind feet), and the mud flats (terra: a spade snout and an ochre mud mound on its back).',
  palette: {
    base: '#F5D7E5',
    second: '#B9A2E4',
    accent: '#B42D6E',
    extra:
      'branch: #7E4FB8 (psychic spots); each branch shifts base within ±20° and carries its type in second/extra',
  },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic: 'a symmetric crown of gill stalks, round violet thought-spots; on Axoglow a full circular halo',
    ice: 'hexagonal frost plates on the back and icicle fringe under the belly',
    fighting: 'huge trapezoid knuckle pads on thick forearms, a broad chest',
    dark: 'dark swept-back leaf blades curved like hooked crescents along the spine, a crescent-curled tail, keen eyes',
    grass: 'leaf blades with midribs, moss-green dapples',
    light: 'a radial star of gold points behind the gill crown',
    ghost: 'a tail that frays into tapering wisps, no hind feet, floating',
    terra: 'a flat-bottomed ochre mud mound on the back and a spade snout',
  },
  hook: 'the gill-frill crown: three feathery pink stalks on each side of the head, kept on every branch',
  anchors: [
    'a broad axolotl head with a wide smile line and a pale throat',
    'a finned tail (the fin a pale membrane with fin rays) and a dorsal fin seam',
  ],
  eyes: 'round and small-set on the base; branches use stern (Axotarn, Axobrawl), keen (Axofen), gentle (Axoglow), glow (Axowraith, nearly blind) and sleepy (Axodelve)',
  stages: [
    {
      formId: formId('axomere'),
      name: 'Axomere',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['psychic'],
      change:
        'base: a pink larval axolotl, a big smiling head, tiny splayed hands, a finned tail and the gill crown',
      anatomy: ['legs', 'tail', 'jaws', 'fins'],
    },
    {
      formId: formId('axowave'),
      name: 'Axowave',
      stage: 2,
      from: formId('axomere'),
      cls: 'm',
      scale: 1,
      types: ['psychic'],
      change: 'A developing crest and the emerging markings of Axotarn',
      anatomy: ['legs', 'tail', 'jaws', 'fins'],
    },
    {
      formId: formId('axotarn'),
      name: 'Axotarn',
      stage: 3,
      from: formId('axowave'),
      cls: 'm',
      scale: 1,
      types: ['ice', 'terra'],
      change:
        'adds frost-crusted hexagon plates along the back and icicles under the belly; stands high on stony clawed forelegs',
      anatomy: ['legs', 'tail', 'jaws', 'fins', 'claws'],
      branchNote:
        'Suggested condition: level up in a freezing cave (primordial caverns or the primeval glacier).',
    },
    {
      formId: formId('axobrawl'),
      name: 'Axobrawl',
      stage: 3,
      from: formId('axowave'),
      cls: 'm',
      scale: 1,
      types: ['fighting'],
      change: 'adds huge forearms with knuckle pads; the body turns toad-stocky and the gills sweep back',
      anatomy: ['legs', 'tail', 'jaws', 'fins', 'hands'],
      branchNote: 'Suggested condition: level up while its Attack is higher than its Defense, near rapids.',
    },
    {
      formId: formId('axofen'),
      name: 'Axofen',
      stage: 3,
      from: formId('axowave'),
      cls: 'm',
      scale: 1,
      types: ['dark', 'grass'],
      change:
        'adds a crest of three dark, crescent-curved leaf blades along the spine; moss-green dapples spread over its plum skin; the tail curls into a crescent',
      anatomy: ['legs', 'tail', 'jaws', 'fins'],
      branchNote: 'Suggested condition: level up at night in a swamp or marsh.',
    },
    {
      formId: formId('axoglow'),
      name: 'Axoglow',
      stage: 3,
      from: formId('axowave'),
      cls: 'm',
      scale: 1,
      types: ['light', 'psychic'],
      change:
        'the gill crown spreads into a radial halo with gold star points behind it; it floats on a long veil fin',
      anatomy: ['legs', 'tail', 'jaws', 'fins', 'floating'],
      branchNote: 'Suggested condition: level up by day with high friendship at a lake.',
    },
    {
      formId: formId('axowraith'),
      name: 'Axowraith',
      stage: 3,
      from: formId('axowave'),
      cls: 'm',
      scale: 1,
      types: ['ghost'],
      change:
        'stretches into a pale eel-long olm whose tail frays into wisps; the hind legs are gone and it drifts',
      anatomy: ['legs', 'tail', 'jaws', 'fins', 'floating'],
      branchNote:
        'Suggested condition: level up in a cave pool with no light (primordial caverns, depth layer).',
    },
    {
      formId: formId('axodelve'),
      name: 'Axodelve',
      stage: 3,
      from: formId('axowave'),
      cls: 'm',
      scale: 1,
      types: ['terra'],
      change: 'adds an ochre mud mound on its back and a flat spade snout; forelegs grow digging claws',
      anatomy: ['legs', 'tail', 'jaws', 'fins', 'claws'],
      branchNote:
        'Suggested condition: level up on mud flats or after digging (fossil cliffs, tidal estuary).',
    },
  ],
  lookAlikeWatch: [
    'Roster: Sandsift (serpent) and Zapsand (low lizard); keep the gill crown and the pink skin so no branch reads as a plain lizard.',
    'Archetypes avoided: a smiling blue mudfish with fins on its head; a pink slow-witted pond creature; a fox with many colour branches. The base is a salamander with legs and a finned tail, never a small furry canid or feline.',
    'Each branch differs in silhouette: high-fronted plated (ice/terra), heavy-armed (fighting), low with a leaf-blade crest and a curled tail (dark/grass), floating with a halo (light/psychic), eel-long and wisp-tailed (ghost), flat with a back mound (terra).',
  ],
  nameNotes:
    'Axo- (axolotl) + mere (a lake); every branch keeps the Axo- prefix: tarn (a glacier lake), brawl, fen, glow, wraith, delve.',
  alternates: ['Axomire', 'Gillmere', 'Axolume'],
  lore: 'Look into a still lake and an Axomere will look back, wearing your mood on its gills.',
};
