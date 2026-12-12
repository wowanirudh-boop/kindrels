import { strict as assert } from 'node:assert';
import { mf, identity } from './fixture.mjs';
import { chromium } from '@playwright/test';
import { preview } from 'vite';
const server = await preview({ preview: { host: '127.0.0.1', port: 4297, strictPort: true } });
const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
const errors = [];
try {
  const user = await identity('rowan');
  async function open(phone) {
    const p = await browser.newPage({
      viewport: phone ? { width: 390, height: 844 } : { width: 1150, height: 760 },
      hasTouch: phone,
    });
    p.setDefaultTimeout(12000);
    p.on('pageerror', (e) => {
      errors.push(e.message);
      console.error(e.message);
    });
    await p.route('https://accounts.google.com/gsi/client', (r) =>
      r.fulfill({
        contentType: 'text/javascript',
        body: `window.google={accounts:{id:{initialize(o){this.signIn=o.callback},renderButton(el){const btn=document.createElement('button');btn.innerText='Test Google';btn.onclick=()=>this.signIn({credential:${JSON.stringify(user)}});el.append(btn)}}}}`,
      }),
    );
    await p.route('**/api/cloud/*', async (r) => {
      const req = r.request();
      const result = await mf.dispatchFetch(req.url(), {
        method: req.method(),
        headers: req.headers(),
        body: req.postDataBuffer() ?? undefined,
      });
      console.log(req.method(), new URL(req.url()).pathname, result.status);
      await r.fulfill({
        status: result.status,
        body: Buffer.from(await result.arrayBuffer()),
        headers: { 'Content-Type': 'application/json' },
      });
    });
    await p.goto('http://127.0.0.1:4297/?test=1&look=1&name=Rowan&speed=0');
    await p.locator('[data-title=new]').waitFor();
    return p;
  }
  const click = async (p, label) => p.getByRole('button', { name: label, exact: true }).last().click();
  const a = await open(false);
  await a.locator('[data-title=new]').click();
  await a.waitForFunction(() => !!window.__kindrelsWorld?.state().areaId);
  await a.reload();
  await a.locator('[data-title=continue]').waitFor();
  await click(a, 'Cloud saves');
  await click(a, 'Test Google');
  await click(a, 'Save to cloud');
  await click(a, 'Save to cloud');
  await a.getByText('Cloud save confirmed.').waitFor();
  await a.locator('[data-title=options]').click();
  await a.context().setOffline(true);
  await a.locator('[data-setting=difficulty] [role=radio]').nth(2).click();
  await a.waitForFunction(() => !!localStorage.getItem('kindrels:slot:1.backup'));
  const synced = a.waitForResponse((r) => r.request().method() === 'PUT' && r.status() === 200);
  await a.context().setOffline(false);
  await synced;
  console.log('Reconnected after offline save.');
  const text = await a.evaluate(() => localStorage.getItem('kindrels:slot:1'));
  const data = await mf.dispatchFetch('https://example.org/api/cloud/status', {
    headers: { Authorization: 'Bearer ' + user },
  });
  const { revision } = await data.json();
  // Whitespace preserves the game checksum while forcing a large download.
  const padded = await mf.dispatchFetch('https://example.org/api/cloud/save', {
    method: 'PUT',
    body: text.padEnd(10500000, ' '),
    headers: { Authorization: 'Bearer ' + user, 'X-Revision': revision },
  });
  assert.equal(padded.status, 200);
  const b = await open(true);
  await click(b, 'Cloud saves');
  await click(b, 'Test Google');
  await b.getByText('Load from cloud').waitFor();
  await b.getByText('Review backup').waitFor();
  await click(b, 'Load from cloud');
  await click(b, 'Load journey');
  await b
    .getByText(/Rowan · 0 crests/)
    .first()
    .waitFor();
  await b.reload();
  await b.locator('[data-title=continue]').waitFor();
  assert.equal(await b.evaluate(() => localStorage.getItem('kindrels:slot:1')), null);
  await b.locator('[data-title=continue]').click();
  await b.waitForFunction(() => window.__kindrelsWorld?.state().areaId === 'campus');
  assert.deepEqual(errors, []);
  console.log('Desktop upload and phone restore passed across reload.');
} finally {
  await browser.close();
  await server.close();
  await mf.dispose();
}
