import { strict as assert } from 'node:assert';
import { mf, identity } from './fixture.mjs';
async function call(token, path, revision = 'empty', body) {
  const headers = { Authorization: 'Bearer ' + token, 'X-Revision': revision };
  if (body) headers['Content-Length'] = String(Buffer.byteLength(body));
  return mf.dispatchFetch('https://example.org/api/cloud/' + path, {
    method: body ? 'PUT' : 'GET',
    headers,
    body,
  });
}

try {
  const a = await identity('one');
  const b = await identity('two');
  assert.equal((await call(await identity('one', 'other'), 'status')).status, 401);
  assert.equal((await call(await identity('one', undefined, 1), 'status')).status, 401);
  assert.equal((await call('', 'status')).status, 401);
  const large = 'x'.repeat(10_500_000);
  const first = await call(a, 'save', 'empty', large);
  assert.equal(first.status, 200);
  const { revision } = await first.json();
  assert.equal((await call(b, 'save')).status, 404);
  assert.equal((await call(b, 'save', revision)).status, 409);
  assert.equal(await (await call(a, 'save', revision)).text(), large);
  const race = await Promise.all(['left', 'right'].map((value) => call(a, 'save', revision, value)));
  assert.deepEqual(race.map((r) => r.status).sort(), [200, 409]);
  const latest = await (await call(a, 'status')).json();
  assert.equal(await (await call(a, 'backup', latest.revision)).text(), large);
  assert.equal((await call(a, 'save', latest.revision, 'third')).status, 200);
  assert.equal((await (await mf.getR2Bucket('SAVES')).list()).objects.length, 3);
  console.log('Passed large saves, account separation, expiry, conflicting writes and backup rotation.');
} finally {
  await mf.dispose();
}
