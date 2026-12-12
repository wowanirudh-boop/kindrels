import { createRemoteJWKSet, jwtVerify } from 'jose';

const google = createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'));
const headers = { 'Cache-Control': 'private, no-store' };
const reply = (status, data = {}) => Response.json(data, { status, headers });

async function handle(request, env) {
  const path = new URL(request.url).pathname;
  if (!path.startsWith('/api/cloud/')) return env.ASSETS.fetch(request);
  if (!env.GOOGLE_CLIENT_ID || !env.SAVES) return reply(503);
  const auth = request.headers.get('Authorization');
  if (!auth?.startsWith('Bearer ')) return reply(401);
  let user;
  try {
    const { payload } = await jwtVerify(auth.slice(7), google, {
      algorithms: ['RS256'],
      issuer: ['https://accounts.google.com', 'accounts.google.com'],
      audience: env.GOOGLE_CLIENT_ID,
      requiredClaims: ['sub', 'exp'],
    });
    user = payload;
  } catch {
    return reply(401);
  }
  if (!user.email_verified || !user.email || !user.sub) return reply(401);

  // Never accept an account or object key from a device.
  const bucket = env.SAVES;
  const prefix = 'players/' + encodeURIComponent(user.sub) + '/';
  const index = prefix + 'latest';
  const head = await bucket.get(index);
  const state = head ? await head.json() : {};
  const revision = head?.etag ?? 'empty';
  if (request.method === 'GET' && path === '/api/cloud/status') {
    return reply(200, { email: user.email, revision, backup: !!state.previous });
  }
  if (request.headers.get('X-Revision') !== revision) return reply(409);
  if (request.method === 'GET' && ['/api/cloud/save', '/api/cloud/backup'].includes(path)) {
    const id = path.endsWith('/backup') ? state.previous : state.current;
    const file = id && (await bucket.get(prefix + id));
    return file ? new Response(file.body, { headers }) : reply(404);
  }
  if (request.method !== 'PUT' || path !== '/api/cloud/save') return reply(405);
  const size = Number(request.headers.get('Content-Length'));
  if (!request.body || !size || size > 12_000_000) return reply(413);

  // Stream the file without parsing a large collection on the free Worker.
  // Only the device that still owns the last observed revision may publish it.
  const current = crypto.randomUUID();
  await bucket.put(prefix + current, request.body);
  const published = await bucket.put(index, JSON.stringify({ current, previous: state.current }), {
    onlyIf: head ? { etagMatches: revision } : { etagDoesNotMatch: '*' },
  });
  if (!published) {
    await bucket.delete(prefix + current);
    return reply(409);
  }
  if (state.previous) await bucket.delete(prefix + state.previous);
  return reply(200, { revision: published.etag });
}

export default { fetch: (request, env) => handle(request, env) };
