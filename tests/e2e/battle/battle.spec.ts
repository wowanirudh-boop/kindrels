// Browser checks for the battle view (T17, UI-2), at all three viewports, on
// `?scene=battle-fixture` (a fixture battle against the Greedy agent):
// - a battle plays to the end in singles and doubles with no page errors;
// - every art fixture, staged in singles and doubles, stays clear of plates, strips and panel
//   and is at least 28 dp tall;
// - a plate with 7 badges shows 4 and "+3", inside the plate;
// - a trainer battle opens with the trainer's bust (rank cape for a hall master), on screen and
//   clear of the panel, gone by the first command; a pair and a partner get one each; wild: none;
// - a doubles turn is built, edited and committed with the keyboard, the gamepad and touch alone;
// - a Move the lead cannot afford shows why;
// - motion "minimal" runs no tweens or clips.
import { expect, type Page, test } from '@playwright/test';
import { frames, openGame, pageErrors } from '../helpers';

const ART_FIXTURES = [
  'brimbub',
  'kiteray',
  'grovescarab',
  'mangrovern',
  'spirewhal',
  'vaultmanta',
  'stub-wide',
  'stub-tall',
  'stub-xl-big',
  'stub-colossal',
];
const SPRITE_MIN_DP = 28;

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Geometry {
  k: number;
  sprites: { side: number; slot: number; formId: string; rect: Rect; heightDp: number }[];
  plates: Rect[];
  strips: Rect[];
  panel: Rect;
}

const battle = (o: Record<string, string> = {}) =>
  `&${new URLSearchParams({ scene: 'battle-fixture', motion: 'minimal', speed: '0', ...o })}`;

async function openBattle(page: Page, o: Record<string, string> = {}): Promise<void> {
  await openGame(page, battle(o));
  await waitMode(page, ['root', 'replace', 'end']);
}

const mode = (page: Page) => page.evaluate(() => window.__battle?.mode() ?? 'none');

async function waitMode(page: Page, modes: string[]): Promise<void> {
  await page.waitForFunction((m) => m.includes(window.__battle?.mode() ?? 'none'), modes);
}

const overlaps = (a: Rect, b: Rect) =>
  a.x < b.x + b.w - 0.5 && b.x < a.x + a.w - 0.5 && a.y < b.y + b.h - 0.5 && b.y < a.y + a.h - 0.5;

const focusedOpt = (page: Page) =>
  page.evaluate(() => (document.activeElement as HTMLElement | null)?.dataset.opt ?? null);

/** Moves focus to the option `opt` with direction presses, judging the way by position. */
async function focusOpt(
  page: Page,
  opt: string,
  press: (dir: 'up' | 'down' | 'left' | 'right') => Promise<void>,
) {
  for (let i = 0; i < 16; i++) {
    const where = await page.evaluate((id) => {
      const a = document.activeElement as HTMLElement | null;
      const t = document.querySelector<HTMLElement>(`.kb-commands [data-opt="${id}"]`);
      if (!t) return 'missing';
      if (a === t) return 'here';
      if (!a) return 'down';
      const ar = a.getBoundingClientRect();
      const tr = t.getBoundingClientRect();
      const dy = tr.top + tr.height / 2 - (ar.top + ar.height / 2);
      const dx = tr.left + tr.width / 2 - (ar.left + ar.width / 2);
      if (Math.abs(dy) > Math.min(ar.height, tr.height) / 2) return dy > 0 ? 'down' : 'up';
      return dx > 0 ? 'right' : 'left';
    }, opt);
    if (where === 'here') return;
    if (where === 'missing') throw new Error(`no option ${opt}`);
    await press(where);
  }
  throw new Error(`could not reach ${opt}; focused ${await focusedOpt(page)}`);
}

/** The first and last enabled options of a kind in the current list. */
const enabledOpts = (page: Page, prefix: string) =>
  page.evaluate(
    (p) =>
      [...document.querySelectorAll<HTMLElement>('.kb-commands [data-opt]')]
        .filter((e) => e.dataset.opt?.startsWith(p) && e.getAttribute('aria-disabled') !== 'true')
        .map((e) => e.dataset.opt as string),
    prefix,
  );

