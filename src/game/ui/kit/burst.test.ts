import { describe, expect, it } from 'vitest';
import { BURST_ARM_MS, BURST_GAP_MS, ConfirmBurst, confirmedRecently, noteDialogueConfirm } from './burst';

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
