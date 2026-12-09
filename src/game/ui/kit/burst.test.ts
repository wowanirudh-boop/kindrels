import { describe, expect, it } from 'vitest';
import {
  afterDialogue,
  BURST_ARM_MS,
  BURST_GAP_MS,
  ConfirmBurst,
  confirmedRecently,
  noteDialogueConfirm,
  setBurstClock,
  TALK_REOPEN_GAP_MS,
} from './burst';

describe('ConfirmBurst', () => {
  it('passes Confirm when not held', () => {
    const t = 0;
    const b = new ConfirmBurst(() => t);
    expect(b.held()).toBe(false);
    expect(b.pass()).toBe(true);
  });

  it('holds back a burst of any length, then passes after one quiet gap', () => {
    let t = 1000;
    const b = new ConfirmBurst(() => t);
    b.hold();
    // Presses every 100 ms for 5 seconds: every one is dropped.
    for (let i = 0; i < 50; i++) {
      t += 100;
      expect(b.pass()).toBe(false);
    }
    t += BURST_GAP_MS - 1;
    expect(b.pass()).toBe(false);
    t += BURST_GAP_MS;
    expect(b.held()).toBe(false);
    expect(b.pass()).toBe(true);
  });

  it('a single press after the gap passes', () => {
    let t = 0;
    const b = new ConfirmBurst(() => t);
    b.hold();
    t += BURST_GAP_MS;
    expect(b.pass()).toBe(true);
  });
});

describe('dialogue Confirm memory', () => {
  it('remembers a press for BURST_ARM_MS', () => {
    noteDialogueConfirm(5000);
    expect(confirmedRecently(5000 + BURST_ARM_MS - 1)).toBe(true);
    expect(confirmedRecently(5000 + BURST_ARM_MS)).toBe(false);
  });
});

describe('the talk re-open guard (FIX-DIALOGUE)', () => {
  it('extend() only lengthens a guard that is held', () => {
    let t = 0;
    const b = new ConfirmBurst(() => t, 100);
    b.extend();
    expect(b.held()).toBe(false);
    b.hold();
    t = 90;
    b.extend();
    t = 180;
    expect(b.held()).toBe(true);
    t = 191;
    expect(b.held()).toBe(false);
  });

  it('presses every half second (the speedruns’ rhythm) never re-open the conversation', () => {
    let t = 10_000;
    setBurstClock(() => t);
    try {
      expect(TALK_REOPEN_GAP_MS).toBeGreaterThan(500);
      afterDialogue.hold();
      for (let i = 0; i < 20; i++) {
        t += 500;
        expect(afterDialogue.pass()).toBe(false);
      }
      t += TALK_REOPEN_GAP_MS;
      expect(afterDialogue.pass()).toBe(true);
    } finally {
      setBurstClock(null);
    }
  });
});