test.describe('battle view', () => {
  for (const format of ['singles', 'doubles']) {
    test(`plays a ${format} fixture battle to the end with no page errors`, async ({ page }) => {
      test.setTimeout(120_000);
      await openBattle(page, { format });
      for (let i = 0; i < 600 && (await mode(page)) !== 'end'; i++) {
        await page.keyboard.press('Enter');
        await page.waitForTimeout(10);
      }
      await waitMode(page, ['end']);
      expect(await page.evaluate(() => window.__battle?.ended())).toBe(true);
      expect(await page.evaluate(() => window.__battle?.eventsPlayed())).toBeGreaterThan(5);
      // "Play again" starts the next battle.
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => window.__battle?.mode() === 'root' && !window.__battle.ended());
      expect(pageErrors(page)).toEqual([]);
    });

    test(`stages every art fixture clear of the HUD in ${format}`, async ({ page }) => {
      await openBattle(page, { format });
      const n = format === 'doubles' ? 2 : 1;
      for (let i = 0; i < ART_FIXTURES.length; i++) {
        const pick = (j: number) => ART_FIXTURES[(i + j) % ART_FIXTURES.length] as string;
        const foe = Array.from({ length: n }, (_, j) => pick(j));
        const player = Array.from({ length: n }, (_, j) => pick(j + 5));
        const g = (await page.evaluate(([f, p]) => window.__battle?.stage(f, p), [
          foe,
          player,
        ] as const)) as Geometry;
        const hud = [...g.plates, ...g.strips, g.panel];
        expect(g.sprites.length).toBe(n * 2);
        for (const s of g.sprites) {
          expect(s.heightDp, s.formId).toBeGreaterThanOrEqual(SPRITE_MIN_DP - 1e-6);
          expect(s.rect.h / g.k, s.formId).toBeGreaterThanOrEqual(SPRITE_MIN_DP - 0.5);
          for (const r of hud) expect(overlaps(s.rect, r), `${s.formId} vs HUD`).toBe(false);
        }
      }
      expect(pageErrors(page)).toEqual([]);
    });
  }

  test('a plate with 7 badges shows 4 and "+3" inside the plate', async ({ page }) => {
    await openBattle(page);
    const r = await page.evaluate(() => window.__battle?.badges(7));
    expect(r).toEqual({ shown: 4, more: '+3', inside: true });
  });

  test('a trainer battle opens with the trainer bust, rank cape included; a wild one shows none', async ({
    page,
  }) => {
    // At normal speed the bust is on the field during the intro, clear of the panel and on screen.
    await openGame(page, battle({ motion: 'full', speed: '1', trainers: 'starwell-canyonmouth-master' }));
    await page.waitForFunction(() => window.__battle?.portraits().some((p) => p.visible));
    const shown = await page.evaluate(() => ({
      p: window.__battle?.portraits() ?? [],
      g: window.__battle?.geometry() as Geometry,
      w: innerWidth,
      h: innerHeight,
    }));
    expect(shown.p).toHaveLength(1);
    const bust = shown.p[0] as { trainerId: string; side: number; rank: string | null; rect: Rect };
    expect(bust).toMatchObject({ trainerId: 'starwell-canyonmouth-master', side: 1, rank: 'master' });
    expect(bust.rect.x).toBeGreaterThanOrEqual(0);
    expect(bust.rect.y).toBeGreaterThanOrEqual(0);
    expect(bust.rect.x + bust.rect.w).toBeLessThanOrEqual(shown.w + 0.5);
    expect(bust.rect.y + bust.rect.h).toBeLessThanOrEqual(shown.h + 0.5);
    expect(overlaps(bust.rect, shown.g.panel)).toBe(false);
    // It leaves as the trainer's Kindrel is sent out, before the first command.
    await waitMode(page, ['root']);
    expect(await page.evaluate(() => window.__battle?.portraits().map((p) => [p.shown, p.visible]))).toEqual([
      [true, false],
    ]);
    expect(pageErrors(page)).toEqual([]);

    await openBattle(page, { kind: 'wild' });
    expect(await page.evaluate(() => window.__battle?.portraits())).toEqual([]);
  });

  test('a doubles battle against a pair, with a partner, portrays all three', async ({ page }) => {
    await openBattle(page, {
      format: 'doubles',
      trainers: 'fixture-rival,starwell-council-mirage',
      ally: 'cassia',
    });
    const p = await page.evaluate(() => window.__battle?.portraits() ?? []);
    expect(p.map((b) => [b.trainerId, b.side, b.rank, b.shown, b.visible])).toEqual([
      ['fixture-rival', 1, null, true, false],
      ['starwell-council-mirage', 1, 'council', true, false],
      ['cassia', 0, null, true, false],
    ]);
  });

  test('a Move the lead cannot afford is disabled and says why', async ({ page }) => {
    await openBattle(page, { stamina: '0' });
    await page.locator('.kb-commands [data-opt="fight"]').click();
    const moves = page.locator('.kb-commands [data-opt^="move:"]');
    await expect(moves.first()).toBeVisible();
    const disabled = page.locator('.kb-commands [data-opt^="move:"][aria-disabled="true"]');
    expect(await disabled.count()).toBeGreaterThan(0);
    await expect(disabled.first().locator('.kr-reason')).toHaveText(/^Needs \d+ stamina$/);
    // Pressing it does nothing.
    await disabled.first().click({ force: true });
    expect(await mode(page)).toBe('list');
  });

  test('a damaging Move shows its power, a tagged hint, and a number over the target (UX1)', async ({
    page,
  }) => {
    // Speed 2 so the effects run (speed 0 skips them); hints always, so every matchup is tagged.
    await openBattle(page, { speed: '2', hints: 'always', motion: 'full' });
    await page.evaluate(() => {
      const w = window as Window & { __pops?: string[] };
      w.__pops = [];
      new MutationObserver((list) => {
        for (const m of list)
          for (const n of m.addedNodes)
            if (n instanceof HTMLElement && n.matches('.kb-pop, .kb-callout')) w.__pops?.push(n.className);
      }).observe(document.body, { subtree: true, childList: true });
    });
    await page.locator('.kb-commands [data-opt="fight"]').click();
    await expect(page.locator('.kb-commands .kb-opt__power').first()).toBeVisible();
    // Every hint names its outcome in a class as well as in text and shape.
    for (const el of await page.locator('.kb-commands .kb-opt__hint').all())
      await expect(el).toHaveClass(/kb-opt__hint--(strong|weak|none)/);
    await page.locator('.kb-commands [data-opt^="move:"]:not([aria-disabled="true"])').first().click();
    await page.waitForFunction(
      () => ((window as Window & { __pops?: string[] }).__pops ?? []).some((c) => c.includes('kb-pop')),
      null,
      { timeout: 20_000 },
    );
    await waitMode(page, ['root', 'replace', 'end']);
    expect(pageErrors(page)).toEqual([]);
  });

  // PERFBAL (speedrun-g): in doubles the move cards had no Strong / Weak tags, so each move
  // cost a trip to the target screen. Every damaging card is now tagged against both foes.
  test('in doubles every damaging Move card carries a tag against the foes', async ({ page }) => {
    await openBattle(page, { format: 'doubles', hints: 'always' });
    await page.locator('.kb-commands [data-opt="fight"]').click();
    await waitMode(page, ['list']);
    const damaging = page.locator('.kb-commands [data-opt^="move:"]', { hasText: /Power \d+/ });
    expect(await damaging.count()).toBeGreaterThan(0);
    for (const card of await damaging.all()) {
      const tag = card.locator('.kb-opt__hint');
      await expect(tag).toHaveCount(1);
      await expect(tag).toHaveClass(/kb-opt__hint--(strong|weak|none|even)/);
      await expect(tag).toHaveText(/(Strong|Weak|Even|No effect)/);
    }
    expect(pageErrors(page)).toEqual([]);
  });

  test('motion "minimal" runs no tweens', async ({ page }) => {
    await openBattle(page, { motion: 'minimal', speed: '0' });
    // Play one turn by Confirm alone: press until the turn is over (back at the command root, a
    // replacement prompt, or the end). Six blind presses raced the view on slow CI runners.
    const done = ['root', 'replace', 'end'];
    await page.keyboard.press('Enter');
    for (let i = 0; i < 40; i++) {
      await page.waitForTimeout(100);
      const m = await mode(page);
      if (i >= 5 && done.includes(m)) break;
      await page.keyboard.press('Enter');
    }
    await waitMode(page, done);
    expect(await page.evaluate(() => window.__battle?.eventsPlayed())).toBeGreaterThan(0);
    expect(await page.evaluate(() => window.__battle?.effects())).toBe(0);
    const transitions = await page.evaluate(
      () =>
        [...document.querySelectorAll('.kb-frame *')].filter((e) =>
          getComputedStyle(e)
            .transitionDuration.split(',')
            .some((d) => Number.parseFloat(d) > 0),
        ).length,
    );
    expect(transitions).toBe(0);
  });
});

