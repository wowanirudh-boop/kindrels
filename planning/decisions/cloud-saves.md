# Cloud saves for the first 100 players

12 December 2026. [Design §23](../../design/GDD.md) approves Google sign-in and private Cloudflare R2 storage. The regular static build stays available without cloud configuration.

## Player experience

On the title screen, open Cloud saves and sign in with Google. Check the account and the journey summaries. Choose Save to cloud on the original device. On the second device choose Load from cloud, confirm, then Continue. An empty device never uploads automatically.

The browser holds the Google identity in memory. After an explicit transfer, local saves also sync in the same tab until sign-out, a new game, reload or expiry. An offline save stays local and retries when the tab reconnects. After closing the tab, sign in and choose the local journey again to upload it. Signing out keeps the device copy, so avoid shared browser profiles.

A changed cloud revision blocks an older device from overwriting it. Reopen Cloud saves to choose which copy to keep. Review backup lets a player recover the previous cloud save locally with syncing paused. The game checks the save format and checksum before replacing a local journey. When the browser’s small save store fills, the game moves that slot and its backup to IndexedDB, the browser database for larger files.

## Cost assumptions

With 100 players, 10.5 MB per save and one previous copy, storage is about 2.1 GB plus small revision records. At four uploads per player per day for 30 days, the Worker makes 24,000 writes. Each upload reads one revision record and writes the save and a new record. Normal reads, account checks and the temporary third copy during replacement have ample room under the [R2 Standard allowance](https://developers.cloudflare.com/r2/pricing/) and [Workers Free limits](https://developers.cloudflare.com/workers/platform/limits/). Expected incremental cost is zero if the account has its free allowances available. The estimate is not a spending cap. Check account usage and the 10 ms Worker CPU budget in a private trial before launch.

## Local checks

Run npm run test:cloud for the Worker. For the browser test set VITE_GOOGLE_CLIENT_ID to local-test.apps.googleusercontent.com in the shell, run npm run build:e2e, then node cloud/transfer.test.mjs. The test uses a temporary signer, two isolated Chromium profiles and an in-memory Cloudflare emulator. The production Worker always checks Google’s public signing keys. Never publish the test build.

## Setup for an authorized release

1. Register a [Google web client](https://developers.google.com/identity/gsi/web/guides/get-google-api-clientid) for the game’s exact HTTPS origin. Use the same public client ID for VITE_GOOGLE_CLIENT_ID at build time and GOOGLE_CLIENT_ID on the Worker. No client secret is needed.
2. Provision a private R2 Standard bucket named kindrels-saves. Keep public access disabled. Use a separate bucket and client for any hosted preview. The cloud configuration binds the bucket as SAVES and serves the game and API at the same origin.
3. Build with npm run build and check npx wrangler deploy --dry-run --config wrangler.cloud.jsonc. For a cloud release use wrangler.cloud.jsonc with the runtime client ID supplied through the deployment environment. The existing default wrangler.jsonc serves only static assets.
4. Verify a real Google login, two independent accounts, phone recovery, offline changes and cloud usage before inviting other players.
