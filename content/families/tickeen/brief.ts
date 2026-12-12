import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('tickeen'),
  version: 2,
  concept:
    'A clock-tower magpie that seems to know what comes next: it sees itself in a mirror, counts the hours by the bells and chatters an alarm a few ticks before danger arrives; its long wedge tail shimmers violet.',
  inspiration: [
    'the magpie: black-and-white plumage, a long graduated wedge tail and wings with a blue-violet and green iridescent sheen; one of the few animals that recognises itself in a mirror',
    'counting-magpie folk rhymes that read the future from how many birds you see',
    'clock-tower bells and the tick of a clock counting down to the next moment',
  ],
  catalog: { kind: 'shared', home: 'iron-capital', tier: 2, regions: ['canopy', 'iron-capital'] },
  habitats: ['clock towers and chimney tops', 'canopy lookout branches'],
  plan: 'avian',
  motion: 'bob idle with a tail flick; swoop attack (a quick diving peck)',
  typeLogic:
    'Psychic: a bird that knows itself and the next moment, shown by its violet-sheened wedge tail and wing feathers, violet irises and round white shoulder patches; it holds still and symmetric on watch. Normal: a plain everyday town bird in black and white.',
  palette: { base: '#2E2B45', second: '#F4F2F6', accent: '#9A6AD0', extra: '#3FA39A' },
  typeCueSlot: 'accent',
  shapeCues: {
    psychic: 'violet sheen on the tail and wing feathers, violet irises and round white shoulder patches',
    normal: 'a plain round bird body in black and white with a short stout beak',
  },
  hook: 'a graduated wedge tail of black feathers with violet sheen vanes and teal tips; stubby at stage 1, longer than the body at stage 2',
  anchors: [
    'blue-black head, back and breast with a white belly patch',
    'a round white shoulder patch on the folded wing, violet-sheened primaries',
    'a stout black beak and violet irises',
  ],
  eyes: 'round on the fledgling, keen on the adult; two, violet irises in a black head',
  stages: [
    {
      formId: formId('tickeen'),
      name: 'Tickeen',
      stage: 1,
      cls: 's',
      scale: 1,
      types: ['psychic', 'normal'],
      change:
        'base: a round, fluffy fledgling with a big head, a downy crown tuft, a short stout beak and a stubby wedge tail',
      anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
    },
    {
      formId: formId('tickcry'),
      name: 'Tickcry',
      stage: 2,
      from: formId('tickeen'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'normal'],
      change: 'A developing crest and the emerging markings of Ticksentry',
      anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
    },
    {
      formId: formId('ticksentry'),
      name: 'Ticksentry',
      stage: 3,
      from: formId('tickcry'),
      cls: 'm',
      scale: 1,
      types: ['psychic', 'normal'],
      change:
        'a tall, lean adult standing upright on long legs with a long beak; the wedge tail grows longer than the body and is cocked up behind it; adds white primary flashes on the folded wing',
      anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Roster: Twillow (a chimney swift of the same city) is small, sooty and fork-tailed with no white; Nightgape is a round mottled night bird with a huge gape. Tickeen is black and white with a long violet wedge tail.',
    'Archetypes avoided: a common grey-brown town pigeon; a dark crow with a hat-like crest; a black-and-white penguin. No crest, no hat-like cap, no grey.',
    'No headgear or held items: the sentry read is posture and the tail.',
  ],
  nameNotes:
    'Tick (a clock tick; a moment ahead) + keen; tick + sentry (magpies call the alarm for the whole street). Shared "Tick-" root. Kept from version 1: the clock-tower seer still fits.',
  alternates: ['Tellpie', 'Tellaugur'],
  lore: 'A Ticksentry on the clock tower starts its alarm chatter a full minute before the first gust of a storm.',
};
