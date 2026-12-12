# Kindrels music review, v0.84

The score now has 28 original pieces. All music is synthesised in the browser. The arrangements use short melodic phrases, bass with rests, and quiet answers between phrases. The title opens with bells and flute. The Tidewater town theme rocks in six-eight time. The wild battle has a short pickup, a rounded square-wave lead and a contrasting second strain. The five battle introductions play once per encounter.

The instruments use small sets of harmonics for keys, flute, plucked strings, horn, reed, bells and bass. Busy high hats and noise rolls are absent from the new scores. The music echo is quieter. Sound effects and saved volume preferences are unchanged. Preview rendering and live playback now share note length, chord volume and the spacing between notes in a chord.

## Listening and measurements

The review rendered all 28 tracks in Chromium through the game's offline audio renderer at full music volume. Each render covers the piece plus one second, up to 64 seconds. The figures below average each track equally. The previews are mono and playback on a device also depends on speakers and stereo placement.

| Measure | Earlier score | v0.84 |
| --- | ---: | ---: |
| Mean scheduled events per second | 13.03 | 5.39 |
| Mean signal level (root mean square, full scale 1) | 0.192 | 0.088 |
| Highest absolute sample, full scale 1 | 0.816 | 0.466 |

A chord counts as one scheduled event. The earlier renderer used full-length notes and played every chord note at full strength. The measurements include that difference, so they cannot isolate a change in perceived volume. Listening checks included the title, campus, Tidewater, Terrace, wild battle and championship themes. The reference point was the melodic clarity of handheld role-playing games. The melodies, arrangements and synth sounds were created for Kindrels.

See the [track register](../audio/register.md) and [melody excerpts](../audio/excerpts.md). Run `npx vitest run tests/sim/audio src/platform/audio` to check scores and scheduling, then `npm run build:e2e` and `npx playwright test tests/e2e/audio` for browser rendering and gameplay timing.
