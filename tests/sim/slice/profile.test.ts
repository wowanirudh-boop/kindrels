/**
 * The player's profile (track NEWGAME): name, difficulty and play time live in the save; an old
 * save without them loads as "Traveller" on Normal and is offered a name once.
 */
import { describe, expect, it } from 'vitest';
import { createSaveSystem } from '../../../src/engine/save';
import {
  createSliceSaveSystem,
  SLICE_GAME_VERSION,
  SLICE_SLICES,
  SliceGame,
} from '../../../src/game/slice/game';
import {
  cleanName,
  DEFAULT_PLAYER_NAME,
  formatPlayTime,
  NAME_MAX,
  NAME_SUGGESTIONS,
  nameProblem,
  PLAYER_SLICE,
  SURPRISE_NAMES,
  surpriseName,
} from '../../../src/game/slice/profile';
import { fillTextTokens, setTextToken } from '../../../src/game/ui/kit/textTokens';
import { createMemoryStorage } from '../../../src/platform/storage';

describe('names', () => {
  it('offers 6–8 suggestions and 40 or more distinct surprise names, each short enough', () => {
    expect(NAME_SUGGESTIONS.length).toBeGreaterThanOrEqual(6);
    expect(NAME_SUGGESTIONS.length).toBeLessThanOrEqual(8);
    expect(SURPRISE_NAMES.length).toBeGreaterThanOrEqual(40);
    const all = [...NAME_SUGGESTIONS, ...SURPRISE_NAMES];
    expect(new Set(all).size).toBe(all.length);
    for (const n of all) {
      expect([...n].length).toBeLessThanOrEqual(NAME_MAX);
      expect(nameProblem(n)).toBeNull();
    }
  });

  it('tidies typed names: drops odd characters, collapses spaces, caps the length', () => {
    expect(cleanName('  Ana  María<>')).toBe('Ana María');
    expect(cleanName('ABCDEFGHIJKLMNOP')).toHaveLength(NAME_MAX);
    expect(cleanName("O'Neil-Ré")).toBe("O'Neil-Ré");
  });

  it('refuses empty, letterless and rude names', () => {
    expect(nameProblem('')).not.toBeNull();
    expect(nameProblem('    ')).not.toBeNull();
    expect(nameProblem('...')).not.toBeNull();
    expect(nameProblem('shit head')).not.toBeNull();
    // Whole words only: a name that merely contains one is fine.
    expect(nameProblem('Scunthorpe')).toBeNull();
    expect(nameProblem(' Kofi ')).toBeNull();
  });

  it('Surprise me never repeats the current name', () => {
    for (let i = 0; i < 50; i++) expect(surpriseName(() => i / 50, 'Aiyana')).not.toBe('Aiyana');
  });

  it('formats play time', () => {
    expect(formatPlayTime(0)).toBe('0 min');
    expect(formatPlayTime(59 * 60)).toBe('59 min');
    expect(formatPlayTime(65 * 60 + 30)).toBe('1 h 05 min');
  });
});

describe('the {player} token', () => {
  it('fills registered tokens and leaves others alone', () => {
    setTextToken('player', () => 'Kofi');
    expect(fillTextTokens('Hello, {player}!')).toBe('Hello, Kofi!');
    expect(fillTextTokens('{nobody} {player}')).toBe('{nobody} Kofi');
    setTextToken('player', null);
    expect(fillTextTokens('Hello, {player}!')).toBe('Hello, {player}!');
  });
});

describe('the profile in the save', () => {
  it('keeps the name, difficulty and play time across save and load', async () => {
    const storage = createMemoryStorage();
    let t = 1_000_000;
    const now = () => t;
    const sys = createSliceSaveSystem(storage);
    const g = SliceGame.create(sys, 7, { now });
    g.setPlayerName('  Leilani ');
    g.setDifficulty('hard');
    t += 125_000;
    await g.saveTo();
    const back = await SliceGame.load(createSliceSaveSystem(storage), 1, { now });
    expect(back?.playerName()).toBe('Leilani');
    expect(back?.difficulty()).toBe('hard');
    expect(back?.needsName()).toBe(false);
    expect(back?.playSeconds()).toBe(125);
    t += 60_000;
    expect(back?.playSeconds()).toBe(185);
  });

  it('a new game is unnamed until the flow names it', () => {
    const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 1);
    expect(g.playerName()).toBe(DEFAULT_PLAYER_NAME);
    expect(g.needsName()).toBe(true);
    expect(g.difficulty()).toBe('normal');
  });

  it('migrates an old save (no trainer slice) to Traveller on Normal, offered a name once', async () => {
    const storage = createMemoryStorage();
    const old = createSaveSystem({
      storage,
      slices: SLICE_SLICES.filter((s) => s !== PLAYER_SLICE) as never,
      gameVersion: SLICE_GAME_VERSION,
    });
    const g = SliceGame.create(createSliceSaveSystem(createMemoryStorage()), 3);
    const save = old.newGame(3);
    for (const [k, v] of g.save.data) if (k !== 'trainer') save.data.set(k, v);
    await old.save(1, save, new Date(0).toISOString());
    const r = await createSliceSaveSystem(storage).load(1);
    expect(r.status).toBe('ok');
    const back = await SliceGame.load(createSliceSaveSystem(storage), 1);
    expect(back?.playerName()).toBe('Traveller');
    expect(back?.difficulty()).toBe('normal');
    expect(back?.needsName()).toBe(true);
    back?.setPlayerName('Traveller');
    expect(back?.needsName()).toBe(false);
  });
});
