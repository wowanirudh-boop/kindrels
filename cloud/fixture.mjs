// Local only. Generate an ephemeral signer and serve its public key inside the emulator.
import { strict as assert } from 'node:assert';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { build } from 'esbuild';

const audience = 'local-test.apps.googleusercontent.com';
const { publicKey, privateKey } = await generateKeyPair('RS256');
const jwk = await exportJWK(publicKey);
const bundle = await build({ entryPoints: ['cloud/worker.mjs'], bundle: true, write: false, format: 'esm' });
export const mf = new Miniflare(
  convertV4MiniflareOptions({
    modules: true,
    script: bundle.outputFiles[0].text,
    compatibilityDate: '2026-12-01',
    bindings: { GOOGLE_CLIENT_ID: audience },
    r2Buckets: ['SAVES'],
    outboundService: async (request) => {
      assert.equal(request.url, 'https://www.googleapis.com/oauth2/v3/certs');
      return Response.json({ keys: [jwk] });
    },
  }),
);
export function identity(sub, aud = audience, exp = '1h') {
  return new SignJWT({ email: sub + '@example.org', email_verified: true })
    .setProtectedHeader({ alg: 'RS256' })
    .setSubject(sub)
    .setIssuer('https://accounts.google.com')
    .setAudience(aud)
    .setExpirationTime(exp)
    .sign(privateKey);
}
