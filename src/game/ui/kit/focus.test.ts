import { beforeEach, describe, expect, it } from 'vitest';
import { PAD } from '../../../platform/input/bindings';
import { WindowInput } from '../../../platform/input/service';
import { type FakeHost, fakeHost, fakePad } from '../../../platform/input/testHost';
import { type Dir, type Focusable, FocusManager, type Rect, type Scheduler, spatialNext } from './focus';

interface Fake extends Focusable {
  activated: number;
  ring: boolean;
}

function fake(id: string, x: number, y: number, w = 100, hgt = 44, hooks: Partial<Focusable> = {}): Fake {
  const f: Fake = {
    id,
    activated: 0,
    ring: false,
    rect: () => ({ x, y, w, h: hgt }),
    focus: (ring) => {
      f.ring = ring;
    },
    blur: () => {
      f.ring = false;
    },
    activate: () => {
      f.activated++;
    },
    ...hooks,
  };
  return f;
}

class ManualScheduler implements Scheduler {
  queue: Array<{ at: number; fn: () => void; dead: boolean }> = [];
  now = 0;
  after(ms: number, fn: () => void) {
    const job = { at: this.now + ms, fn, dead: false };
    this.queue.push(job);
    return () => {
      job.dead = true;
    };
  }
  advance(ms: number) {
    const end = this.now + ms;
    for (;;) {
      const next = this.queue.filter((j) => !j.dead && j.at <= end).sort((a, b) => a.at - b.at)[0];
      if (!next) break;
      next.dead = true;
      this.now = next.at;
      next.fn();
    }
    this.now = end;
  }
}

let host: FakeHost;
let input: WindowInput;
let sched: ManualScheduler;
let fm: FocusManager;
const tap = (code: string) => {
  host.key('keydown', code);
  host.key('keyup', code);
};

beforeEach(() => {
  host = fakeHost();
  input = new WindowInput(host);
  sched = new ManualScheduler();
  fm = new FocusManager(input, sched);
});

describe('spatialNext', () => {
  const r = (x: number, y: number): Rect => ({ x, y, w: 100, h: 40 });
  it('prefers the aligned neighbour, then the nearest', () => {
    const from = r(0, 0);
    const cands = [r(0, 200), r(0, 60), r(300, 60), r(120, 0)];
    expect(spatialNext(from, cands, 'down')).toBe(1);
    expect(spatialNext(from, cands, 'right')).toBe(3);
    expect(spatialNext(from, cands, 'up')).toBe(-1);
    expect(spatialNext(r(300, 60), cands, 'left')).toBe(1);
  });
});

/** Every focusable reachable from the start by pressing directions (a player exploring). */
function reachable(list: Fake[], press: (d: Dir) => void, focusOn: (id: string) => void): Set<string> {
  const seen = new Set<string>();
  const queue = [list[0]?.id as string];
  const layer = fm.topLayer();
  while (queue.length) {
    const id = queue.shift() as string;
    if (seen.has(id)) continue;
    seen.add(id);
    for (const d of ['up', 'down', 'left', 'right'] as const) {
      focusOn(id);
      press(d);
      const now = layer?.current();
      if (now && !seen.has(now)) queue.push(now);
    }
  }
  return seen;
}

