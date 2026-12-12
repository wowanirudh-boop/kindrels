import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('gluedrip'),
  version: 2,
  concept:
    'A desert resin assassin bug that daubs its front legs with sticky scrub-bush resin to glue prey, then stabs it with a curved venom beak; the wingless nymph creeps low, the adult rears up on four leaf-flanged legs with two leaf wings raised in a V, violet venom mandibles and both glue-dripping forelegs raised.',
  inspiration: [
    'resin assassin bugs, which coat their forelegs in plant resin to trap bees',
    'creosote and other resinous desert scrub, whose leaves weep sticky gum',
    'a glue brush lifted dripping from the pot',
  ],
  catalog: { kind: 'exclusive', home: 'starwell', regions: ['starwell'] },
  habitats: ['Starwell fog coast', 'resin scrub where the desert meets the sea'],
  plan: 'insect',
  motion: 'bob idle (forelegs dabbing); pounce attack (Gluelance rears and stabs down)',
  typeLogic:
    'Poison: a venomous curved beak with a violet drip. Grass: it lives by the scrub, carries plant resin on its legs, its wing pads and wings are leaves with midribs, and its walking legs carry leaf-shaped flanges.',
  palette: { base: '#A3243F', second: '#2F5A2E', accent: '#8E3FC4', extra: '#E8B23A' },
  typeCueSlot: 'accent',
  shapeCues: {
    poison:
      'a violet venom drop at the beak tip, violet drip marks and a violet underside on the abdomen, violet mandibles on the adult',
    grass: 'leaf wing pads and big leaf wings with midribs and veins, leaf flanges on the walking legs',
  },
  hook: 'forelegs coated in globs of amber resin that drip, held up to snare prey',
  anchors: [
    'a round crimson abdomen with violet drip marks',
    'a long head with a curved beak and two long antennae',
    'leaf-green wing pads, wings and leg flanges',
  ],
  eyes: 'two round bead eyes on the sides of the long head',
  stages: [
    {
      formId: formId('gluedrip'),
      name: 'Gluedrip',
      stage: 1,
      cls: 'xs',
      scale: 1,
      types: ['poison', 'grass'],
      change:
        'base: a low wingless nymph with a big round abdomen marked with violet drips, two leaf wing pads, leaf-flanged legs, a big head with a curved dripping beak, and resin-glob forelegs held out in front',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('glueflow'),
      name: 'Glueflow',
      stage: 2,
      from: formId('gluedrip'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'grass'],
      change: 'A developing crest and the emerging markings of Gluelance',
      anatomy: ['legs', 'jaws'],
    },
    {
      formId: formId('gluelance'),
      name: 'Gluelance',
      stage: 3,
      from: formId('glueflow'),
      cls: 'm',
      scale: 1,
      types: ['poison', 'grass'],
      change:
        'rears up steeply on four long leaf-flanged legs: two big leaf wings raised in a V, a spined shoulder shield, big violet sickle mandibles under the beak, and both dripping forelegs raised high',
      anatomy: ['legs', 'jaws', 'wings'],
    },
  ],
  lookAlikeWatch: [
    'Danger list: a purple sludge blob. The body is a crimson bug with legs and a beak; violet is only the venom drip.',
    'Roster: mantids (Gaunstrike) raise forelegs too; this one has no folding blades, only resin-glob feet, a curved beak and a round drip-marked abdomen.',
    'Archetypes avoided: a red ladybird; a praying mantis.',
  ],
  nameNotes:
    'Slot sw-x2-09. Glue + drip (its resin drops); glue + lance (the stabbing beak). The stages share "Glue". The family id and the stage-1 name stay; the stage-2 name changed from Gluemire when the concept changed from a sundew cushion to a resin assassin bug.',
  alternates: ['Gluedrop', 'Gumlance'],
  lore: 'Scrub bees give the resin bushes a wide berth: a Gluedrip waits in the gum with its forelegs held up like a pair of sticky flowers.',
};
