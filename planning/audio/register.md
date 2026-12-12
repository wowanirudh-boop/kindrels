# Audio provenance register

Every piece of music and every sound effect in the game is synthesised in code (Web Audio) from the
data in `content/audio/`. There are no sample files, no licensed assets and no third-party music.
All melodies were written from scratch for the v0.84 score,
inspired by the general feel of classic handheld creature RPGs (chip timbres, short loops) but not
quoting, transcribing or paraphrasing any existing piece (GDD section 26, binding legal line).

This file is generated from the song data by `tests/sim/audio/register.test.ts`
(`UPDATE_REGISTER=1 npx vitest run tests/sim/audio/register.test.ts`); the test fails when it is stale.

## Music

### battle-championship: "Summit of All Horizons"

- File: `content/audio/music/battle-championship.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 139 bpm, 4×4 steps per bar; loop 27.6 s
- Key: C minor, 4/4
- Motif: The horn starts on the fifth and folds inward. The last cadence stretches that shape to an octave.
- Originality: Original Kindrels score. The horn line was written over Cm – Ab – Eb – Bb, with a separate reed accompaniment.

### battle-hall: "The Master Stands Firm"

- File: `content/audio/music/battle-hall.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 128 bpm, 4×4 steps per bar; loop 30.0 s
- Key: D minor, 4/4
- Motif: Firm dotted calls in the lower register turn into an arch above the repeated D minor chord.
- Originality: Original Kindrels score. The horn line was written over Dm – Bb – Gm – A, with a separate keys accompaniment.

### battle-rival: "Not You Again!"

- File: `content/audio/music/battle-rival.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 148 bpm, 4×4 steps per bar; loop 25.9 s
- Key: G minor, 4/4
- Motif: A cheeky back-and-forth between G and D climbs an extra step each time the rival answers.
- Originality: Original Kindrels score. The chip line was written over Gm – F – Eb – D, with a separate keys accompaniment.

### battle-trainer: "Sleeves Rolled Up"

- File: `content/audio/music/battle-trainer.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 142 bpm, 4×4 steps per bar; loop 27.0 s
- Key: A minor, 4/4
- Motif: A clipped leap and two quick steps pivot on A. A longer D minor reply gives the opponent space.
- Originality: Original Kindrels score. The reed line was written over Am – F – G – E, with a separate keys accompaniment.

### battle-wild: "Rustle in the Grass"

- File: `content/audio/music/battle-wild.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 136 bpm, 4×4 steps per bar; loop 28.2 s
- Key: E minor, 4/4
- Motif: Low E and high B bounce back to E. The second strain descends from C over a quieter bass.
- Originality: Original Kindrels score. The chip line was written over Em – C – D – B, with a separate pluck accompaniment.

### campus: "Bells Between Classes"

- File: `content/audio/music/campus.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 97 bpm, 4×2 steps per bar; loop 39.6 s
- Key: F major, 4/4
- Motif: A little descending school bell figure keeps returning between the offbeat chords.
- Originality: Original Kindrels score. The keys line was written over F – Am – Bb – C, with a separate pluck accompaniment.

### heal: "Mended and Well"

- File: `content/audio/music/heal.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 112 bpm, 3×2 steps per bar; one-shot 4.8 s
- Key: F major, 3/4
- Motif: A gentle high turn answers the first three notes and settles back on F.
- Originality: Original Kindrels score. The bell line was written over Bb – C – F, with a separate keys accompaniment.

### route-canopy: "Sinkhole Scramble"

- File: `content/audio/music/route-canopy.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 116 bpm, 4×2 steps per bar; loop 33.1 s
- Key: C minor, 4/4
- Motif: The gap after the third note interrupts the climb, like a hop across an uneven stone path.
- Originality: Original Kindrels score. The pluck line was written over Cm – Bb – Ab – G, with a separate reed accompaniment.

### route-first-wilds: "Paths Older Than Maps"

