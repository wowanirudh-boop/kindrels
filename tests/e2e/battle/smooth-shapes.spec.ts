/**
 * PERFBAL (integrator ruling 1): the game canvas has no multisampling (the overworld's frame
 * rate), so the battle's shapes are painted with Canvas 2D to keep their edges smooth. This
 * counts the blended pixels between the pads' edge colour and the ground or pad fill. Aliased
 * edges have few of them (479 at 1280 × 720 with Phaser Graphics and no multisampling), smooth
 * edges many (1805 here; 1823 with multisampling on).
 */
import { expect, test } from '@playwright/test';
import { openGame, pageErrors } from '../helpers';

const PAD_EDGE = [0x8a, 0x7e, 0x6e];
const GROUND = [0xd8, 0xcb, 0xab];
const PAD = [0xc4, 0xb4, 0x8d];

test('the field pads have antialiased edges', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop', 'pixel counts are calibrated at 1280 × 720');
  await openGame(page, `&${new URLSearchParams({ scene: 'battle-fixture', motion: 'minimal', speed: '0' })}`);
  await page.waitForFunction(() => window.__battle?.mode() === 'root');
  const png = (await page.screenshot()).toString('base64');
  const blended = await page.evaluate(
    async ({ png, segs }) => {
      const img = new Image();
      img.src = `data:image/png;base64,${png}`;
      await img.decode();
      const c = document.createElement('canvas');
      c.width = img.width;
      c.height = img.height;
      const ctx = c.getContext('2d') as CanvasRenderingContext2D;
      ctx.drawImage(img, 0, 0);
      const px = ctx.getImageData(0, 0, c.width, c.height).data;
      let n = 0;
      for (const seg of segs) {
        const p = seg[0] as number[];
        const q = seg[1] as number[];
        const d = [0, 1, 2].map((i) => (q[i] as number) - (p[i] as number));
        const l2 = d.reduce((s, x) => s + x * x, 0);
        for (let o = 0; o < px.length; o += 4) {
          let t = 0;
          for (let i = 0; i < 3; i++) t += ((px[o + i] as number) - (p[i] as number)) * (d[i] as number);
          t /= l2;
          if (t <= 0.12 || t >= 0.88) continue;
          let e = 0;
          for (let i = 0; i < 3; i++)
            e += ((px[o + i] as number) - ((p[i] as number) + t * (d[i] as number))) ** 2;
          if (e < 12) n++;
        }
      }
      return n;
    },
    {
      png,
      segs: [
        [PAD_EDGE, GROUND],
        [PAD_EDGE, PAD],
      ],
    },
  );
  expect(blended).toBeGreaterThan(1200);
  expect(pageErrors(page)).toEqual([]);
});
