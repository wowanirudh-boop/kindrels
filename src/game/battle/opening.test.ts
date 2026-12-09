/**
 * The battle screen's opening line (track BATTLE-INTRO): a short framing line, never the
 * sentence the world's dialogue has just shown.
 */
import { describe, expect, it } from 'vitest';
import { lineKey, noteSpoken, repeatsSaid, SPOKEN_KEEP, takeSpoken } from '../ui/spoken';
import { battleOpening, titledName } from './describe';

describe('battleOpening', () => {
  it('frames a trainer battle with "<Title> <Name> wants to battle."', () => {
    expect(battleOpening({ wild: false, trainerName: 'Angler Merle' })).toEqual([
      'Angler Merle wants to battle.',
    ]);
  });

  it('says nothing extra in a wild battle (its send-in line names the Kindrel)', () => {
    expect(battleOpening({ wild: true, trainerName: '' })).toEqual([]);
  });

  it('leaves the line out when the world has just said that sentence', () => {
    const said = ['Hey there! Angler Merle wants to battle! Ready?'];
    expect(battleOpening({ wild: false, trainerName: 'Angler Merle', said })).toEqual([]);
    expect(
      battleOpening({ wild: false, trainerName: 'Angler Merle', said: ['angler merle wants to battle'] }),
    ).toEqual([]);
  });

  it('keeps the line after a different pre-battle line', () => {
    const said = ['Hey, you! Let’s battle! The river is mine today.'];
    expect(battleOpening({ wild: false, trainerName: 'Angler Merle', said })).toEqual([
      'Angler Merle wants to battle.',
    ]);
  });

  it('names an unnamed foe plainly', () => {
    expect(battleOpening({ wild: false, trainerName: '' })).toEqual(['The foe wants to battle.']);
  });
});

describe('titledName', () => {
  it('puts the title before the name', () => {
    expect(titledName({ title: 'Hall Master', name: 'Oriel' })).toBe('Hall Master Oriel');
  });
  it('never doubles a title the name already says', () => {
    expect(titledName({ title: 'Champion', name: 'Champion of the Delta' })).toBe('Champion of the Delta');
    expect(titledName({ title: 'High Councillor', name: 'Councillor 2 of the Delta' })).toBe(
      'Councillor 2 of the Delta',
    );
  });
  it('is the name alone without a title', () => {
    expect(titledName({ title: '', name: 'Cassia' })).toBe('Cassia');
  });
});

describe('the world dialogue notes (ui/spoken)', () => {
  it('keeps the last few boxes and clears them when taken', () => {
    takeSpoken();
    for (let i = 0; i < SPOKEN_KEEP + 2; i++) noteSpoken(`Line ${i}.`);
    noteSpoken('   ');
    const got = takeSpoken();
    expect(got).toHaveLength(SPOKEN_KEEP);
    expect(got.at(-1)).toBe(`Line ${SPOKEN_KEEP + 1}.`);
    expect(takeSpoken()).toEqual([]);
  });

  it('compares sentences without case, curly quotes or closing punctuation', () => {
    expect(lineKey('Let’s go!')).toBe(lineKey("let's go."));
    expect(repeatsSaid('Let’s go!', ['Hey. Let’s go.'])).toBe(true);
    expect(repeatsSaid('Let’s go now.', ['Let’s go.'])).toBe(false);
  });
});
