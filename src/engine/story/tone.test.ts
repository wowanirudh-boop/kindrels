import { describe, expect, it } from 'vitest';
import { fixtureStory } from '../../../tests/fixtures/story/fixtureStory';
import { speakerId } from '../../contracts/ids';
import { cmd } from './commands';
import { lintDialogue, lintScenesTone, lintScriptTone, MAX_LINE_CHARS } from './tone';

describe('tone lint', () => {
  it('accepts lines of exactly 90 characters and boxes of 3 lines', () => {
    expect(lintDialogue([['x'.repeat(MAX_LINE_CHARS), 'b', 'c']])).toEqual([]);
  });

  it('counts code points, not UTF-16 units', () => {
    expect(lintDialogue([['é'.repeat(90)]])).toEqual([]);
    expect(lintDialogue([['🌟'.repeat(90)]])).toEqual([]);
    expect(lintDialogue([['🌟'.repeat(91)]]).map((i) => i.rule)).toEqual(['line-length']);
  });

  it('flags long lines, crowded boxes and empty boxes with their positions', () => {
    const issues = lintDialogue([['ok'], ['a', 'b', 'c', 'd'], [], ['ok', 'y'.repeat(91)]]);
    expect(issues).toEqual([
      expect.objectContaining({ rule: 'box-lines', box: 1 }),
      expect.objectContaining({ rule: 'empty-box', box: 2 }),
      expect.objectContaining({ rule: 'line-length', box: 3, line: 1 }),
    ]);
  });

  it('matches banned words case-insensitively on word boundaries', () => {
    const banned = ['grim', 'dark lord'];
    expect(lintDialogue([['A GRIM day.']], { banned })).toHaveLength(1);
    expect(lintDialogue([['Grimace and grime are fine.']], { banned })).toEqual([]);
    expect(lintDialogue([['The Dark  Lord returns.']], { banned })).toHaveLength(1);
    expect(lintDialogue([['Darkly lordly.']], { banned })).toEqual([]);
    expect(lintDialogue([['a.b+c?']], { banned: ['b+c'] })).toHaveLength(1);
  });

  it('takes its limits from options', () => {
    expect(lintDialogue([['abcdef', 'b']], { maxLineChars: 5, maxBoxLines: 1 }).map((i) => i.rule)).toEqual([
      'box-lines',
      'line-length',
    ]);
  });

  it('walks say boxes inside branches', () => {
    const s = speakerId('guide');
    const script = [
      cmd.if('a', [cmd.say(s, 'z'.repeat(95))]),
      cmd.choose(['x'], [[cmd.say(s, 'banned here')]]),
    ];
    expect(lintScriptTone(script, { banned: ['banned'] }).map((i) => i.rule)).toEqual([
      'line-length',
      'banned-word',
    ]);
  });

  it('passes the fixture scenes', () => {
    expect(lintScenesTone(fixtureStory(7).scenes, { banned: ['forbidden'] })).toEqual([]);
  });
});
