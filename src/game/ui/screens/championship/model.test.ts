import { describe, expect, it } from 'vitest';
import { PLAYER_ENTRANT, THIRD_PLACE_MATCH } from '../../../../engine/competition';
import { FIXTURE_CHAMPION, fixtureChampionship, fixtureName, fixtureOptions } from './fixture';
import { bracketView, focusRound, myPath, nameResolver, scouting, tracker } from './model';
import { CHAMP_EN } from './strings';

describe('championship fixture', () => {
  it('reads the query with defaults', () => {
    expect(fixtureOptions(undefined)).toEqual({ size: 64, stage: 'bracket', attempt: 1 });
    expect(fixtureOptions({ size: '32', stage: 'final', attempt: '2' })).toEqual({
      size: 32,
      stage: 'final',
      attempt: 2,
    });
    expect(fixtureOptions({ size: '7', stage: 'nope' })).toEqual({ size: 64, stage: 'bracket', attempt: 1 });
  });

  it('is deterministic', () => {
    expect(fixtureChampionship()).toEqual(fixtureChampionship());
  });

  it('reaches each stage', () => {
    expect(fixtureChampionship({ stage: 'bracket' }).stage).toBe('bracket');
    expect(fixtureChampionship({ stage: 'council' }).stage).toBe('council');
    expect(fixtureChampionship({ stage: 'final' }).stage).toBe('finalStage');
    expect(fixtureChampionship({ stage: 'complete' }).stage).toBe('complete');
    expect(fixtureChampionship({ attempt: 3 }).attempt).toBe(3);
  });
});

describe('bracketView', () => {
  it('has 6 round columns for 64 entrants, 63 matches and a third-place match', () => {
    const s = fixtureChampionship({ size: 64 });
    const v = bracketView(s.bracket as never);
    expect(v.columns.map((c) => c.label)).toEqual(['r64', 'r32', 'r16', 'qf', 'sf', 'final']);
    expect(v.columns.reduce((n, c) => n + c.matches.length, 0)).toBe(63);
    expect(v.third.id).toBe(THIRD_PLACE_MATCH);
    expect(v.third.status).toBe('pending');
    // Round one is fully played; the player's round-three match is open.
    expect(v.columns[0]?.matches.every((m) => m.status === 'done')).toBe(true);
    const open = v.columns[2]?.matches.find((m) => m.hasPlayer);
    expect(open?.status).toBe('open');
  });

  it('has 5 round columns for 32 entrants', () => {
    const v = bracketView(fixtureChampionship({ size: 32 }).bracket as never);
    expect(v.columns).toHaveLength(5);
    expect(v.columns[0]?.label).toBe('r32');
  });

  it('decides the third-place match once the bracket is cleared', () => {
    const v = bracketView(fixtureChampionship({ stage: 'council' }).bracket as never);
    expect(v.third.status).toBe('done');
    expect(v.third.winner).toBeTruthy();
    expect(v.columns.at(-1)?.matches[0]?.winner).toBe(PLAYER_ENTRANT);
  });
});

