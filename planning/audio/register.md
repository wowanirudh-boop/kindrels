# Audio provenance register

Every piece of music and every sound effect in the game is synthesised in code (Web Audio) from the
data in `content/audio/`. There are no sample files, no licensed assets and no third-party music.
All melodies were written from scratch by track A1 (lead session and its composing sub-sessions),
inspired by the general feel of classic handheld creature RPGs (chip timbres, short loops) but not
quoting, transcribing or paraphrasing any existing piece (GDD section 26, binding legal line).

This file is generated from the song data by `tests/sim/audio/register.test.ts`
(`UPDATE_REGISTER=1 npx vitest run tests/sim/audio/register.test.ts`); the test fails when it is stale.

## Music

### battle-championship: "Summit of All Horizons"

- File: `content/audio/music/battle-championship.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 158 bpm, 4×4 steps per bar; loop 30.4 s
- Key: C minor, opening into E-flat major and a C major climax; 4/4
- Motif: A fanfare of rising fourths and fifths (C–G–C, then up through the chords); the tune lifts G–C–Eb and settles, then the chorus climbs to a triumphant C major before falling back to the minor.
- Originality: Written from scratch for this game: an i–VI–iv–V verse, a VI–VII–III chorus that resolves to a major tonic, and a iv–VI–V bridge, with a tresillo bass and brass-like chord hits. The big intro is built from open-interval chord hits rather than a fast descending run, avoiding that common genre opening; no existing championship or final-battle theme was used as a model.

### battle-hall: "The Master Stands Firm"

- File: `content/audio/music/battle-hall.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 150 bpm, 4×4 steps per bar; loop 32.0 s
- Key: D minor (A major dominant), 4/4
- Motif: A one-bar bass riff (root, octave jab, climb through the third, fourth, fifth and seventh) under a lead that starts low on D–A–D and climbs by sequence, a step higher each bar, to a high A with a harmony line in thirds.
- Originality: Written from scratch for this game. The piece is built on an original riff transposed over i–VI–VII–V, with the lead rising in sequence across the chorus so the tension grows; no existing boss or leader theme was used as a model, and the opening avoids the descending chromatic run common to the genre.

### battle-rival: "Not You Again!"

