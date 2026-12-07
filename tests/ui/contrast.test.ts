// UI-6 contrast matrix (track T26, ui-ux §3.7): every text and background pair the kit and the
// screens draw from the colour tokens reaches 4.5:1. The kit's own token check
// (src/game/ui/kit/tokens.test.ts) and the region-accent check (src/game/ui/screens/screens.test.ts)
// cover the basic pairs; this file adds the pairs the screens' style sheets use, per region.
// The browser check (tests/e2e/screens/qa.spec.ts) measures the rendered text as well.
import { describe, expect, it } from 'vitest';
import { TYPE_IDS } from '../../src/contracts/ids';
import { contrast } from '../../src/game/ui/kit/color';
import { COLOR, HUB_ACCENT, regionAccent, regionAccentIds } from '../../src/game/ui/kit/tokens';
import { TYPE_STYLES } from '../../src/game/ui/types';

const AA = 4.5;
type Pair = [label: string, fg: string, bg: string];

const check = ([label, fg, bg]: Pair) =>
  expect(contrast(fg, bg), `${label}: ${fg} on ${bg}`).toBeGreaterThanOrEqual(AA);

describe('ink and paper', () => {
  const surfaces: [string, string][] = [
    ['paper', COLOR.paper],
    ['card', COLOR.card],
    ['paper-deep', COLOR.paperDeep],
  ];
  const pairs: Pair[] = [
    ...surfaces.map(([n, bg]): Pair => [`ink on ${n}`, COLOR.ink, bg]),
    // Secondary text: reasons, counts, locked talents, unusable moves (on paper-deep).
    ...surfaces.map(([n, bg]): Pair => [`ink-soft on ${n}`, COLOR.inkSoft, bg]),
    // Warnings (.kr-warn).
    ['danger on paper', COLOR.danger, COLOR.paper],
    ['danger on card', COLOR.danger, COLOR.card],
    // The catalog's "caught" mark.
    ['expertise on paper', COLOR.expertise, COLOR.paper],
    ['expertise on card', COLOR.expertise, COLOR.card],
    // Chosen segments, toasts, fainted badges.
    ['paper on ink', COLOR.paper, COLOR.ink],
    // Danger buttons.
    ['light on danger', COLOR.light, COLOR.danger],
    ['accent-ink on the default accent', COLOR.accentInk, COLOR.accent],
  ];
  it.each(pairs)('%s', (...p) => check(p));
});

describe('region accents', () => {
  const regions = ['hub', ...regionAccentIds()];

  it.each(regions)('%s: accent ink on the accent (primary buttons, owned talents)', (id) => {
    const a = regionAccent(id);
    check([`${id} accent-ink on accent`, a.accentInk, a.accent]);
  });

  it.each(regions)('%s: the accent as text on paper and card (slot numbers, steps, HUD label)', (id) => {
    const a = regionAccent(id);
    check([`${id} accent on paper`, a.accent, COLOR.paper]);
    check([`${id} accent on card`, a.accent, COLOR.card]);
  });

  it('the hub uses the neutral accent', () => {
    expect(regionAccent('hub')).toEqual(HUB_ACCENT);
  });
});

describe('type chips', () => {
  it.each(TYPE_IDS)('%s: chip text on the chip colour', (t) => {
    const s = TYPE_STYLES[t];
    check([`${t} chip`, s.ink, s.color]);
  });
});

describe('known failures (reported to the owner, ui-ux UI-6)', () => {
  // The team card's "EP" ready dot (.kr-ready-dot) draws light text on the EP colour. When the
  // colour or the ink changes so that this passes, this case fails: move the pair up into the
  // "ink and paper" list.
  it.fails('light on ep (.kr-ready-dot) is 3.74:1', () => check(['light on ep', COLOR.light, COLOR.ep]));
});