describe('myPath', () => {
  it('lists the player matches round by round with results', () => {
    const b = fixtureChampionship().bracket as never;
    const path = myPath(b);
    expect(path.map((p) => p.label)).toEqual(['r64', 'r32', 'r16']);
    expect(path.map((p) => p.result)).toEqual(['won', 'won', 'open']);
    expect(path.every((p) => p.opponent && p.opponent !== PLAYER_ENTRANT)).toBe(true);
    expect(focusRound(b)).toBe(2);
  });

  it('runs to the final once the bracket is won', () => {
    const path = myPath(fixtureChampionship({ stage: 'council' }).bracket as never);
    expect(path).toHaveLength(6);
    expect(path.every((p) => p.result === 'won')).toBe(true);
  });

  it('adds the third-place match for a semifinal loser', () => {
    const b = structuredClone(fixtureChampionship({ stage: 'council' }).bracket) as NonNullable<
      ReturnType<typeof fixtureChampionship>['bracket']
    >;
    // Rewrite the player's semifinal as a loss and the third-place match as a win.
    const slot = b.slots.indexOf(PLAYER_ENTRANT);
    const sf = b.winners.length - 2;
    const sfIndex = slot >> (sf + 1);
    const foeSide = (slot >> sf) ^ 1;
    const foe = b.winners[sf - 1]?.[foeSide] as string;
    (b.winners[sf] as (string | null)[])[sfIndex] = foe;
    (b.winners[sf + 1] as (string | null)[])[0] = foe;
    b.third = PLAYER_ENTRANT;
    const path = myPath(b);
    expect(path.at(-2)?.result).toBe('lost');
    expect(path.at(-1)).toMatchObject({ matchId: THIRD_PLACE_MATCH, label: 'third', result: 'won' });
  });
});

describe('tracker', () => {
  it('has four steps, one checkpoint each, in the bracket', () => {
    const t = tracker(fixtureChampionship());
    expect(t.steps.map((s) => s.state)).toEqual(['current', 'upcoming', 'upcoming', 'upcoming']);
    expect(t.steps.map((s) => s.id)).toEqual(['bracket', 'council', 'champion', 'rival']);
    expect(t.attempt).toBe(1);
  });

  it('shows council progress and restarts', () => {
    const t = tracker(fixtureChampionship({ stage: 'council' }));
    expect(t.steps.slice(0, 2).map((s) => s.state)).toEqual(['done', 'current']);
    expect([t.councilDone, t.councilTotal, t.councilRestarts]).toEqual([2, 4, 1]);
    expect(t.placing).toBe(1);
  });

  it('follows the final order in the final stage', () => {
    const s = fixtureChampionship({ stage: 'final' });
    const t = tracker(s);
    const order = s.finalOrder.map((f) => f.role);
    const champFirst = order.lastIndexOf('rival') > order.indexOf('champion');
    expect(t.steps.map((x) => x.id)).toEqual(
      champFirst ? ['bracket', 'council', 'champion', 'rival'] : ['bracket', 'council', 'rival', 'champion'],
    );
    expect(t.steps.slice(0, 2).every((x) => x.state === 'done')).toBe(true);
    expect(t.steps.filter((x) => x.state === 'current')).toHaveLength(1);
    expect(t.finalDone).toBe(1);
  });

  it('marks everything done when complete', () => {
    const t = tracker(fixtureChampionship({ stage: 'complete' }));
    expect(t.complete).toBe(true);
    expect(t.steps.every((s) => s.state === 'done')).toBe(true);
  });
});

describe('scouting', () => {
  it('shows only public facts of the next bracket opponent', () => {
    const s = fixtureChampionship();
    const sc = scouting(s);
    expect(sc?.stage).toBe('bracket');
    expect(sc?.label).toBe('r16');
    expect(sc?.tier).toMatch(/^[DCBAS]$/);
    expect(sc?.wins).toBe(2);
    expect(Object.keys(sc ?? {})).not.toContain('team');
  });

  it('names the High Council member and the champion', () => {
    const c = scouting(fixtureChampionship({ stage: 'council' }));
    expect(c).toMatchObject({ role: 'councillor', councilPos: 3, councilTotal: 4, tier: null });
    expect(scouting(fixtureChampionship({ stage: 'complete' }))).toBeNull();
  });

  it('resolves names: the player is "You"', () => {
    const s = fixtureChampionship();
    const name = nameResolver(s, CHAMP_EN.you, fixtureName);
    expect(name(PLAYER_ENTRANT)).toBe('You');
    expect(name(FIXTURE_CHAMPION)).toBe('Severin Hale');
    expect(name(s.entrants[5]?.id as string)).toBe(s.entrants[5]?.name);
  });
});
