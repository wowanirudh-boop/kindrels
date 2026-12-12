import { familyId, formId } from '../../../src/contracts/ids';
import type { FamilyBrief } from '../../art/plans/types';

export const brief: FamilyBrief = {
  familyId: familyId('mindstomp'),
  version: 1,
  concept:
    'A long-legged savanna-edge raptor that stamps its prey; a crest of quill feathers like a scribe’s pens grows behind its head, their tips glowing with ink glyphs.',
  inspiration: [
    'secretary bird: a terrestrial raptor on very long legs with black feathered thighs, an orange bare face, a hooked beak and a crest of long quills; it kills snakes by stamping',
    'quill pens tucked behind a scribe’s ear and the glyph inscriptions on the ruin stelae',
  ],
  catalog: { kind: 'exclusive', home: 'canopy', regions: ['canopy'] },
  habitats: ['savanna at the forest edge', 'open ruin plazas'],
  plan: 'wader',
  motion: 'bobs as it strides; strikes with a stamping kick (Mindquill also flares its quill fan)',
  typeLogic:
    'Fighting: it hunts by kicking and stamping with powerful legs. Psychic: its quill crest is inked with glowing glyphs, as if it writes thoughts; it reads where prey will move.',
  palette: { base: '#A7A3C9', second: '#2A2433', accent: '#F08A3C', extra: '#D04FE0' },
  typeCueSlot: 'extra',
  shapeCues: {
    fighting: 'a raised stamping leg with a clawed foot; black-trousered muscular thighs',
    psychic: 'quill crest tips glowing with magenta ink-glyph diamonds',
  },
  hook: 'the crest of long black quill-pen feathers behind the head, tipped with glowing glyphs',
  anchors: [
    'lilac-grey body on very long legs with black feathered "trousers"',
    'orange bare face and a short hooked dark beak',
    'black quill crest with magenta glyph tips',
    'long black central tail feathers',
  ],
  eyes: 'keen raptor eyes with an amber iris, set in the orange face patch',
  stages: [
    {
      formId: formId('mindstomp'),
      name: 'Mindstomp',
      stage: 1,
      cls: 'm',
      scale: 1,
      types: ['fighting', 'psychic'],
      change:
        'base: a big-headed, upright juvenile raptor with black trousers, wrapped orange shanks, an orange face, a hooked beak, one leg cocked to stamp and a short crest of five glyph-tipped quills',
      anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
    },
    {
      formId: formId('mindstep'),
      name: 'Mindstride',
      stage: 2,
      from: formId('mindstomp'),
      cls: 'm',
      scale: 1,
      types: ['fighting', 'psychic'],
      change: 'A developing crest and the emerging markings of Mindquill',
      anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
    },
    {
      formId: formId('mindquill'),
      name: 'Mindquill',
      stage: 3,
      from: formId('mindstep'),
      cls: 'l',
      scale: 1,
      types: ['fighting', 'psychic'],
      change:
        'taller; pitches forward over a raised stamping kick with its wings mantled, and the quill crest opens into a full fan of long glyph-tipped quills',
      anatomy: ['beak', 'wings', 'legs', 'claws', 'tail'],
    },
  ],
  lookAlikeWatch: [
    'Nearest roster forms: Beaconbill (upright seabird) differs by its stilt legs and hooked beak; other P09 birds (a hummingbird line) are tiny and hovering.',
    'Archetypes avoided: a crested psychic heron with a long spear bill; a kicking fighting rooster with a red comb; a fire phoenix with a flame crest. This one is lilac-grey, black-trousered, with dark quill feathers, not flame or comb.',
  ],
  nameNotes: 'Mind + stomp (psychic and the stamping kick); mind + quill (the pen crest).',
  alternates: ['Glyphstride', 'Quillstamp'],
  lore: 'Ruin scribes copied the glyphs a Mindquill left in the dust after a hunt; some say the stelae are its notes.',
};