// ---- a doubles turn by one input alone ---------------------------------------------------------

type Dir = 'up' | 'down' | 'left' | 'right';
interface Driver {
  press(dir: Dir): Promise<void>;
  confirm(): Promise<void>;
  cancel(): Promise<void>;
  /** Activates an option: by focus and Confirm, or by tapping it. */
  choose(opt: string): Promise<void>;
}

async function playDoublesTurn(page: Page, d: Driver): Promise<void> {
  await openBattle(page, { format: 'doubles' });
  expect(await mode(page)).toBe('root');
  const pickMove = async (which: 'first' | 'last') => {
    await d.choose('fight');
    await waitMode(page, ['list']);
    const moves = await enabledOpts(page, 'move:');
    const m = (which === 'first' ? moves[0] : moves.at(-1)) as string;
    await d.choose(m);
    if ((await mode(page)) === 'target') {
      const targets = await enabledOpts(page, 'target:');
      await d.choose((which === 'first' ? targets[0] : targets.at(-1)) as string);
    }
    return m;
  };
  // Slot A, then slot B.
  await pickMove('first');
  await waitMode(page, ['root']);
  // Cancel from slot B goes back to slot A; Confirm-path forward again.
  await d.cancel();
  await waitMode(page, ['root']);
  expect(await page.locator('.kb-ticker__text').textContent()).toMatch(/^A:/);
  await pickMove('first');
  await waitMode(page, ['root']);
  const moveB = await pickMove('first');
  await waitMode(page, ['summary']);
  // Edit slot A from the summary.
  await d.choose('entry:0');
  await waitMode(page, ['root']);
  const moveA = await pickMove('last');
  await waitMode(page, ['summary']);
  await d.choose('commit');
  await page.waitForFunction(() => window.__battle?.lastCommand() != null);
  const cmd = (await page.evaluate(() => window.__battle?.lastCommand())) as {
    actions: { kind: string; slot: number; moveId?: string }[];
  };
  expect(cmd.actions.map((a) => a.slot)).toEqual([0, 1]);
  expect(`move:${cmd.actions[0]?.moveId}`).toBe(moveA);
  expect(`move:${cmd.actions[1]?.moveId}`).toBe(moveB);
  // The engine took it: the turn plays and the next prompt comes.
  await waitMode(page, ['root', 'replace', 'end']);
  expect(await page.evaluate(() => window.__battle?.eventsPlayed())).toBeGreaterThan(2);
  expect(pageErrors(page)).toEqual([]);
}

