/**
 * The World Arena (venue, plains): the stadium of the global championship, east of Heartwood.
 * Story hook: the championship venue.
 */
import { defineArea } from '../../../_lib';
import { FIRST_WILDS_LEGEND } from './legend';

export const AREA = defineArea({
  id: 'world-arena',
  regionId: 'first-wilds',
  kind: 'venue',
  name: 'World Arena',
  climate: 'plains',
  legend: FIRST_WILDS_LEGEND,
  ground: [
    '############################################',
    '#,,#,##,#,#,,,##,#,##,#,##,,,,###,,,#,,#####',
    '#,,,##,,,,,,,,,,#,,,,,,#,,,,#,,#,,,,,,,,#,##',
    '##,,,,,,,,,,,,,,,,,,,,TTT,,,,,,,,,,,,,,,,#,#',
    '#,,,,,,,,,,,,,,,,,,,,,,T,,,,,,,,,,,,,,,,,,,#',
    '#,#,,,,,,,,,,,,,,,BBBBBBBBBBBBBBBBBBBBBBBB##',
    '###,,,,,,,,,,,,,,,BBBBBBBBBBBBBBBBBBBBBBBB##',
    '##,,,,,,,,,,,,,,,,BBAAAAAAAAAAAAAAAAAAAABB##',
    '##,,,,,,,,,,,,,,,,BBAAAAAAAAAAAAAAAAAAAABB##',
    '#,,,,,,,,,,,,,,,,,BBAAAAAAAAAAAAAAAAAAAABB,#',
    '##,,,,,,,,,,,,,,,,BBAAAAAAAAAAAAAAAAAAAABB,#',
    '##,,,,,,,,,,,,,,,,BBAAAAAAAAAAAAAAAAAAAABB,#',
    '##,,,,,,,,,,,,,,,,BBAAAAAAAAAAAAAAAAAAAABB##',
    '#,,,,,,,,,,,,,,,,,BBAAAAAAAAAAAAAAAAAAAABB,#',
    '##,,,,,,,,,,,,,,,,BBAAAAAAAAAAAAAAAAAAAABB##',
    '#___________________AAAAAAAAAAAAAAAAAAAABB##',
    '#___________________AAAAAAAAAAAAAAAAAAAABB,#',
    '#___________________AAAAAAAAAAAAAAAAAAAABB,#',
    '##,,,,,,,,,,,,,,,,BBAAAAAAAAAAAAAAAAAAAABB,#',
    '#,,,,,,,,,,,,,,,,,BBAAAAAAAAAAAAAAAAAAAABB##',
    '##,,,,,,,,,,,,,,,,BBAAAAAAAAAAAAAAAAAAAABB##',
    '#,,,,,,,,,,,,,,,,,BBAAAAAAAAAAAAAAAAAAAABB,#',
    '##,,,,,,,,,,,,,,,,BBAAAAAAAAAAAAAAAAAAAABB##',
    '##,,,,,,,,,,,,,,,,BBBBBBBBBBBBBBBBBBBBBBBB##',
    '#,,,,,,,,,,,,,,,,,BBBBBBBBBBBBBBBBBBBBBBBB##',
    '#,,,,,,,,,,,,TTT,,,,,,,,,,,,,,,,,,,,,,,,,,##',
    '#,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,#',
    '#,,,,,,,,,,,,,,,#,,,,,#,,,,#,,,#,,,,,,,,,,,#',
    '#,##,,#,,,##,###,,###,#,####,#,##,,#,##,##,#',
    '############################################',
  ],
  seams: [{ edge: 'left', areaId: 'heartwood', offset: 0, range: [15, 18] }],
  objects: [
    {
      kind: 'sign',
      id: 'arena-sign',
      x: 16,
      y: 14,
      text: 'The World Arena. The final stage, open to those who have finished the five halls.',
    },
    { kind: 'npc', id: 'arena-marshal', x: 21, y: 14, facing: 'left' },
  ],
  spawn: { x: 2, y: 16, facing: 'right' },
});
