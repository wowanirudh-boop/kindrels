/**
 * Each line is said once around a battle (track BATTLE-INTRO; owner problem from the earlier
 * build: the pre-fight dialogue came back, word for word, when the battle screen opened).
 *
 * A real trainer battle (`&spot=trainer`) and a real hall battle (`&spot=hall`, the first hall's
 * master) in Tidewater, at every viewport. The world's boxes are read as the player sees them;
 * the battle's lines from its log. The trainer's pre-battle line shows once, in the world; the
 * battle opens with its own framing line ("<Title> <Name> wants to battle."), once; the world
 * never says that line; the line after the battle is said once, and never in the battle.
 */
import { expect, type Page, test } from '@playwright/test';
import { dismissMoments, fightToEnd, frames } from '../helpers';

const SLOW = { timeout: 30_000 };
const play = (page: Page) => page.evaluate(() => window.__kindrelsPlay?.state());

type Box = { speaker: string; text: string };
type Rec = { boxes: Box[]; battleAt: number };
declare global {
  interface Window {
    __introRec?: Rec;
  }
}

/** A sentence as compared: no case, curly quotes or closing punctuation. */
const key = (s: string) =>
  s
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[.!?…]+$/u, '')
    .toLowerCase();
const sentences = (t: string) => (t.match(/[^.!?…]+[.!?…]*/gu) ?? []).map((s) => s.trim()).filter(Boolean);

async function start(page: Page, spot: string): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`/?test=1&speed=0&seed=7&region=tidewater&spot=${spot}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && window.__kindrelsWorld?.state().drawn === true,
    null,
    SLOW,
  );
  await frames(page, 10);
  // Every world box as shown, once each, with its speaker; and how many came before the battle.
  await page.evaluate(() => {
    const rec: Rec = { boxes: [], battleAt: -1 };
    window.__introRec = rec;
    let cur: { el: Element; speaker: string; text: string } | null = null;
    const tick = () => {
      const el = document.querySelector('.kr-textbox__text');
      const text = el?.textContent ?? '';
      const speaker = document.querySelector('.kr-textbox__speaker')?.textContent ?? '';
      if (cur && (!el || el !== cur.el || !text.startsWith(cur.text))) {
        rec.boxes.push({ speaker: cur.speaker, text: cur.text.trim() });
        cur = null;
      }
      if (el && text) cur = { el, speaker, text };
      if (rec.battleAt < 0 && window.__kindrelsPlay?.state().inBattle) rec.battleAt = rec.boxes.length;
      requestAnimationFrame(tick);
    };
    tick();
  });
  return errors;
}

/** Talks to the trainer faced and presses on through its lines until the battle starts. */
async function talkIntoBattle(page: Page): Promise<void> {
  for (let i = 0; i < 100; i++) {
    const s = await play(page);
    if (s?.inBattle) return;
    const box = await page.locator('.kr-textbox').count();
    if (box || !s?.busy) await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  throw new Error('no battle started');
}

/** After the battle: presses through the world's lines until nothing runs for a while. */
async function talkOut(page: Page): Promise<void> {
  let quiet = 0;
  for (let i = 0; i < 200 && quiet < 8; i++) {
    const s = await play(page);
    if (await dismissMoments(page)) continue;
    const box = await page.locator('.kr-textbox').count();
    if (box) {
      quiet = 0;
      await page.keyboard.press('Enter');
    } else quiet = s?.busy || s?.inBattle ? 0 : quiet + 1;
    await page.waitForTimeout(150);
  }
  await frames(page, 4);
}

async function battleOnce(page: Page, spot: 'trainer' | 'hall') {
  const errors = await start(page, spot);
  const info = await page.evaluate(() => window.__kindrelsTestStart);
  expect(info?.[spot]?.trainerId, `a ${spot} spot in Tidewater`).toBeTruthy();
  await talkIntoBattle(page);
  await page.locator('.kb-commands [data-opt]').first().waitFor(SLOW);
  const opening = await page.evaluate(() => window.__kindrelsPlay?.battleLog() ?? []);
  await fightToEnd(page);
  await talkOut(page);
  const log = await page.evaluate(() => window.__kindrelsPlay?.battleLog() ?? []);
  const rec = (await page.evaluate(() => window.__introRec)) as Rec;
  return {
    errors,
    log,
    opening,
    before: rec.boxes.slice(0, rec.battleAt),
    after: rec.boxes.slice(rec.battleAt),
  };
}

/** The checks both battles share; `pre` is the trainer's own pre-battle box. */
function checkOnce(r: Awaited<ReturnType<typeof battleOnce>>, pre: Box) {
  const framing = `${pre.speaker} wants to battle.`;
  // The battle opens with its own framing line, once.
  expect(r.opening[0]).toBe(framing);
  expect(r.log.filter((l) => l === framing)).toHaveLength(1);
  // The trainer's line is said once, in the world, and never in the battle.
  const all = [...r.before, ...r.after];
  expect(all.filter((b) => b.text === pre.text)).toHaveLength(1);
  const battleKeys = new Set(r.log.map(key));
  for (const s of sentences(pre.text)) expect(battleKeys.has(key(s)), s).toBe(false);
  // The world never says the battle's framing line.
  for (const b of all) expect(b.text.includes('wants to battle')).toBe(false);
  // After the battle: each box once, and none of it is a line the battle said.
  const seen = new Set<string>();
  for (const b of all) {
    expect(seen.has(`${b.speaker}|${b.text}`), `said twice: ${b.text}`).toBe(false);
    seen.add(`${b.speaker}|${b.text}`);
  }
  for (const b of r.after) for (const s of sentences(b.text)) expect(battleKeys.has(key(s)), s).toBe(false);
  expect(r.after.length).toBeGreaterThan(0);
  expect(r.errors).toEqual([]);
}

test('a trainer battle: the challenge is said once, and the battle frames it', async ({ page }) => {
  test.setTimeout(180_000);
  const r = await battleOnce(page, 'trainer');
  const target = r.opening[0]?.replace(/ wants to battle\.$/, '') ?? '';
  const pre = [...r.before].reverse().find((b) => b.speaker === target);
  expect(pre, JSON.stringify({ before: r.before, opening: r.opening })).toBeTruthy();
  if (!pre) return;
  // One challenge beat: the trainer's own line, without the generic "Hey, you! Let’s battle!".
  expect(pre.text).not.toContain('Let’s battle!');
  expect(r.before.filter((b) => b.speaker === target)).toHaveLength(1);
  checkOnce(r, pre);
});

test('a hall battle: the hall master’s line is said once, and the battle frames it', async ({ page }) => {
  test.setTimeout(180_000);
  const r = await battleOnce(page, 'hall');
  const target = r.opening[0]?.replace(/ wants to battle\.$/, '') ?? '';
  const pre = [...r.before].reverse().find((b) => b.speaker === target);
  expect(pre, JSON.stringify({ before: r.before, opening: r.opening })).toBeTruthy();
  if (!pre) return;
  checkOnce(r, pre);
});