describe('FocusManager', () => {
  // An irregular page: a header row, a two-column grid with a wide item, and a lone footer.
  const page = () => [
    fake('back', 0, 0, 44, 44),
    fake('title-action', 800, 0, 120, 44),
    fake('a', 0, 100, 300),
    fake('b', 320, 100, 300),
    fake('wide', 0, 160, 620),
    fake('c', 0, 220, 150),
    fake('d', 470, 230, 150),
    fake('footer', 900, 600, 80),
  ];

  it('keyboard arrows reach every control', () => {
    const list = page();
    fm.pushLayer({ name: 'page', list: () => list });
    const keys: Record<Dir, string> = {
      up: 'ArrowUp',
      down: 'ArrowDown',
      left: 'ArrowLeft',
      right: 'ArrowRight',
    };
    const seen = reachable(
      list,
      (d) => tap(keys[d]),
      (id) => fm.topLayer()?.focus(id),
    );
    expect([...seen].sort()).toEqual(list.map((f) => f.id).sort());
  });

  it('the gamepad D-pad reaches every control', () => {
    const list = page();
    const pad = fakePad();
    host.pads.push(pad);
    fm.pushLayer({ name: 'page', list: () => list });
    const btn: Record<Dir, number> = { up: PAD.up, down: PAD.down, left: PAD.left, right: PAD.right };
    const press = (d: Dir) => {
      (pad.buttons[btn[d]] as { pressed: boolean }).pressed = true;
      input.poll();
      (pad.buttons[btn[d]] as { pressed: boolean }).pressed = false;
      input.poll();
    };
    const seen = reachable(list, press, (id) => fm.topLayer()?.focus(id));
    expect(seen.size).toBe(list.length);
    expect(input.lastDevice()).toBe('gamepad');
  });

  it('moves spatially, shows the ring, activates on confirm', () => {
    const list = page();
    const layer = fm.pushLayer({ name: 'page', list: () => list, initial: 'a' });
    expect(list[2]?.ring).toBe(false);
    tap('ArrowRight');
    expect(layer.current()).toBe('b');
    expect(list[3]?.ring).toBe(true);
    tap('ArrowDown');
    expect(layer.current()).toBe('wide');
    tap('Enter');
    expect(list[4]?.activated).toBe(1);
  });

  it('a dialog layer takes the input and restores focus when it closes', () => {
    const list = page();
    const screen = fm.pushLayer({ name: 'page', list: () => list, initial: 'b' });
    let cancelled = 0;
    const ok = fake('ok', 0, 0);
    const dialog = fm.pushLayer({ name: 'dialog', list: () => [ok], onCancel: () => cancelled++ });
    tap('ArrowDown');
    tap('Enter');
    expect(ok.activated).toBe(1);
    expect(list.every((f) => f.activated === 0)).toBe(true);
    tap('Escape');
    expect(cancelled).toBe(1);
    dialog.pop();
    expect(fm.topLayer()).toBe(screen);
    tap('ArrowDown');
    expect(screen.current()).toBe('wide');
  });

  it('lets a control consume directions and tabs', () => {
    let value = 0;
    let tabs = 0;
    const slider = fake('slider', 0, 0, 200, 44, {
      nav: (d) => {
        if (d !== 'left' && d !== 'right') return false;
        value += d === 'right' ? 1 : -1;
        return true;
      },
    });
    const bar = fake('tabs', 0, 100, 200, 44, {
      tab: (d) => {
        tabs += d;
        return true;
      },
    });
    const layer = fm.pushLayer({ name: 'p', list: () => [slider, bar] });
    tap('ArrowRight');
    tap('ArrowRight');
    expect(value).toBe(2);
    expect(layer.current()).toBe('slider');
    tap('KeyE');
    tap('KeyE');
    tap('KeyQ');
    expect(tabs).toBe(1);
    tap('ArrowDown');
    expect(layer.current()).toBe('tabs');
  });

  it('repeats a held direction until it is released', () => {
    const list = Array.from({ length: 10 }, (_, i) => fake(`r${i}`, 0, i * 50));
    const layer = fm.pushLayer({ name: 'list', list: () => list });
    host.key('keydown', 'ArrowDown');
    expect(layer.current()).toBe('r1');
    sched.advance(379);
    expect(layer.current()).toBe('r1');
    sched.advance(1 + 110 * 2);
    expect(layer.current()).toBe('r4');
    host.key('keyup', 'ArrowDown');
    sched.advance(1000);
    expect(layer.current()).toBe('r4');
  });

  it('a pointer hides the ring', () => {
    const list = page();
    fm.pushLayer({ name: 'p', list: () => list });
    tap('ArrowDown');
    const cur = list.find((f) => f.ring);
    expect(cur).toBeDefined();
    fm.pointerUsed();
    expect(list.some((f) => f.ring)).toBe(false);
  });
});

describe('FIX-MENUS: predictable focus', () => {
  it('a wide control spanning the source is not "to the right" of it (Bag: item → Use, not tabs)', () => {
    const item = { x: 16, y: 255, w: 616, h: 58 };
    const tabBar = { x: 16, y: 170, w: 1248, h: 62 };
    const use = { x: 666, y: 467, w: 84, h: 58 };
    expect(spatialNext(item, [tabBar, use], 'right')).toBe(1);
    expect(spatialNext(use, [tabBar, item], 'left')).toBe(1);
    // Down from the tabs still reaches the list below them.
    expect(spatialNext(tabBar, [item, use], 'down')).toBe(0);
  });

  it('wrap: false stays put at an edge instead of wrapping to another control', () => {
    const list = [fake('log', 800, 0), fake('fight', 0, 100), fake('run', 200, 100)];
    const layer = fm.pushLayer({ name: 'battle', list: () => list, initial: 'fight', wrap: false });
    tap('ArrowLeft');
    expect(layer.current()).toBe('fight');
    expect(list[1]?.ring).toBe(true);
    tap('ArrowRight');
    expect(layer.current()).toBe('run');
  });

  it('without wrap: false, an edge still steps through reading order (every control reachable)', () => {
    const list = [fake('log', 800, 0), fake('fight', 0, 100)];
    const layer = fm.pushLayer({ name: 'p', list: () => list, initial: 'fight' });
    tap('ArrowLeft');
    expect(layer.current()).toBe('log');
  });

  it('ring: true shows the ring on the first control as the layer opens', () => {
    const list = [fake('a', 0, 0), fake('b', 0, 60)];
    fm.pushLayer({ name: 'menu', list: () => list, ring: true });
    expect(list[0]?.ring).toBe(true);
    const quiet = [fake('c', 0, 0)];
    fm.pushLayer({ name: 'sheet', list: () => quiet, ring: false });
    expect(quiet[0]?.ring).toBe(false);
  });
});

describe('FIX-MENUS: a layer decides its own focus when it is on top again', () => {
  it('onResume replaces the fallback to the first control', () => {
    const plate = fake('plate', 0, 0);
    const list = [plate, fake('fight', 0, 100)];
    let resumed = 0;
    const battle = fm.pushLayer({ name: 'battle', list: () => list, onResume: () => resumed++ });
    battle.note('');
    const sheet = fm.pushLayer({ name: 'sheet', list: () => [fake('x', 0, 0)] });
    sheet.pop();
    expect(resumed).toBe(1);
    expect(battle.current()).toBe('');
  });
});