const KEYS = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight' } as const;
const PAD = { up: 12, down: 13, left: 14, right: 15, a: 0, b: 1 } as const;

test.describe('doubles turn by one input', () => {
  // Each test plays whole doubles turns through one device; on a loaded CI runner this can pass 60 s.
  test.slow();
  test('keyboard alone', async ({ page }) => {
    const d: Driver = {
      press: (dir) => page.keyboard.press(KEYS[dir]),
      confirm: () => page.keyboard.press('Enter'),
      cancel: () => page.keyboard.press('Escape'),
      choose: async (opt) => {
        await focusOpt(page, opt, d.press);
        await d.confirm();
      },
    };
    await playDoublesTurn(page, d);
  });

  test('gamepad alone', async ({ page }) => {
    await page.addInitScript(() => {
      const pad = {
        index: 0,
        id: 'test pad',
        connected: true,
        mapping: 'standard',
        axes: [0, 0, 0, 0],
        buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })),
      };
      (window as unknown as { __pad: typeof pad }).__pad = pad;
      navigator.getGamepads = () => [pad] as unknown as (Gamepad | null)[];
    });
    // Hold until the page reacts (focus or mode changes), but release well before the
    // focus manager's auto-repeat delay (380 ms) so one press never moves twice on a slow runner.
    const padPress = async (button: number) => {
      await page.evaluate(
        (b) =>
          new Promise<void>((resolve) => {
            const w = window as unknown as { __pad: { buttons: { pressed: boolean; value: number }[] } };
            const btn = w.__pad.buttons[b] as { pressed: boolean; value: number };
            const snap = () =>
              `${(document.activeElement as HTMLElement | null)?.dataset.opt ?? ''}|${
                document.querySelector('.kb-commands')?.getAttribute('data-mode') ?? ''
              }|${document.querySelector('.kb-ticker__text')?.textContent ?? ''}`;
            const before = snap();
            const t0 = performance.now();
            let n = 0;
            btn.pressed = true;
            btn.value = 1;
            const tick = () => {
              n++;
              if ((n >= 2 && snap() !== before) || performance.now() - t0 > 250) {
                btn.pressed = false;
                btn.value = 0;
                resolve();
                return;
              }
              requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
          }),
        button,
      );
      await frames(page, 3);
    };
    const d: Driver = {
      press: (dir) => padPress(PAD[dir]),
      confirm: () => padPress(PAD.a),
      cancel: () => padPress(PAD.b),
      choose: async (opt) => {
        await focusOpt(page, opt, d.press);
        await d.confirm();
      },
    };
    await playDoublesTurn(page, d);
  });

  test.describe('touch', () => {
    test.use({ hasTouch: true });
    test('touch alone', async ({ page }) => {
      const tapBack = async () => {
        await page.locator('.kb-commands [data-opt="back"]').tap();
      };
      const d: Driver = {
        press: async () => {},
        confirm: async () => {},
        cancel: tapBack,
        choose: (opt) => page.locator(`.kb-commands [data-opt="${opt}"]`).tap(),
      };
      await playDoublesTurn(page, d);
    });
  });
});
