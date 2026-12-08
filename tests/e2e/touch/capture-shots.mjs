// Captures the touch-controls review shots (track TOUCH1): a dialogue, a choice, the pause menu,
// a battle and the world, on a Pixel 7 in portrait and landscape. Not a test: run it against
// `npx vite preview --port 4173` of `npm run build:e2e`, with an output prefix:
//   node tests/e2e/touch/capture-shots.mjs planning/touch1/after
import { chromium, devices } from 'playwright';

const BASE = process.env.BASE ?? 'http://localhost:4173';
const prefix = process.argv[2] ?? 'shots';
const SLOW = { timeout: 30_000 };

async function newGame(page, query) {
  await page.goto(`${BASE}/?test=1&speed=0${query}`);
  await page.locator('[data-title="new"]').click(SLOW);
  await page.waitForFunction(
    () => !!window.__kindrelsPlay && !!window.__kindrelsWorld?.state().areaId,
    null,
    SLOW,
  );
  await page.waitForTimeout(500);
}

async function shoot(page, name) {
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${prefix}-${name}.png` });
  console.log(`${prefix}-${name}.png`);
}

const browser = await chromium.launch();
for (const [tag, dev] of [
  ['portrait', devices['Pixel 7']],
  ['landscape', devices['Pixel 7 landscape']],
]) {
  // A fresh context per scene, so no save from the last one changes the title.
  let ctx = await browser.newContext({ ...dev });
  let page = await ctx.newPage();
  const fresh = async () => {
    await ctx.close();
    ctx = await browser.newContext({ ...dev });
    page = await ctx.newPage();
  };
  // Chapter 0: the first lines, then the first choice.
  await newGame(page, '&seed=1&start=campus,33,11&book=1');
  await page.locator('.kr-textbox').waitFor(SLOW);
  await shoot(page, `${tag}-dialogue`);
  for (let i = 0; i < 40 && !(await page.locator('.kr-textbox__choices button').count()); i++) {
    if (await page.locator('.kr-textbox').count()) await page.keyboard.press('Enter');
    await page.waitForTimeout(150);
  }
  await shoot(page, `${tag}-choices`);
  // The world and the pause menu, with a partner.
  await fresh();
  await newGame(page, '&seed=5&start=campus,16,16&partner=puffwick');
  await shoot(page, `${tag}-world`);
  await page.keyboard.press('KeyM');
  await page.locator('[data-slice="party"]').waitFor(SLOW);
  await shoot(page, `${tag}-menu`);
  // A wild battle in the flats' saltgrass.
  await fresh();
  await newGame(page, '&seed=3&start=glasswater-flats,33,19&partner=puffwick');
  let dir = 'ArrowRight';
  for (let i = 0; i < 150 && !(await page.evaluate(() => window.__kindrelsPlay?.state().inBattle)); i++) {
    await page.keyboard.down(dir);
    await page.waitForTimeout(300);
    await page.keyboard.up(dir);
    const x = await page.evaluate(() => Number(window.__kindrelsWorld?.state().x ?? 0));
    if (x >= 40) dir = 'ArrowLeft';
    if (x <= 30) dir = 'ArrowRight';
  }
  await page.locator('.kb-commands [data-opt="fight"]').waitFor(SLOW);
  await shoot(page, `${tag}-battle`);
  await ctx.close();
}
await browser.close();