- File: `content/audio/music/route-first-wilds.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 99 bpm, 4×2 steps per bar; loop 38.8 s
- Key: E Dorian, 4/4
- Motif: An E minor call passes through bright C sharp in the reply and rests on an open fifth.
- Originality: Original Kindrels score. The horn line was written over Em – A – D – Em, with a separate pluck accompaniment.

### route-fjord: "Spray over the Skerries"

- File: `content/audio/music/route-fjord.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 94 bpm, 2×3 steps per bar; loop 20.4 s
- Key: E minor, 6/8
- Motif: A skipping leap to B catches the swell. The later answering phrase begins on the other end of the leap.
- Originality: Original Kindrels score. The reed line was written over Em – D – G – Bm, with a separate keys accompaniment.

### route-iron-capital: "Ore Carts on the Night Line"

- File: `content/audio/music/route-iron-capital.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 119 bpm, 4×2 steps per bar; loop 32.3 s
- Key: D minor, 4/4
- Motif: A double tap and a held fifth turn the rail rhythm into a clipped tune for the night shift.
- Originality: Original Kindrels score. The chip line was written over Dm – C – Bb – A, with a separate pluck accompaniment.

### route-sky-shelf: "Crosswind Causeways"

- File: `content/audio/music/route-sky-shelf.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 114 bpm, 4×2 steps per bar; loop 33.7 s
- Key: A major, 4/4
- Motif: A long start followed by a quick updraft opens a broad melody above gently broken chords.
- Originality: Original Kindrels score. The reed line was written over A – E – F#m – D, with a separate keys accompaniment.

### route-starwell: "Caravan Under Still Stars"

- File: `content/audio/music/route-starwell.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 104 bpm, 4×2 steps per bar; loop 36.9 s
- Key: A Phrygian, 4/4
- Motif: A close B flat to A sigh over a slowly rocking pluck evokes a long caravan ride.
- Originality: Original Kindrels score. The reed line was written over Am – Bb – Am – Gm, with a separate pluck accompaniment.

### route-terrace: "Switchback Steps"

- File: `content/audio/music/route-terrace.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 118 bpm, 4×2 steps per bar; loop 32.5 s
- Key: D major, 4/4
- Motif: A running pair of notes reaches up, then an even four-step descent follows the switchback.
- Originality: Original Kindrels score. The flute line was written over D – G – A – D, with a separate pluck accompaniment.

### route-tidewater: "Reed Maze Ramble"

- File: `content/audio/music/route-tidewater.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 112 bpm, 4×2 steps per bar; loop 34.3 s
- Key: G major, 4/4
- Motif: Short skips out from G and a dip to D give the reed path a springy walking rhythm.
- Originality: Original Kindrels score. The reed line was written over G – D – Em – C, with a separate keys accompaniment.

### stinger-battle: "Gauntlet Thrown"

- File: `content/audio/music/stinger-battle.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 148 bpm, 4×2 steps per bar; one-shot 3.2 s
- Key: E minor, 4/4
- Motif: A quick downward flick reverses course before the battle opens.
- Originality: Original Kindrels score. The reed line was written over Em – B, with a separate pluck accompaniment.

### title: "Eight Horizons"

- File: `content/audio/music/title.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 102 bpm, 4×2 steps per bar; loop 37.6 s
- Key: D major, 4/4
- Motif: A rising fourth answers a falling step. The second half opens out to high D before the quiet home note.
- Originality: Original Kindrels score. The flute line was written over D – A – Bm – G, with a separate keys accompaniment.

### town-canopy: "Vines over the Sunken Steps"

- File: `content/audio/music/town-canopy.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 90 bpm, 4×2 steps per bar; loop 42.7 s
- Key: C major, 4/4
- Motif: Short falling thirds leave space for little bell replies in the gaps between branches.
- Originality: Original Kindrels score. The keys line was written over C – Em – Dm – G, with a separate pluck accompaniment.

### town-first-wilds: "Where the First Ones Woke"

- File: `content/audio/music/town-first-wilds.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 82 bpm, 4×2 steps per bar; loop 46.8 s
- Key: C major, 4/4
- Motif: A slow bell reaches down to middle C and the last phrase retraces the shape upwards.
- Originality: Original Kindrels score. The bell line was written over C – G – Am – Em, with a separate flute accompaniment.

### town-fjord: "Lanterns on the Herring Quay"

- File: `content/audio/music/town-fjord.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 74 bpm, 2×3 steps per bar; loop 25.9 s
- Key: D major, 6/8
- Motif: The quay song falls in pairs over a gentle six-eight swell, then briefly rises to D.
- Originality: Original Kindrels score. The flute line was written over D – F#m – G – A, with a separate keys accompaniment.