- File: `content/audio/music/battle-rival.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 170 bpm, 4×4 steps per bar; loop 28.2 s
- Key: G minor (D major dominant, a cheeky flat-sixth A-flat in the bridge), 4/4
- Motif: A pushed, off-beat G–Bb–D climb that lands early and tumbles back down Bb–A–G, over a bass that skips the second beat; the chorus answers with bold leaps to held high notes.
- Originality: Written from scratch for this game: a i–i–VI–V verse built on anticipations and skipped beats, a iv–V–III chorus of wide leaps, and a staccato bridge that sidesteps to the flat sixth. It avoids the fast descending chromatic opening common to the genre; no existing rival theme was used as a model.

### battle-trainer: "Sleeves Rolled Up"

- File: `content/audio/music/battle-trainer.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 164 bpm, 4×4 steps per bar; loop 29.3 s
- Key: A minor (harmonic minor colour from G#), turning to A major at the climax; 4/4
- Motif: A low A leaps a fifth and an octave and steps on to a held C; answered by a galloping bass, it climbs to a soaring F–G–A-major peak.
- Originality: Written from scratch for this game: the verse sequences a leap-then-step figure over i–VI–VII, and the chorus climbs bVI–bVII–I to a major tonic. The intro is a rising minor sweep into a dominant chord rather than a descending chromatic run, avoiding the usual battle-intro cliche; no existing theme was used as a model.

### battle-wild: "Rustle in the Grass"

- File: `content/audio/music/battle-wild.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 152 bpm, 4×4 steps per bar; loop 25.3 s
- Key: E minor (harmonic minor colour from D#), 4/4
- Motif: Three repeated stabs on E, then on D, rising to a held B; the tune climbs a minor triad and turns on F#–E–D.
- Originality: Written from scratch for this game. The intro is a rhythmic three-hit figure rather than a scale run, so it avoids the descending chromatic openings common to the genre; no existing battle theme was used as a model.

### campus: "Bells Between Classes"

- File: `content/audio/music/campus.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 112 bpm, 4×3 steps per bar; loop 34.3 s
- Key: B-flat major, 4/4 with a swung (triplet) feel
- Motif: A skipping rise D–F–Bb with a neighbour-note bounce (A–Bb) before dropping to F, then repeated up a step on C minor.
- Originality: Written from scratch for this game over I–vi–ii–V and a IV–I–ii–vi bridge that turns through a C7 (V of V) back home. The shuffle rhythm and sequenced skip-and-bounce contour were chosen to feel like a cheerful school hallway; the theme is not derived from any existing music and avoids the stock "home town" lullaby waltz.

### heal: "Mended and Well"

- File: `content/audio/music/heal.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 126 bpm, 3×4 steps per bar; one-shot 2.9 s
- Key: Eb major (I, then IV–V–I), 3/4
- Motif: A soft turn around G (G–Ab–G–F–G) that lifts to Bb, then a stepwise sigh down C–Ab–G–F to rest on Eb.
- Originality: Written from scratch in a lilting 3/4: a neighbour-note turn rising to the fifth, answered by a falling stepwise sigh over IV–V–I. It deliberately avoids the short ascending-arpeggio-and-resolution shape familiar from genre healing jingles. Not derived from existing music.

### route-canopy: "Sinkhole Scramble"

- File: `content/audio/music/route-canopy.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 126 bpm, 4×4 steps per bar; loop 30.5 s
- Key: C minor (B section through E-flat major, half cadence on G)
- Motif: A quick C–E-flat–G scramble up to the top C that drops back through B-flat, over mallets cycling three notes against four.
- Originality: Composed from scratch for this game over i–VI–VII–i and VI–III–VII–i–iv–V, with a three-against-four mallet cycle and a dotted-eighth counter-mallet for polyrhythm. Not derived from any existing game, film or traditional music; it avoids the stock tribal-drum-and-chant jungle cliché.

### route-first-wilds: "Paths Older Than Maps"

- File: `content/audio/music/route-first-wilds.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 108 bpm, 4×4 steps per bar; loop 35.6 s
- Key: E Dorian (major IV chord, A), 4/4
- Motif: A dotted climb E–F#–G up to a held B, then the same rise lifted onto A major (E–A–C#): the Dorian IV as a bright step forward.
- Originality: Written from scratch for this game: a i–IV–VII–i opening that ends on a v half cadence, then a B section of rising sequences closing IV–i. The melody is built from triad climbs and held peaks; it avoids the common galloping minor-key adventure riff and is not derived from any existing music.

### route-fjord: "Spray over the Skerries"

- File: `content/audio/music/route-fjord.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 124 bpm, 4×3 steps per bar; loop 31.0 s
- Key: E minor (B section lifts to G and C), 12/8
- Motif: The fjord bounce (E–B–E–G leap figure) sliding down a step to D and C, with a sea-spray triplet arpeggio in the second half.
- Originality: Composed from scratch for this game as the driving route partner of the fjord town theme: the same bounce-and-sink contour over i–VII–VI–V7, with a galloping 12/8 bass. Not transcribed, adapted or paraphrased from any existing shanty, game or film music.

### route-iron-capital: "Ore Carts on the Night Line"

- File: `content/audio/music/route-iron-capital.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 136 bpm, 4×4 steps per bar; loop 42.4 s
- Key: D minor (B section through G minor and an E-flat Neapolitan, ending on the dominant)
- Motif: A–D–F rising to an E–F turn and up to A: a minor triad climbed like a ladder, over a sixteenth-note engine bass.
- Originality: Composed from scratch for this game: a i – bVI – bVII – V / i – iv – V – i progression, then a B section through iv and a Neapolitan bII to a half cadence that hands back to the A theme. The melody is an original ladder-like triadic climb; it is not derived from any existing piece and avoids the common minecart-level cliché of a galloping chromatic riff.

### route-sky-shelf: "Crosswind Causeways"

- File: `content/audio/music/route-sky-shelf.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 112 bpm, 4×4 steps per bar; loop 34.3 s
- Key: E lydian (B section around A major and G# minor, with a whole-tone C7#5)
- Motif: B–E–G# climbing into an F#–G# lean, then the lydian A# over an E bass: a gust that rises and hangs.
- Originality: Composed from scratch for this game: a lydian I – II/I – vi – bVII progression with a chromatic bVI and a whole-tone augmented chord before the cadence, under five-note up-and-down sixteenth "wind" figures. The melody is an original rising arch per phrase and is not derived from any existing piece; it avoids the typical bright major-key route march.

### route-starwell: "Caravan Under Still Stars"

- File: `content/audio/music/route-starwell.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 108 bpm, 4×4 steps per bar; loop 35.6 s
- Key: A Phrygian, 4/4 (Bb–Am Phrygian cadences)
- Motif: A short E–F–E neighbour-note figure, a held breath of rest, then a two-note pickup; phrases close with the half-step fall Bb to A.
- Originality: Composed from scratch for this game: short call-and-rest phrases in A Phrygian over a plodding root-fifth caravan bass, with a thin reed answering inside the rests. Not derived from any existing music; it deliberately avoids the stock ornamented "desert" scale run.

### route-terrace: "Switchback Steps"

- File: `content/audio/music/route-terrace.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 120 bpm, 4×4 steps per bar; loop 48.0 s
- Key: G major pentatonic, 4/4 with a dotted (skipping) rhythm
- Motif: A skipping D–E–G–E figure that climbs a step at a time and lands on the tonic an octave up.
- Originality: Written from scratch for this game: each phrase is a dotted-rhythm climb through the G pentatonic over I–IV–vi–V, with the B section ending on a half cadence that hands back to the A theme. Not adapted from any existing piece; it avoids the common route-theme habit of an opening rising major arpeggio fanfare.

### route-tidewater: "Reed Maze Ramble"

- File: `content/audio/music/route-tidewater.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 104 bpm, 4×3 steps per bar; loop 36.9 s
- Key: G major (B section through E minor), 12/8
- Motif: A broken G triad climbing to E and falling back (G–B–D–E–D–B), repeated a fourth higher on C.
- Originality: Composed from scratch for this game: a sequence of the same arch shape on I, IV and vi, over a walking 12/8 bass. Not transcribed or adapted from any existing piece.

### stinger-battle: "Gauntlet Thrown"

- File: `content/audio/music/stinger-battle.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 168 bpm, 4×4 steps per bar; one-shot 1.4 s
- Key: E (open fifth, no third, so it leads into a major or minor battle theme), 4/4
- Motif: Eight sixteenths climbing in zigzag fourths (up a fifth, down a step) to an open-fifth E hit on beat 3.
- Originality: Written from scratch: a rising zigzag of fourths and fifths over a climbing bass, ending on a bare-fifth hit. It deliberately rises rather than falls and uses no chromatic steps, avoiding the descending chromatic run that opens familiar wild-battle themes in the genre.

### title: "Eight Horizons"

- File: `content/audio/music/title.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 116 bpm, 4×4 steps per bar; loop 33.1 s
- Key: D major (intro passes through C major), 4/4
- Motif: A dotted leap of a major sixth (A4–F#5) that lands on the ninth, E, before stepping down; repeated a third higher over B minor (D5–B5 landing on A, the seventh). The intro calls are a fifth or seventh leap onto a ninth that resolves down a step.
- Originality: Composed from scratch for this game: a three-hit fanfare on I–bVII–IV–V for the intro, then a I–vi–IV–V loop whose B section climbs through ii, V, iii and vi before a IV–V–I cadence. The contour was written fresh and is not derived from any existing title theme or film score. After an integrator review flagged the rising tonic-triad horn call of the first draft as too stock, the intro calls and the main motif were rewritten: no phrase climbs a plain tonic arpeggio, and each call leaps a sixth or seventh in a dotted rhythm onto a non-chord tone (a ninth or a seventh) that then resolves by step.

### town-canopy: "Vines over the Sunken Steps"

- File: `content/audio/music/town-canopy.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 108 bpm, 4×4 steps per bar; loop 35.6 s
- Key: G Dorian (B section through B-flat major, half cadence on D)
- Motif: An off-beat pickup that hops up the G minor triad (D–G–B-flat) and tumbles back, restated on C with the bright Dorian E.
- Originality: Written from scratch for this game over a i–IV–i–VII–VI–VII–iv–V–i progression, with a 3+3+2 bass and an interlocking tom/hat kit. The hop-and-tumble contour is original and not derived from any existing game, film or traditional music; it avoids the stock "exotic" pentatonic flute riff often used for jungle settings.

### town-first-wilds: "Where the First Ones Woke"

- File: `content/audio/music/town-first-wilds.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 80 bpm, 4×2 steps per bar; loop 42.0 s
- Key: D Dorian (major IV chord, G), 4/4
- Motif: A rising fourth A–D stepping on to E, answered by a G-major climb B–D–G: the bright Dorian IV against the minor home chord.
- Originality: Composed from scratch for this game over a modal i–IV–i–VII–III–IV–v–i progression, with a plagal IV–i close in the B section. The slow, wide contour (fourths and triad climbs in half notes) was written for an ancient, hymn-like feel; it avoids the usual stately minor-key descending-bass cliché and is not derived from any existing music.

### town-fjord: "Lanterns on the Herring Quay"

- File: `content/audio/music/town-fjord.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 100 bpm, 2×3 steps per bar; loop 38.4 s
- Key: D minor (B section lifts to F major), 6/8
- Motif: A bouncing D–A–D–F leap figure that sinks back to A, restated a step lower on C; ends on a plain V–i cadence.
- Originality: Written from scratch for this game over a i–VII–III–VI–iv–V–i minor progression with a stomp-and-pump accompaniment. The bounce-and-sink contour is original and is not derived from any traditional shanty, game or film tune; it avoids the stock rising "heave-ho" call-and-response cliché.

### town-iron-capital: "Foundry Bells at Shift Change"

- File: `content/audio/music/town-iron-capital.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 118 bpm, 4×4 steps per bar; loop 32.5 s
- Key: C minor (B section through F minor, E-flat and a D-flat Neapolitan colour)
- Motif: G–C–D–Eb: a stern rising fourth then step-wise climb, held on the minor third, over a geared root-octave-fifth bass.
- Originality: Written from scratch for this game on a plain i – i – bVI – bVII – i – iv – V – i progression with a Neapolitan bII in the B section. The tune is an original march-like rise and fall over a fixed one-bar bass machine; it is not derived from any existing piece and avoids the stock villain-lair cliché of a chromatic descending bass.

### town-sky-shelf: "Moorings in Thin Air"

- File: `content/audio/music/town-sky-shelf.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 88 bpm, 4×4 steps per bar; loop 43.6 s
- Key: D lydian (B section through B minor, with a whole-tone F#7#5)
- Motif: A–F#–G#–A: a turn that leans on the raised fourth, rising into the lydian E-over-D chord.
- Originality: Written from scratch for this game over a pedal-heavy lydian progression (I – II/D – vi – bVII) with a whole-tone dominant in the B section. The melody hovers around the raised fourth so it never fully lands; it is not derived from any existing piece, and it avoids the usual cheerful major-key town bounce.

### town-starwell: "Lanterns at the Observatory"

- File: `content/audio/music/town-starwell.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 88 bpm, 4×4 steps per bar; loop 43.6 s
- Key: E Phrygian dominant over an E drone (B section through A minor), 4/4
- Motif: A rest, then E–F rising to a held G sharp and sinking back by half step: the augmented second sighs over the drone.
- Originality: Composed from scratch for this game around a held E drone, with the lead drawn from the Phrygian-dominant scale and each phrase opened by a rest to leave space. Not derived from any existing melody; it avoids the overused "snake charmer" desert riff by keeping the line slow and vocal rather than ornamented.

### town-terrace: "Prayer Flags Above the Clouds"

- File: `content/audio/music/town-terrace.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 92 bpm, 4×4 steps per bar; loop 41.7 s
- Key: D major pentatonic over open-fifth drones, 4/4
- Motif: A rising A–B–D to a held E, falling back by step through the pentatonic; a mallet answers each phrase end.
- Originality: Composed from scratch for this game using only the five pentatonic notes over a slow I–IV–vi–V–I drone progression; the contour (rise to a held ninth, then a stepwise descent) was chosen to suggest a breath over a valley. It is not derived from any existing melody and avoids the stock "mountain flute" glissando cliché.

### town-tidewater: "Stilts and Market Boats"

- File: `content/audio/music/town-tidewater.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 92 bpm, 2×3 steps per bar; loop 31.3 s
- Key: F major (B section leans on D minor), 6/8
- Motif: Rising F–A–C with a step back to A, answered by a falling G–E–C; mallet echoes fill each phrase end.
- Originality: Written note by note for this game from a plain I–V–vi–I progression in compound time. No existing melody was consulted or adapted; the contour (leap up a third twice, then a stepwise fall) was chosen to sound like swaying boats.

### victory-major: "Crown of the Horizon"

- File: `content/audio/music/victory-major.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 126 bpm, 4×4 steps per bar; one-shot 5.7 s
- Key: D major with a borrowed bVI–bVII (Bb, C) before the final tonic, 4/4
- Motif: A broad hymn-like rise F#–E–F#–G, a lift to D6, then over the bright bVI–bVII climb to E6 and a long held D6 above the full tonic chord.
- Originality: Written from scratch: a slow stepwise rise over I–IV, then a borrowed bVI–bVII–I cadence carrying the tune up to a held tonic. Its contour (step, step, swell, step down onto the tonic) avoids the triad-arpeggio and rapid repeated-note openings typical of genre victory fanfares. Not derived from existing music.

### victory-trainer: "Well Earned"

- File: `content/audio/music/victory-trainer.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 150 bpm, 4×4 steps per bar; one-shot 4.8 s
- Key: F major (I–IV–vi–V7–I), 4/4
- Motif: A repeated-note pickup (A–A–Bb) pushing up to C, a proud D–C–Bb–D answer, then a climb through the C7 chord to a held high F.
- Originality: Written from scratch over I–IV–vi–V7–I: the opening is a repeated-note push and the close a scalewise climb to the leading tone and tonic, not the leaping-fourth or triad-arpeggio openings common to genre victory fanfares. Not derived from existing music.

### victory-wild: "Dust Settles Gold"

- File: `content/audio/music/victory-wild.ts`
- Written by: track A1 (code-synthesised; composed in this repository, December 2026)
- Tempo and meter: 132 bpm, 4×4 steps per bar; one-shot 3.6 s
- Key: G major (I–IV–V7–I), 4/4
- Motif: A little turn around the tonic (G–A–B–A–G), a lift to C, then a stepwise fall onto the leading tone and a held G chord.
- Originality: Written from scratch over a plain I–IV–V7–I cadence: the tune is a neighbour-note turn and a short leap rather than a triad arpeggio, so it avoids the rising-arpeggio victory and level-up clichés of the genre. Not derived from existing music.

## Sound effects

Ids: menuMove, confirm, cancel, hitResisted, hitNeutral, hitSuper, hitImmune, faint, captureCharge, captureSuccess, captureFail, levelUp, evolution, door, bump, ledge, lowHp. File: `content/audio/sfx/index.ts`. Written by track A1 as layered
tones and noise bursts with pitch slides. Originality: each is a short functional sound designed for
its purpose; the level-up and evolution effects are deliberately slides and chimes rather than the
genre's familiar arpeggio, and the capture sounds are a rising charge, a two-chime lock and a pop.
