import { afterEach, describe, expect, it } from 'vitest';
import {
  endSkip,
  forgetSeenLines,
  inScene,
  lineKey,
  lineSeen,
  markLineSeen,
  resetScenes,
  sceneBegin,
  sceneEnd,
  skipActive,
  startSkip,
} from './seenLines';

afterEach(() => {
  forgetSeenLines();
  resetScenes();
});

describe('read dialogue boxes (FIX-DIALOGUE)', () => {
  it('a box is unread until marked, per speaker and text', () => {
    expect(lineSeen('Healer', 'Rest here.')).toBe(false);
    markLineSeen('Healer', 'Rest here.');
    expect(lineSeen('Healer', 'Rest here.')).toBe(true);
    // The same words from someone else, or other words, are new.
    expect(lineSeen('Clerk', 'Rest here.')).toBe(false);
    expect(lineSeen('Healer', 'Rest here, friend.')).toBe(false);
  });

  it('keys ignore surrounding space and are stable', () => {
    expect(lineKey(undefined, ' Hello. ')).toBe(lineKey(undefined, 'Hello.'));
    expect(lineKey('A', 'x')).not.toBe(lineKey(undefined, 'Ax'));
  });
});

describe('skip scene (FIX-DIALOGUE)', () => {
  it('is offered only while a world script runs, and ends with it', () => {
    startSkip();
    expect(skipActive()).toBe(false);
    sceneBegin();
    expect(inScene()).toBe(true);
    startSkip();
    expect(skipActive()).toBe(true);
    sceneEnd();
    expect(inScene()).toBe(false);
    expect(skipActive()).toBe(false);
  });

  it('a box not read before ends the skip (endSkip), nested scripts keep it until the last ends', () => {
    sceneBegin();
    sceneBegin();
    startSkip();
    sceneEnd();
    expect(skipActive()).toBe(true);
    endSkip();
    expect(skipActive()).toBe(false);
    sceneEnd();
    expect(inScene()).toBe(false);
  });
});