### town-iron-capital: "Foundry Bells at Shift Change"

- File: `content/audio/music/town-iron-capital.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 94 bpm, 4×2 steps per bar; loop 40.9 s
- Key: D minor, 4/4
- Motif: Two uneven descending phrases and a reply from a distant shift bell soften the factory rhythm.
- Originality: Original Kindrels score. The keys line was written over Dm – Am – Bb – A, with a separate bell accompaniment.

### town-sky-shelf: "Moorings in Thin Air"

- File: `content/audio/music/town-sky-shelf.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 84 bpm, 4×2 steps per bar; loop 45.7 s
- Key: E major, 4/4
- Motif: The floating B returns in different octaves as the harmony changes beneath it.
- Originality: Original Kindrels score. The flute line was written over E – B – C#m – A, with a separate bell accompaniment.

### town-starwell: "Lanterns at the Observatory"

- File: `content/audio/music/town-starwell.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 78 bpm, 4×2 steps per bar; loop 49.2 s
- Key: A minor, 4/4
- Motif: A hanging C natural and a soft answering flute mark the slow turn of the observatory.
- Originality: Original Kindrels score. The bell line was written over Am – Em – F – G, with a separate keys accompaniment.

### town-terrace: "Prayer Flags Above the Clouds"

- File: `content/audio/music/town-terrace.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 106 bpm, 3×2 steps per bar; loop 27.2 s
- Key: G major, 3/4
- Motif: The three-beat climb from the valley turns into a high answering call over the terraces.
- Originality: Original Kindrels score. The pluck line was written over G – C – G – D, with a separate flute accompaniment.

### town-tidewater: "Stilts and Market Boats"

- File: `content/audio/music/town-tidewater.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 76 bpm, 2×3 steps per bar; loop 25.3 s
- Key: F major, 6/8
- Motif: A rocking low C pickup and two short answers trace boats pulling away from the pier.
- Originality: Original Kindrels score. The keys line was written over F – C – Dm – Bb, with a separate pluck accompaniment.

### victory-major: "Crown of the Horizon"

- File: `content/audio/music/victory-major.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 117 bpm, 4×2 steps per bar; one-shot 10.3 s
- Key: D major, 4/4
- Motif: The summit fanfare stretches the title cadence through a rising answer and a held high D.
- Originality: Original Kindrels score. The horn line was written over G – A – A – D, with a separate keys accompaniment.

### victory-trainer: "Well Earned"

- File: `content/audio/music/victory-trainer.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 128 bpm, 4×2 steps per bar; one-shot 7.5 s
- Key: D major, 4/4
- Motif: The trainer salute starts up high and echoes a fifth lower over the final chord.
- Originality: Original Kindrels score. The reed line was written over G – D – A – D, with a separate keys accompaniment.

### victory-wild: "Dust Settles Gold"

- File: `content/audio/music/victory-wild.ts`
- Original Kindrels score, composed in this repository for v0.84 in December 2026
- Tempo and meter: 134 bpm, 4×2 steps per bar; one-shot 5.4 s
- Key: G major, 4/4
- Motif: A small upward hop from the fourth chord settles into a light cadence.
- Originality: Original Kindrels score. The keys line was written over C – D – G, with a separate pluck accompaniment.

## Sound effects

Ids: menuMove, confirm, cancel, hitResisted, hitNeutral, hitSuper, hitImmune, faint, captureCharge, captureSuccess, captureFail, levelUp, evolution, door, bump, ledge, lowHp. File: `content/audio/sfx/index.ts`. Written by track A1 as layered
tones and noise bursts with pitch slides. Originality: each is a short functional sound designed for
its purpose; the level-up and evolution effects are deliberately slides and chimes rather than the
genre's familiar arpeggio, and the capture sounds are a rising charge, a two-chime lock and a pop.
